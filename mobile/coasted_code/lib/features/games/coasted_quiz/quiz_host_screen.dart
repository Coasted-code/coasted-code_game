import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/auth/instructor_auth.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

/// Instructor: create a quiz session and control question flow
class QuizHostScreen extends StatefulWidget {
  const QuizHostScreen({super.key});

  @override
  State<QuizHostScreen> createState() => _QuizHostScreenState();
}

class _QuizHostScreenState extends State<QuizHostScreen> {
  final _supabase = Supabase.instance.client;
  late final String _baseUrl;

  List<Map<String, dynamic>> _quizzes = [];
  String? _selectedQuizId;
  bool _loadingQuizzes = true;
  bool _creating = false;

  GameSession? _session;
  List<SessionPlayer> _players = [];
  List<QuizQuestion> _questions = [];
  int _totalQuestions = 0;
  bool _isActive = false;
  Timer? _pollTimer;

  @override
  void initState() {
    super.initState();
    _baseUrl = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
    _loadQuizzes();
  }

  @override
  void dispose() {
    _pollTimer?.cancel();
    super.dispose();
  }

  Future<void> _loadQuizzes() async {
    try {
      final dio = await InstructorAuth.instance.createAuthDio();
      final res = await dio.get('$_baseUrl/api/instructor/quizzes');
      if (mounted) {
        setState(() {
          _quizzes =
              List<Map<String, dynamic>>.from(res.data['quizzes'] ?? []);
          _loadingQuizzes = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _loadingQuizzes = false);
    }
  }

  Future<void> _createSession() async {
    if (_selectedQuizId == null) {
      showError(context, 'Select a quiz first');
      return;
    }
    setState(() => _creating = true);
    try {
      final dio = await InstructorAuth.instance.createAuthDio();
      final res = await dio.post(
        '$_baseUrl/api/quiz/session',
        data: {'action': 'create', 'quizId': _selectedQuizId},
      );
      final session = GameSession.fromJson(res.data['session']);
      // Load questions count
      final qData = await _supabase
          .from('quiz_questions')
          .select('id')
          .eq('quiz_id', _selectedQuizId!);
      if (mounted) {
        setState(() {
          _session = session;
          _totalQuestions = (qData as List).length;
          _creating = false;
        });
        _startPollingPlayers();
      }
    } catch (e) {
      if (mounted) {
        setState(() => _creating = false);
        showError(context, 'Failed to create session');
      }
    }
  }

  void _startPollingPlayers() {
    _pollTimer = Timer.periodic(const Duration(seconds: 2), (_) async {
      if (_session == null || !mounted) return;
      try {
        final data = await _supabase
            .from('session_players')
            .select()
            .eq('session_id', _session!.id)
            .order('score', ascending: false);
        if (mounted) {
          setState(() {
            _players = (data as List)
                .map((e) => SessionPlayer.fromJson(e))
                .toList();
          });
        }
      } catch (_) {}
    });
  }

  Future<void> _advanceQuestion() async {
    if (_session == null) return;
    final next = (_session!.currentQuestionIndex) + 1;
    if (next >= _totalQuestions) {
      await _endGame();
      return;
    }
    try {
      final dio = await InstructorAuth.instance.createAuthDio();
      await dio.post(
        '$_baseUrl/api/quiz/session',
        data: {
          'action': 'update_state',
          'sessionId': _session!.id,
          'currentQuestionIndex': next,
          'status': 'active',
        },
      );
      if (mounted) {
        setState(() {
          _session = GameSession(
            id: _session!.id,
            quizId: _session!.quizId,
            hostId: _session!.hostId,
            pin: _session!.pin,
            status: 'active',
            currentQuestionIndex: next,
          );
          _isActive = true;
        });
      }
    } catch (e) {
      if (mounted) showError(context, 'Failed to advance question');
    }
  }

  Future<void> _endGame() async {
    if (_session == null) return;
    try {
      final dio = await InstructorAuth.instance.createAuthDio();
      await dio.post(
        '$_baseUrl/api/quiz/session',
        data: {
          'action': 'update_state',
          'sessionId': _session!.id,
          'status': 'finished',
        },
      );
      if (mounted) showSuccess(context, 'Game ended! Showing results to students.');
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: _session == null ? _buildSetup() : _buildControl(),
        ),
      ),
    );
  }

