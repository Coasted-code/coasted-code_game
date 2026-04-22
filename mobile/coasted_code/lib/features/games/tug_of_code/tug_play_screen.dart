import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

/// Student play screen — listens to tow-game-{code} realtime broadcast channel
class TugPlayScreen extends StatefulWidget {
  final String gameId;
  final String playerId;
  final String? teamId;
  final String roomCode;
  final String displayName;

  const TugPlayScreen({
    super.key,
    required this.gameId,
    required this.playerId,
    this.teamId,
    required this.roomCode,
    required this.displayName,
  });

  @override
  State<TugPlayScreen> createState() => _TugPlayScreenState();
}

class _TugPlayScreenState extends State<TugPlayScreen> {
  final _supabase = Supabase.instance.client;
  RealtimeChannel? _gameChannel;

  TowQuestion? _question;
  List<TowTeam> _teams = [];
  String? _buzzWinner; // playerId who buzzed
  String? _buzzWinnerName;
  bool _canBuzz = true;
  int? _selectedAnswer;
  bool _answered = false;
  String _phase = 'waiting'; // waiting | question | buzz | answer | result | end
  bool? _lastCorrect;
  String? _winnerTeamId;
  bool _gameOver = false;

  @override
  void initState() {
    super.initState();
    _loadTeams();
    _subscribeToGame();
  }

  @override
  void dispose() {
    _gameChannel?.unsubscribe();
    super.dispose();
  }

  Future<void> _loadTeams() async {
    try {
      final data = await _supabase
          .from('tow_teams')
          .select()
          .eq('game_id', widget.gameId);
      if (mounted) {
        setState(() {
          _teams =
              (data as List).map((t) => TowTeam.fromJson(t)).toList();
        });
      }
    } catch (_) {}
  }

  void _subscribeToGame() {
    _gameChannel = _supabase
        .channel('tow-game-${widget.roomCode}')
        .onBroadcast(
          event: 'question-show',
          callback: (payload) {
            final qData =
                payload['question'] as Map<String, dynamic>?;
            if (qData == null || !mounted) return;
            setState(() {
              _question = TowQuestion.fromJson(qData);
              _phase = 'question';
              _canBuzz = true;
              _buzzWinner = null;
              _buzzWinnerName = null;
              _selectedAnswer = null;
              _answered = false;
              _lastCorrect = null;
            });
          },
        )
        .onBroadcast(
          event: 'buzz-winner',
          callback: (payload) {
            if (!mounted) return;
            final winnerId = payload['playerId'] as String?;
            final winnerName = payload['displayName'] as String?;
            setState(() {
              _buzzWinner = winnerId;
              _buzzWinnerName = winnerName;
              _phase = 'buzz';
            });
          },
        )
        .onBroadcast(
          event: 'answer-result',
          callback: (payload) {
            if (!mounted) return;
            final correct = payload['correct'] as bool? ?? false;
            final teamsData = payload['teams'] as List?;
            if (teamsData != null) {
              final updated = teamsData
                  .map((t) => TowTeam.fromJson(Map<String, dynamic>.from(t)))
                  .toList();
              setState(() => _teams = updated);
            }
            setState(() {
              _lastCorrect = correct;
              _phase = 'result';
            });
          },
        )
        .onBroadcast(
          event: 'game-end',
          callback: (payload) {
            if (!mounted) return;
            setState(() {
              _winnerTeamId = payload['winnerTeamId'] as String?;
              _gameOver = true;
              _phase = 'end';
            });
          },
        )
        .subscribe();
  }

