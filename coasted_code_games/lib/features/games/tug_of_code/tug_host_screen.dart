import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

/// Instructor host screen — controls the game flow, processes buzzes,
/// broadcasts events via tow-lobby-{code} and tow-game-{code} channels.
class TugHostScreen extends StatefulWidget {
  final String gameId;
  final String roomCode;

  const TugHostScreen({
    super.key,
    required this.gameId,
    required this.roomCode,
  });

  @override
  State<TugHostScreen> createState() => _TugHostScreenState();
}

class _TugHostScreenState extends State<TugHostScreen> {
  final _supabase = Supabase.instance.client;
  RealtimeChannel? _hostChannel;
  RealtimeChannel? _gameChannel;

  List<TowTeam> _teams = [];
  List<TowPlayer> _players = [];
  TowQuestion? _currentQuestion;
  String _phase = 'lobby'; // lobby | question | buzz | judging | result | end
  String? _buzzPlayerId;
  String? _buzzPlayerName;
  String? _buzzTeamId;
  int _roundNum = 0;
  bool _loadingQuestion = false;
  bool _gameStarted = false;
  bool _gameOver = false;

  @override
  void initState() {
    super.initState();
    _loadGameData();
    _subscribeChannels();
  }

  @override
  void dispose() {
    _hostChannel?.unsubscribe();
    _gameChannel?.unsubscribe();
    super.dispose();
  }

  Future<void> _loadGameData() async {
    try {
      final teamsData = await _supabase
          .from('tow_teams')
          .select()
          .eq('game_id', widget.gameId);
      final playersData = await _supabase
          .from('tow_players')
          .select()
          .eq('game_id', widget.gameId)
          .eq('is_instructor', false);
      if (mounted) {
        setState(() {
          _teams =
              (teamsData as List).map((t) => TowTeam.fromJson(t)).toList();
          _players =
              (playersData as List).map((p) => TowPlayer.fromJson(p)).toList();
        });
      }
    } catch (_) {}
  }

  void _subscribeChannels() {
    // Host channel — listens for buzz-in events from students
    _hostChannel = _supabase
        .channel('tow-host-${widget.roomCode}')
        .onBroadcast(
          event: 'buzz-in',
          callback: (payload) {
            if (_phase != 'question' || !mounted) return;
            // First buzz wins
            setState(() {
              _buzzPlayerId = payload['playerId'] as String?;
              _buzzPlayerName = payload['displayName'] as String?;
              _buzzTeamId = payload['teamId'] as String?;
              _phase = 'judging';
            });
            // Broadcast buzz winner to all students
            _gameChannel?.sendBroadcastMessage(
              event: 'buzz-winner',
              payload: {
                'playerId': _buzzPlayerId,
                'displayName': _buzzPlayerName,
                'teamId': _buzzTeamId,
              },
            );
          },
        )
        .onBroadcast(
          event: 'answer-submit',
          callback: (payload) {
            if (_phase != 'judging' || !mounted) return;
            final answerIdx = payload['answerIndex'] as int?;
            final isCorrect = answerIdx == _currentQuestion?.correctIndex;
            _processAnswer(isCorrect: isCorrect, fromTeamId: _buzzTeamId);
          },
        )
        // Also listen for player joins from lobby
        .onPostgresChanges(
          event: PostgresChangeEvent.insert,
          schema: 'public',
          table: 'tow_players',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'game_id',
            value: widget.gameId,
          ),
          callback: (_) => _loadGameData(),
        )
        .subscribe();