  Widget _buildSetup() {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GestureDetector(
            onTap: () => context.pop(),
            child: const Icon(Icons.arrow_back_ios,
                color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 24),
          const Text('⭐', style: TextStyle(fontSize: 44)),
          const SizedBox(height: 12),
          Text('Host a Quiz',
              style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          const Text('Select a quiz and generate a PIN for students',
              style: TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
          const SizedBox(height: 28),

          if (_loadingQuizzes)
            const Center(child: CircularProgressIndicator())
          else if (_quizzes.isEmpty)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.backgroundCard.withOpacity(0.6),
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Text(
                'No quizzes found. Create quizzes on the web platform first.',
                style: TextStyle(color: AppTheme.textSecondary),
              ),
            )
          else
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const SectionHeader(title: 'Your Quizzes'),
                  const SizedBox(height: 12),
                  Expanded(
                    child: ListView.separated(
                      itemCount: _quizzes.length,
                      separatorBuilder: (_, __) =>
                          const SizedBox(height: 10),
                      itemBuilder: (_, i) {
                        final quiz = _quizzes[i];
                        final id = quiz['id'] as String;
                        final selected = _selectedQuizId == id;
                        return GestureDetector(
                          onTap: () =>
                              setState(() => _selectedQuizId = id),
                          child: Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              color: selected
                                  ? AppTheme.primaryColor.withOpacity(0.15)
                                  : AppTheme.backgroundCard.withOpacity(0.6),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: selected
                                    ? AppTheme.primaryColor
                                    : Colors.white.withOpacity(0.08),
                                width: selected ? 2 : 1,
                              ),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        quiz['title'] ?? 'Untitled',
                                        style: const TextStyle(
                                          color: AppTheme.textPrimary,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                      if (quiz['age_group'] != null)
                                        Text(
                                          'Ages ${quiz['age_group']}',
                                          style: const TextStyle(
                                            color: AppTheme.textSecondary,
                                            fontSize: 11,
                                          ),
                                        ),
                                    ],
                                  ),
                                ),
                                if (selected)
                                  const Icon(Icons.check_circle,
                                      color: AppTheme.primaryColor),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  const SizedBox(height: 16),
                  AppButton(
                    label: 'Create Session & Get PIN',
                    loading: _creating,
                    onPressed: _selectedQuizId == null ? null : _createSession,
                    icon: Icons.play_circle_outline,
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildControl() {
    final session = _session!;
    final qIdx = session.currentQuestionIndex;
    final isInLobby = qIdx == -1;
    final isFinished = session.status == 'finished';

    return Column(
      children: [
        // Header with PIN
        Container(
          padding: const EdgeInsets.all(20),
          color: AppTheme.backgroundCard.withOpacity(0.5),
          child: Column(
            children: [
              Row(
                children: [
                  GestureDetector(
                    onTap: () => context.pop(),
                    child: const Icon(Icons.close,
                        color: AppTheme.textSecondary),
                  ),
                  const Spacer(),
                  const Text('Game PIN',
                      style: TextStyle(color: AppTheme.textSecondary)),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(
                    session.pin,
                    style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 42,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 8,
                    ),
                  ),
                  const SizedBox(width: 12),
                  GestureDetector(
                    onTap: () =>
                        Clipboard.setData(ClipboardData(text: session.pin)),
                    child: const Icon(Icons.copy,
                        color: AppTheme.textTertiary, size: 22),
                  ),
                ],
              ),
              Text(
                '${_players.length} player${_players.length != 1 ? "s" : ""} joined',
                style: const TextStyle(color: AppTheme.textSecondary),
              ),
            ],
          ),
        ),

        // Question progress
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                isInLobby
                    ? 'Waiting in lobby'
                    : isFinished
                        ? 'Game finished'
                        : 'Question ${qIdx + 1} / $_totalQuestions',
                style: const TextStyle(
                    color: AppTheme.textSecondary, fontWeight: FontWeight.w600),
              ),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: isFinished
                      ? AppTheme.accentGreen.withOpacity(0.2)
                      : AppTheme.primaryColor.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  session.status.toUpperCase(),
                  style: TextStyle(
                    color: isFinished
                        ? AppTheme.accentGreen
                        : AppTheme.primaryLight,
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
        ),

        // Players list
        Expanded(
          child: _players.isEmpty
              ? const Center(
                  child: Text('Waiting for students to join...',
                      style: TextStyle(color: AppTheme.textTertiary)),
                )
              : ListView.separated(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: _players.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (_, i) {
                    final p = _players[i];
                    return Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppTheme.backgroundCard.withOpacity(0.6),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 16,
                            backgroundColor:
                                AppTheme.primaryColor.withOpacity(0.3),
                            child: Text(
                              p.nickname[0].toUpperCase(),
                              style: const TextStyle(
                                  color: AppTheme.primaryLight,
                                  fontWeight: FontWeight.w700),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(p.nickname,
                                style: const TextStyle(
                                    color: AppTheme.textPrimary)),
                          ),
                          Text('${p.score} pts',
                              style: const TextStyle(
                                  color: AppTheme.accentYellow,
                                  fontWeight: FontWeight.w700)),
                        ],
                      ),
                    );
                  },
                ),
        ),

        // Control buttons
        if (!isFinished)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
            child: AppButton(
              label: isInLobby
                  ? '▶ Start Game (Q1)'
                  : qIdx + 1 >= _totalQuestions
                      ? '🏁 End Game'
                      : '→ Next Question (Q${qIdx + 2})',
              onPressed: _advanceQuestion,
              color: isInLobby ? AppTheme.accentGreen : AppTheme.primaryColor,
            ),
          ),
      ],
    );
  }
}
