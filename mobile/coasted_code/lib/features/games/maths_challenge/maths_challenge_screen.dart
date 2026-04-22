import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/utils/math_generator.dart';
import '../../../shared/widgets/app_widgets.dart';

enum _Screen { ageSelect, game, results }

class MathsChallengeScreen extends StatefulWidget {
  const MathsChallengeScreen({super.key});

  @override
  State<MathsChallengeScreen> createState() => _MathsChallengeScreenState();
}

class _MathsChallengeScreenState extends State<MathsChallengeScreen> {
  static const _totalQuestions = 7;
  static const _questionTime = 20;

  _Screen _screen = _Screen.ageSelect;
  AgeBand _ageBand = AgeBand.age10to13;
  MathDifficulty _difficulty = MathDifficulty.easy;

  MathQuestion? _question;
  int _currentQ = 0;
  int _score = 0;
  int _timeLeft = _questionTime;
  int? _selected;
  bool _answered = false;
  final List<AnswerRecord> _history = [];
  Timer? _timer;
  final _startTime = <int>[];

  void _startGame() {
    setState(() {
      _screen = _Screen.game;
      _currentQ = 0;
      _score = 0;
      _history.clear();
      _difficulty = MathDifficulty.easy;
    });
    _loadQuestion();
  }

  void _loadQuestion() {
    _timer?.cancel();
    final q = generateQuestion(_ageBand, _difficulty);
    final now = DateTime.now().millisecondsSinceEpoch;
    if (_startTime.length <= _currentQ) _startTime.add(now);
    setState(() {
      _question = q;
      _timeLeft = _questionTime;
      _selected = null;
      _answered = false;
    });
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_timeLeft <= 1) {
        _timer?.cancel();
        _handleAnswer(null); // time up = wrong
      } else {
        setState(() => _timeLeft--);
      }
    });
  }

  void _handleAnswer(int? chosen) {
    if (_answered) return;
    _timer?.cancel();
    final now = DateTime.now().millisecondsSinceEpoch;
    final elapsed = now - (_startTime.isNotEmpty ? _startTime.last : now);
    final correct = chosen == _question?.answer;
    setState(() {
      _selected = chosen;
      _answered = true;
      if (correct) _score++;
      _history.add(AnswerRecord(correct: correct, timeMs: elapsed));
    });

    Future.delayed(const Duration(milliseconds: 1200), () {
      if (!mounted) return;
      if (_currentQ + 1 >= _totalQuestions) {
        setState(() => _screen = _Screen.results);
      } else {
        setState(() {
          _currentQ++;
          _difficulty = nextDifficulty(_history, _difficulty, _ageBand);
        });
        _loadQuestion();
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: switch (_screen) {
            _Screen.ageSelect => _buildAgeSelect(),
            _Screen.game => _buildGame(),
            _Screen.results => _buildResults(),
          },
        ),
      ),
    );
  }

  // ── Age select ───────────────────────────────────────────────────────────────

  Widget _buildAgeSelect() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GestureDetector(
            onTap: () => context.pop(),
            child: const Icon(Icons.arrow_back_ios, color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 28),
          const Text('🧮', style: TextStyle(fontSize: 52)),
          const SizedBox(height: 16),
          Text('Maths Challenge',
              style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          const Text(
            '7 questions that adapt to your skill level',
            style: TextStyle(color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 40),
          const SectionHeader(title: 'Select your age group'),
          const SizedBox(height: 16),
          for (final band in AgeBand.values) ...[
            _AgeBandCard(
              label: ageBandLabel(band),
              selected: _ageBand == band,
              onTap: () => setState(() => _ageBand = band),
            ),
            const SizedBox(height: 12),
          ],
          const Spacer(),
          AppButton(label: 'Start Game', onPressed: _startGame),
        ],
      ),
    );
  }

  // ── Game ─────────────────────────────────────────────────────────────────────

  Widget _buildGame() {
    final q = _question;
    if (q == null) return const Center(child: CircularProgressIndicator());

    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          // Progress
          Row(
            children: [
              Text(
                'Q${_currentQ + 1} / $_totalQuestions',
                style: const TextStyle(
                    color: AppTheme.textSecondary, fontWeight: FontWeight.w600),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppTheme.accentYellow.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '⭐ $_score',
                  style: const TextStyle(
                      color: AppTheme.accentYellow, fontWeight: FontWeight.w800),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          TimerBar(secondsLeft: _timeLeft, totalSeconds: _questionTime),
          const SizedBox(height: 32),

          // Question
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(28),
            decoration: BoxDecoration(
              color: AppTheme.backgroundCard.withOpacity(0.7),
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.white.withOpacity(0.1)),
            ),
            child: Text(
              q.text,
              textAlign: TextAlign.center,
              style: Theme.of(context)
                  .textTheme
                  .headlineMedium
                  ?.copyWith(fontSize: 36, fontWeight: FontWeight.w900),
            ),
          ),
          const SizedBox(height: 24),

          // Options
          Expanded(
            child: GridView.builder(
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                childAspectRatio: 2,
                mainAxisSpacing: 12,
                crossAxisSpacing: 12,
              ),
              itemCount: q.options.length,
              itemBuilder: (_, i) {
                final opt = q.options[i];
                Color bg = AppTheme.backgroundCard.withOpacity(0.7);
                Color border = Colors.white.withOpacity(0.1);
                if (_answered) {
                  if (opt == q.answer) {
                    bg = AppTheme.accentGreen.withOpacity(0.2);
                    border = AppTheme.accentGreen;
                  } else if (opt == _selected) {
                    bg = AppTheme.accentRed.withOpacity(0.2);
                    border = AppTheme.accentRed;
                  }
                }
                return GestureDetector(
                  onTap: () => _handleAnswer(opt),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    decoration: BoxDecoration(
                      color: bg,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: border, width: 1.5),
                    ),
                    child: Center(
                      child: Text(
                        '$opt',
                        style: const TextStyle(
                          color: AppTheme.textPrimary,
                          fontSize: 22,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  // ── Results ──────────────────────────────────────────────────────────────────

  Widget _buildResults() {
    final accuracy = (_score / _totalQuestions * 100).roundToDouble();
    final badge = getBadge(accuracy);
    final correct = _history.where((r) => r.correct).length;

    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        children: [
          Text(badge.emoji, style: const TextStyle(fontSize: 72)),
          const SizedBox(height: 16),
          Text(
            badge.label,
            style: Theme.of(context)
                .textTheme
                .headlineMedium
                ?.copyWith(fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 8),
          Text(
            'Age group: ${ageBandLabel(_ageBand)}',
            style: const TextStyle(color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 32),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              ScoreBadge(
                  score: correct,
                  label: 'Correct',
                  color: AppTheme.accentGreen),
              ScoreBadge(
                  score: _totalQuestions - correct,
                  label: 'Wrong',
                  color: AppTheme.accentRed),
              ScoreBadge(
                  score: accuracy.toInt(),
                  label: 'Accuracy %',
                  color: AppTheme.accentBlue),
            ],
          ),
          const Spacer(),
          AppButton(
            label: 'Play Again',
            onPressed: () => setState(() {
              _screen = _Screen.ageSelect;
              _history.clear();
              _startTime.clear();
            }),
          ),
          const SizedBox(height: 12),
          AppButton(
            label: 'Back to Dashboard',
            onPressed: () => context.pop(),
            color: AppTheme.backgroundCard,
          ),
        ],
      ),
    );
  }
}

class _AgeBandCard extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _AgeBandCard({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: selected
              ? AppTheme.primaryColor.withOpacity(0.15)
              : AppTheme.backgroundCard.withOpacity(0.6),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected
                ? AppTheme.primaryColor
                : Colors.white.withOpacity(0.1),
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Text(
              'Ages $label',
              style: TextStyle(
                color: selected ? AppTheme.primaryLight : AppTheme.textPrimary,
                fontWeight: FontWeight.w700,
                fontSize: 16,
              ),
            ),
            const Spacer(),
            if (selected)
              const Icon(Icons.check_circle, color: AppTheme.primaryColor),
          ],
        ),
      ),
    );
  }
}