  Future<void> _buzz() async {
    if (!_canBuzz || _phase != 'question') return;
    setState(() => _canBuzz = false);
    await _gameChannel?.sendBroadcastMessage(
      event: 'buzz-in',
      payload: {
        'playerId': widget.playerId,
        'teamId': widget.teamId,
        'displayName': widget.displayName,
        'timestamp': DateTime.now().millisecondsSinceEpoch,
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_gameOver) return _buildGameOver();

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Column(
            children: [
              // Score bar
              _buildScoreBar(),

              // Main content
              Expanded(child: _buildMain()),

              // Buzz button (only when question is showing and not yet buzzed)
              if (_phase == 'question')
                Padding(
                  padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
                  child: GestureDetector(
                    onTap: _canBuzz ? _buzz : null,
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 150),
                      height: 80,
                      decoration: BoxDecoration(
                        color: _canBuzz
                            ? AppTheme.accentRed
                            : AppTheme.backgroundCard,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: _canBuzz
                            ? [
                                BoxShadow(
                                    color: AppTheme.accentRed.withOpacity(0.4),
                                    blurRadius: 20,
                                    spreadRadius: 2)
                              ]
                            : [],
                      ),
                      child: Center(
                        child: Text(
                          _canBuzz ? '🔔 BUZZ!' : 'Buzzed!',
                          style: TextStyle(
                            color: _canBuzz
                                ? Colors.white
                                : AppTheme.textSecondary,
                            fontSize: 26,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildScoreBar() {
    if (_teams.isEmpty) {
      return const SizedBox(height: 48);
    }

    final left = _teams.firstWhere((t) => t.side == 'left',
        orElse: () => _teams.first);
    final right = _teams.firstWhere((t) => t.side == 'right',
        orElse: () => _teams.last);
    final total = (left.score + right.score).clamp(1, double.infinity);
    final leftFrac = left.score / total;

    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(left.name,
                  style: const TextStyle(
                      color: AppTheme.accentBlue,
                      fontWeight: FontWeight.w800)),
              const Text('⚔️', style: TextStyle(fontSize: 20)),
              Text(right.name,
                  style: const TextStyle(
                      color: AppTheme.accentRed,
                      fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: Stack(
              children: [
                Container(height: 12, color: AppTheme.accentRed),
                FractionallySizedBox(
                  widthFactor: leftFrac.clamp(0.05, 0.95),
                  child: Container(height: 12, color: AppTheme.accentBlue),
                ),
              ],
            ),
          ),
          const SizedBox(height: 4),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('${left.score}',
                  style: const TextStyle(
                      color: AppTheme.accentBlue, fontWeight: FontWeight.w800)),
              Text('${right.score}',
                  style: const TextStyle(
                      color: AppTheme.accentRed, fontWeight: FontWeight.w800)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildMain() {
    switch (_phase) {
      case 'waiting':
        return const Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(color: AppTheme.primaryColor),
              SizedBox(height: 16),
              Text('Game starting...',
                  style: TextStyle(color: AppTheme.textSecondary)),
            ],
          ),
        );

      case 'question':
        return Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Text('❓', style: TextStyle(fontSize: 40)),
              const SizedBox(height: 16),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(
                  color: AppTheme.backgroundCard.withOpacity(0.7),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: Colors.white.withOpacity(0.1)),
                ),
                child: Text(
                  _question?.questionText ?? '',
                  textAlign: TextAlign.center,
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
              const SizedBox(height: 16),
              const Text('Be first to buzz in!',
                  style: TextStyle(color: AppTheme.textSecondary)),
            ],
          ),
        );

      case 'buzz':
        final isMe = _buzzWinner == widget.playerId;
        return Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                isMe ? '🎯 Your turn to answer!' : '${_buzzWinnerName ?? "Someone"} buzzed in!',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 24),
              if (_question != null)
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.7),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Text(
                    _question!.questionText,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
              if (isMe && _question != null) ...[
                const SizedBox(height: 16),
                ...(_question!.options.asMap().entries.map((e) {
                  final optText = e.value['text']?.toString() ?? '';
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: GestureDetector(
                      onTap: _answered
                          ? null
                          : () async {
                              setState(() {
                                _selectedAnswer = e.key;
                                _answered = true;
                              });
                              await _gameChannel?.sendBroadcastMessage(
                                event: 'answer-submit',
                                payload: {
                                  'playerId': widget.playerId,
                                  'teamId': widget.teamId,
                                  'answerIndex': e.key,
                                },
                              );
                            },
                      child: Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: _selectedAnswer == e.key
                              ? AppTheme.primaryColor.withOpacity(0.3)
                              : AppTheme.backgroundCard.withOpacity(0.7),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: _selectedAnswer == e.key
                                ? AppTheme.primaryColor
                                : Colors.white.withOpacity(0.1),
                          ),
                        ),
                        child: Text(optText,
                            style: const TextStyle(
                                color: AppTheme.textPrimary,
                                fontWeight: FontWeight.w600)),
                      ),
                    ),
                  );
                })),
              ],
            ],
          ),
        );

      case 'result':
        return Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  _lastCorrect == true ? '✅ Correct!' : '❌ Wrong!',
                  style: TextStyle(
                    fontSize: 32,
                    fontWeight: FontWeight.w900,
                    color: _lastCorrect == true
                        ? AppTheme.accentGreen
                        : AppTheme.accentRed,
                  ),
                ),
                const SizedBox(height: 8),
                const Text('Next question coming up...',
                    style: TextStyle(color: AppTheme.textSecondary)),
              ],
            ),
          ),
        );

      default:
        return const SizedBox.shrink();
    }
  }

  Widget _buildGameOver() {
    final winnerTeam = _teams.where((t) => t.id == _winnerTeamId).toList();
    final winnerName = winnerTeam.isNotEmpty ? winnerTeam.first.name : 'Team';
    final myTeam = _teams.where((t) => t.id == widget.teamId).toList();
    final iWon = myTeam.isNotEmpty && myTeam.first.id == _winnerTeamId;

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(iWon ? '🏆' : '🥈',
                      style: const TextStyle(fontSize: 80)),
                  const SizedBox(height: 20),
                  Text(
                    _winnerTeamId != null
                        ? '$winnerName Wins!'
                        : "It's a Draw!",
                    style: Theme.of(context)
                        .textTheme
                        .headlineMedium
                        ?.copyWith(fontWeight: FontWeight.w900),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 12),
                  if (iWon)
                    const Text('Congratulations! 🎉',
                        style: TextStyle(color: AppTheme.accentGreen))
                  else
                    const Text('Great effort! Better luck next time.',
                        style: TextStyle(color: AppTheme.textSecondary)),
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
                    onPressed: () => context.go('/student/games'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
