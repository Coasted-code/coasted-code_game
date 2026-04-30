import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

/// Student quiz play screen — polls game_sessions every second to detect
/// question index changes, mirroring the web app's polling approach.
class QuizPlayScreen extends StatefulWidget {
  final String sessionId;
  final String playerId;
  final String nickname;

  const QuizPlayScreen({
    super.key,
    required this.sessionId,
    required this.playerId,
    required this.nickname,
  });

  @override
  State<QuizPlayScreen> createState() => _QuizPlayScreenState();
}

class _QuizPlayScreenState extends State<QuizPlayScreen> {
  final _supabase = Supabase.instance.client;
  final _dio = Dio();
  late final String _baseUrl;

  GameSession? _session;
  QuizQuestion? _question;
  List<SessionPlayer> _leaderboard = [];
  int? _selectedAnswer;
  bool _hasAnswered = false;
  bool _showResult = false;
  bool? _lastCorrect;
  int _pointsEarned = 0;
  int _timeLeft = 30;
  Timer? _pollTimer;
  Timer? _questionTimer;
  int _lastQuestionIdx = -2; // sentinel
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _baseUrl = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
    _startPolling();
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    _questionTimer?.cancel();
    super.dispose();
  }

  void _startPolling() {
    _poll(); // immediate
    _pollTimer = Timer.periodic(const Duration(seconds: 1), (_) => _poll());
  }

  Future<void> _poll() async {
    try {
      final data = await _supabase
          .from('game_sessions')
          .select()
          .eq('id', widget.sessionId)
          .single();
      final session = GameSession.fromJson(data);

      if (!mounted) return;

      // Detect question change
      if (session.currentQuestionIndex != _lastQuestionIdx) {
        _lastQuestionIdx = session.currentQuestionIndex;
        setState(() {
          _session = session;
          _loading = false;
          _hasAnswered = false;
          _selectedAnswer = null;
          _showResult = false;
          _lastCorrect = null;
        });

        if (session.currentQuestionIndex >= 0 &&
            session.status != 'finished') {
          _loadQuestion(session);
        } else if (session.status == 'finished') {
          _loadLeaderboard();
        }
      } else {
        setState(() {
          _session = session;
          _loading = false;
        });
      }
    } catch (_) {}
  }

  Future<void> _loadQuestion(GameSession session) async {
    try {
      final res = await _supabase
          .from('quiz_questions')
          .select()
          .eq('quiz_id', session.quizId)
          .order('order')
          .range(session.currentQuestionIndex, session.currentQuestionIndex)
          .single();
      final q = QuizQuestion.fromJson(res);
      _startQuestionTimer(q.timeLimit);
      if (mounted) setState(() => _question = q);
    } catch (_) {}
  }

  void _startQuestionTimer(int limit) {
    _questionTimer?.cancel();
    setState(() => _timeLeft = limit);
    _questionTimer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_timeLeft <= 1) {
        _questionTimer?.cancel();
        if (!_hasAnswered) _submitAnswer(null); // time up
      } else {
        setState(() => _timeLeft--);
      }
    });
  }

  Future<void> _submitAnswer(int? optionId) async {
    if (_hasAnswered || _question == null || _session == null) return;
    _questionTimer?.cancel();
    setState(() {
      _hasAnswered = true;
      _selectedAnswer = optionId;
    });

    try {
      final timeLimit = _question!.timeLimit;
      final elapsed = timeLimit - _timeLeft;
      final res = await _dio.post(
        '$_baseUrl/api/quiz/session',
        data: {
          'action': 'submit_answer',
          'sessionId': widget.sessionId,
          'playerId': widget.playerId,
          'questionId': _question!.id,
          'answer': optionId,
          'timeElapsed': elapsed,
        },
      );
      if (mounted) {
        setState(() {
          _lastCorrect = res.data['correct'] as bool?;
          _pointsEarned = res.data['points'] as int? ?? 0;
          _showResult = true;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() => _showResult = true);
      }
    }
  }

  Future<void> _loadLeaderboard() async {
    try {
      final data = await _supabase
          .from('session_players')
          .select()
          .eq('session_id', widget.sessionId)
          .order('score', ascending: false);
      if (mounted) {
        setState(() {
          _leaderboard =
              (data as List).map((e) => SessionPlayer.fromJson(e)).toList();
        });
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return Scaffold(
        body: Container(
          decoration: AppTheme.primaryGradientDecoration,
          child: const Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                CircularProgressIndicator(color: AppTheme.primaryColor),
                SizedBox(height: 20),
                Text('Waiting for game to start...',
                    style: TextStyle(color: AppTheme.textSecondary)),
              ],
            ),
          ),
        ),
      );
    }

    final session = _session;

    // Game finished → leaderboard
    if (session?.status == 'finished') {
      return _buildLeaderboard();
    }

    // Lobby — waiting
    if (session?.currentQuestionIndex == -1 || session?.status == 'waiting') {
      return _buildLobby(session);
    }

    // Active question
    return _buildQuestion();
  }

  Widget _buildLobby(GameSession? session) {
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
                  const Text('⭐', style: TextStyle(fontSize: 72)),
                  const SizedBox(height: 20),
                  Text(
                    'You\'re in! 🎉',
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Playing as "${widget.nickname}"\nWaiting for the instructor to start...',
                    textAlign: TextAlign.center,
                    style: const TextStyle(
                        color: AppTheme.textSecondary, height: 1.6),
                  ),
                  const SizedBox(height: 32),
                  const CircularProgressIndicator(
                      color: AppTheme.primaryColor),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildQuestion() {
    final q = _question;
    if (q == null) {
      return Scaffold(
        body: Container(
          decoration: AppTheme.primaryGradientDecoration,
          child: const Center(child: CircularProgressIndicator()),
        ),
      );
    }

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Header
                Row(
                  children: [
                    Text(
                      'Q${(_session?.currentQuestionIndex ?? 0) + 1}',
                      style: const TextStyle(
                          color: AppTheme.textSecondary,
                          fontWeight: FontWeight.w600),
                    ),
                    const Spacer(),
                    Text(widget.nickname,
                        style: const TextStyle(
                            color: AppTheme.textSecondary, fontSize: 12)),
                  ],
                ),
                const SizedBox(height: 12),
                TimerBar(secondsLeft: _timeLeft, totalSeconds: q.timeLimit),
                const SizedBox(height: 24),

                // Question
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.7),
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: Colors.white.withOpacity(0.1)),
                  ),
                  child: Text(
                    q.questionText,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                ),
                const SizedBox(height: 20),

                // Result badge
                if (_showResult) ...[
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 300),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: (_lastCorrect == true
                              ? AppTheme.accentGreen
                              : AppTheme.accentRed)
                          .withOpacity(0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          _lastCorrect == true
                              ? Icons.check_circle
                              : Icons.cancel,
                          color: _lastCorrect == true
                              ? AppTheme.accentGreen
                              : AppTheme.accentRed,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          _lastCorrect == true
                              ? '+$_pointsEarned pts'
                              : 'Wrong answer',
                          style: TextStyle(
                            color: _lastCorrect == true
                                ? AppTheme.accentGreen
                                : AppTheme.accentRed,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                ],

                // Options
                Expanded(
                  child: ListView.separated(
                    itemCount: q.options.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final opt = q.options[i];
                      final optId = opt['id'] as int?;
                      final optText = opt['text']?.toString() ?? '';
                      final isSelected = _selectedAnswer == optId;
                      final isCorrect =
                          _showResult && q.correctAnswer.contains(optId);
                      final isWrong = _showResult && isSelected && !isCorrect;

                      return GestureDetector(
                        onTap: _hasAnswered
                            ? null
                            : () => _submitAnswer(optId),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: isCorrect
                                ? AppTheme.accentGreen.withOpacity(0.2)
                                : isWrong
                                    ? AppTheme.accentRed.withOpacity(0.2)
                                    : isSelected
                                        ? AppTheme.primaryColor
                                            .withOpacity(0.2)
                                        : AppTheme.backgroundCard
                                            .withOpacity(0.7),
                            borderRadius: BorderRadius.circular(14),
                            border: Border.all(
                              color: isCorrect
                                  ? AppTheme.accentGreen
                                  : isWrong
                                      ? AppTheme.accentRed
                                      : isSelected
                                          ? AppTheme.primaryColor
                                          : Colors.white.withOpacity(0.1),
                              width: isSelected || isCorrect || isWrong
                                  ? 2
                                  : 1,
                            ),
                          ),
                          child: Text(
                            optText,
                            style: const TextStyle(
                              color: AppTheme.textPrimary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildLeaderboard() {
    final myEntry = _leaderboard.firstWhere(
        (p) => p.id == widget.playerId,
        orElse: () => SessionPlayer(
            id: '', sessionId: '', nickname: widget.nickname));
    final myRank = _leaderboard.indexWhere((p) => p.id == widget.playerId) + 1;

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    const Text('🏆', style: TextStyle(fontSize: 56)),
                    const SizedBox(height: 12),
                    Text('Game Over!',
                        style: Theme.of(context)
                            .textTheme
                            .headlineMedium
                            ?.copyWith(fontWeight: FontWeight.w900)),
                    if (myRank > 0)
                      Text(
                        '#$myRank — ${myEntry.score} pts',
                        style: const TextStyle(
                            color: AppTheme.textSecondary, fontSize: 16),
                      ),
                  ],
                ),
              ),
              Expanded(
                child: ListView.separated(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  itemCount: _leaderboard.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (_, i) {
                    final p = _leaderboard[i];
                    final isMe = p.id == widget.playerId;
                    return Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: isMe
                            ? AppTheme.primaryColor.withOpacity(0.2)
                            : AppTheme.backgroundCard.withOpacity(0.6),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isMe
                              ? AppTheme.primaryColor.withOpacity(0.5)
                              : Colors.white.withOpacity(0.08),
                        ),
                      ),
                      child: Row(
                        children: [
                          Text(
                            '${i + 1}',
                            style: TextStyle(
                              color: i == 0
                                  ? AppTheme.accentYellow
                                  : AppTheme.textSecondary,
                              fontWeight: FontWeight.w800,
                              fontSize: 16,
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Text(
                              p.nickname + (isMe ? ' (You)' : ''),
                              style: TextStyle(
                                color: isMe
                                    ? AppTheme.primaryLight
                                    : AppTheme.textPrimary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          Text(
                            '${p.score} pts',
                            style: const TextStyle(
                                color: AppTheme.accentYellow,
                                fontWeight: FontWeight.w700),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(20),
                child: AppButton(
                    label: 'Back to Dashboard',
                    onPressed: () => context.go('/student/games')),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