    // Game channel — for broadcasting TO students
    _gameChannel = _supabase.channel('tow-game-${widget.roomCode}');
    _gameChannel?.subscribe();
  }

  Future<void> _startGame() async {
    // Broadcast game-start to lobby channel
    final lobbyChannel = _supabase.channel('tow-lobby-${widget.roomCode}');
    await lobbyChannel.subscribe();
    await lobbyChannel.sendBroadcastMessage(
      event: 'game-start',
      payload: {'gameId': widget.gameId},
    );
    await lobbyChannel.unsubscribe();

    // Update DB
    await _supabase
        .from('tow_games')
        .update({'status': 'active'}).eq('id', widget.gameId);

    if (mounted) {
      setState(() {
        _gameStarted = true;
        _phase = 'question';
      });
    }
    await _loadNextQuestion();
  }

  Future<void> _loadNextQuestion() async {
    if (!mounted) return;
    setState(() => _loadingQuestion = true);

    try {
      // Get game config for filtering
      final gameData = await _supabase
          .from('tow_games')
          .select('config')
          .eq('id', widget.gameId)
          .single();
      final config = gameData['config'] as Map<String, dynamic>? ?? {};
      final subject = config['subject'] as String? ?? 'coding';
      final difficulty = config['difficulty'] as String? ?? 'medium';
      final ageRange = config['age_range'] as String?;

      // Fetch random question
      var query = _supabase
          .from('tow_questions')
          .select()
          .eq('subject', subject)
          .eq('difficulty', difficulty);
      if (ageRange != null) {
        query = query.eq('age_range', ageRange);
      }
      final questions = await query.limit(20);
      if ((questions as List).isEmpty) {
        if (mounted) showError(context, 'No questions found for this configuration');
        setState(() => _loadingQuestion = false);
        return;
      }
      questions.shuffle();
      final q = TowQuestion.fromJson(questions.first as Map<String, dynamic>);

      // Broadcast question to students
      await _gameChannel?.sendBroadcastMessage(
        event: 'question-show',
        payload: {'question': _questionToJson(q)},
      );

      if (mounted) {
        setState(() {
          _currentQuestion = q;
          _phase = 'question';
          _buzzPlayerId = null;
          _buzzPlayerName = null;
          _buzzTeamId = null;
          _loadingQuestion = false;
          _roundNum++;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loadingQuestion = false);
    }
  }

  Map<String, dynamic> _questionToJson(TowQuestion q) => {
        'id': q.id,
        'subject': q.subject,
        'difficulty': q.difficulty,
        'question_text': q.questionText,
        'options': q.options,
        'correct_index': q.correctIndex,
        'hint': q.hint,
      };

  Future<void> _processAnswer({
    required bool isCorrect,
    String? fromTeamId,
  }) async {
    if (_currentQuestion == null) return;

    // Award point if correct
    if (isCorrect && fromTeamId != null) {
      await _supabase
          .from('tow_teams')
          .update({'score': _teams
                  .firstWhere((t) => t.id == fromTeamId,
                      orElse: () => _teams.first)
                  .score +
              1})
          .eq('id', fromTeamId);
      setState(() {
        _teams = _teams.map((t) {
          if (t.id == fromTeamId) return t.copyWith(score: t.score + 1);
          return t;
        }).toList();
      });
    }

    // Broadcast result to students
    await _gameChannel?.sendBroadcastMessage(
      event: 'answer-result',
      payload: {
        'correct': isCorrect,
        'correctIndex': _currentQuestion!.correctIndex,
        'teams': _teams.map((t) => {
              'id': t.id,
              'name': t.name,
              'score': t.score,
              'side': t.side,
              'color': t.color,
            }).toList(),
      },
    );

    if (mounted) setState(() => _phase = 'result');
  }

  Future<void> _endGame() async {
    // Determine winner
    final sorted = List<TowTeam>.from(_teams)
      ..sort((a, b) => b.score.compareTo(a.score));
    final winnerTeamId =
        sorted.first.score > sorted.last.score ? sorted.first.id : null;

    await _supabase.from('tow_games').update({
      'status': 'finished',
      'winner_team_id': winnerTeamId,
      'finished_at': DateTime.now().toIso8601String(),
    }).eq('id', widget.gameId);

    await _gameChannel?.sendBroadcastMessage(
      event: 'game-end',
      payload: {'winnerTeamId': winnerTeamId},
    );

    if (mounted) setState(() => _gameOver = true);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Column(
            children: [
              _buildHeader(),
              Expanded(
                child: _gameOver
                    ? _buildGameOver()
                    : !_gameStarted
                        ? _buildLobby()
                        : _buildGameControl(),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // ── Header ────────────────────────────────────────────────────────────────

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.all(16),
      color: AppTheme.backgroundCard.withOpacity(0.5),
      child: Column(
        children: [
          Row(
            children: [
              GestureDetector(
                onTap: () => context.pop(),
                child: const Icon(Icons.close, color: AppTheme.textSecondary),
              ),
              const Spacer(),
              const Text('HOST',
                  style: TextStyle(
                      color: AppTheme.accentRed,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 2,
                      fontSize: 11)),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                widget.roomCode,
                style: const TextStyle(
                  color: AppTheme.textPrimary,
                  fontSize: 36,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 8,
                ),
              ),
              const SizedBox(width: 10),
              GestureDetector(
                onTap: () =>
                    Clipboard.setData(ClipboardData(text: widget.roomCode)),
                child: const Icon(Icons.copy,
                    color: AppTheme.textTertiary, size: 20),
              ),
            ],
          ),
          Text(
            '${_players.length} students • Round $_roundNum',
            style: const TextStyle(color: AppTheme.textSecondary, fontSize: 12),
          ),
        ],
      ),
    );
  }

  // ── Lobby ─────────────────────────────────────────────────────────────────

  Widget _buildLobby() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          // Teams
          Row(
            children: _teams.map((team) {
              final teamPlayers =
                  _players.where((p) => p.teamId == team.id).toList();
              final color =
                  team.side == 'left' ? AppTheme.accentBlue : AppTheme.accentRed;
              return Expanded(
                child: Container(
                  margin: EdgeInsets.only(
                      right: team == _teams.first ? 8 : 0,
                      left: team == _teams.last ? 8 : 0),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: color.withOpacity(0.4)),
                  ),
                  child: Column(
                    children: [
                      Text(team.side == 'left' ? '🔵' : '🔴',
                          style: const TextStyle(fontSize: 28)),
                      const SizedBox(height: 6),
                      Text(team.name,
                          style: TextStyle(
                              color: color, fontWeight: FontWeight.w700)),
                      Text('${teamPlayers.length} players',
                          style: const TextStyle(
                              color: AppTheme.textSecondary, fontSize: 12)),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),

          // Players
          Expanded(
            child: _players.isEmpty
                ? const Center(
                    child: Text('Waiting for students...',
                        style: TextStyle(color: AppTheme.textTertiary)))
                : ListView.separated(
                    itemCount: _players.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 8),
                    itemBuilder: (_, i) {
                      final p = _players[i];
                      return Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: AppTheme.backgroundCard.withOpacity(0.5),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Row(
                          children: [
                            CircleAvatar(
                              radius: 14,
                              backgroundColor:
                                  AppTheme.primaryColor.withOpacity(0.3),
                              child: Text(p.displayName[0].toUpperCase(),
                                  style: const TextStyle(
                                      color: AppTheme.primaryLight,
                                      fontSize: 12,
                                      fontWeight: FontWeight.w700)),
                            ),
                            const SizedBox(width: 10),
                            Text(p.displayName,
                                style: const TextStyle(
                                    color: AppTheme.textPrimary)),
                          ],
                        ),
                      );
                    },
                  ),
          ),
          const SizedBox(height: 16),
          AppButton(
            label: '▶ Start Game',
            onPressed: _players.isEmpty ? null : _startGame,
            color: AppTheme.accentGreen,
          ),
        ],
      ),
    );
  }

  // ── Game control ──────────────────────────────────────────────────────────

  Widget _buildGameControl() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          // Score bar
          if (_teams.length >= 2) ...[
            Row(
              children: _teams.map((t) {
                final color =
                    t.side == 'left' ? AppTheme.accentBlue : AppTheme.accentRed;
                return Expanded(
                  child: Container(
                    margin: EdgeInsets.only(
                        right: t == _teams.first ? 8 : 0,
                        left: t == _teams.last ? 8 : 0),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: color.withOpacity(0.4)),
                    ),
                    child: Column(
                      children: [
                        Text('${t.score}',
                            style: TextStyle(
                                color: color,
                                fontSize: 28,
                                fontWeight: FontWeight.w900)),
                        Text(t.name,
                            style: TextStyle(color: color, fontSize: 12)),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),
          ],

          // Current question
          if (_currentQuestion != null)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: AppTheme.backgroundCard.withOpacity(0.7),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.white.withOpacity(0.1)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: AppTheme.accentPurple.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          _currentQuestion!.subject.toUpperCase(),
                          style: const TextStyle(
                              color: AppTheme.accentPurple,
                              fontSize: 10,
                              fontWeight: FontWeight.w700),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    _currentQuestion!.questionText,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 12),
                  // Show options with correct answer highlighted
                  ...(_currentQuestion!.options.asMap().entries.map((e) {
                    final isCorrect =
                        e.key == _currentQuestion!.correctIndex;
                    return Container(
                      margin: const EdgeInsets.only(bottom: 6),
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: isCorrect
                            ? AppTheme.accentGreen.withOpacity(0.15)
                            : AppTheme.backgroundLight.withOpacity(0.3),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: isCorrect
                              ? AppTheme.accentGreen.withOpacity(0.5)
                              : Colors.transparent,
                        ),
                      ),
                      child: Row(
                        children: [
                          if (isCorrect)
                            const Padding(
                              padding: EdgeInsets.only(right: 6),
                              child: Icon(Icons.check_circle,
                                  color: AppTheme.accentGreen, size: 14),
                            ),
                          Text(
                            e.value['text']?.toString() ?? '',
                            style: TextStyle(
                              color: isCorrect
                                  ? AppTheme.accentGreen
                                  : AppTheme.textSecondary,
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                    );
                  })),
                ],
              ),
            ),

          const SizedBox(height: 16),

          // Phase-based controls
          if (_phase == 'judging' && _buzzPlayerId != null) ...[
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppTheme.accentYellow.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                    color: AppTheme.accentYellow.withOpacity(0.4)),
              ),
              child: Row(
                children: [
                  const Text('🔔 ', style: TextStyle(fontSize: 20)),
                  Text(
                    '${_buzzPlayerName ?? "Player"} buzzed in!',
                    style: const TextStyle(
                        color: AppTheme.accentYellow,
                        fontWeight: FontWeight.w700),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: AppButton(
                    label: '✅ Correct',
                    onPressed: () => _processAnswer(
                        isCorrect: true, fromTeamId: _buzzTeamId),
                    color: AppTheme.accentGreen,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: AppButton(
                    label: '❌ Wrong',
                    onPressed: () => _processAnswer(
                        isCorrect: false, fromTeamId: _buzzTeamId),
                    color: AppTheme.accentRed,
                  ),
                ),
              ],
            ),
          ] else if (_phase == 'result' || _phase == 'question') ...[
            AppButton(
              label: _loadingQuestion ? 'Loading...' : '→ Next Question',
              loading: _loadingQuestion,
              onPressed: _loadNextQuestion,
              color: AppTheme.primaryColor,
            ),
            const SizedBox(height: 10),
            AppButton(
              label: '🏁 End Game',
              onPressed: _endGame,
              color: AppTheme.backgroundCard,
            ),
          ],
        ],
      ),
    );
  }

  // ── Game over ─────────────────────────────────────────────────────────────

  Widget _buildGameOver() {
    final sorted = List<TowTeam>.from(_teams)
      ..sort((a, b) => b.score.compareTo(a.score));
    final winner = sorted.isNotEmpty ? sorted.first : null;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('🏆', style: TextStyle(fontSize: 72)),
            const SizedBox(height: 16),
            Text(
              winner != null
                  ? '${winner.name} Wins!'
                  : "It's a Draw!",
              style: Theme.of(context)
                  .textTheme
                  .headlineMedium
                  ?.copyWith(fontWeight: FontWeight.w900),
            ),
            const SizedBox(height: 32),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: _teams.map((t) {
                return ScoreBadge(
                  score: t.score,
                  label: t.name,
                  color: t.side == 'left'
                      ? AppTheme.accentBlue
                      : AppTheme.accentRed,
                );
              }).toList(),
            ),
            const SizedBox(height: 40),
            AppButton(
              label: 'Back to Dashboard',
              onPressed: () => context.go('/instructor/dashboard'),
            ),
          ],
        ),
      ),
    );
  }
}
