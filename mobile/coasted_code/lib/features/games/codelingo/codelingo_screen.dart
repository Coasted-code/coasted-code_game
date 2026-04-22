import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/utils/codelingo_levels.dart';
import '../../../shared/widgets/app_widgets.dart';

const _storageKey = 'codelingo-progress';

class CodeLingoScreen extends StatefulWidget {
  const CodeLingoScreen({super.key});

  @override
  State<CodeLingoScreen> createState() => _CodeLingoScreenState();
}

class _CodeLingoScreenState extends State<CodeLingoScreen> {
  CodeLingoProgress _progress = const CodeLingoProgress();
  int _currentIdx = 0;
  final Map<int, String> _codes = {};
  String _result = 'idle'; // idle | correct | wrong
  bool _showHint = false;
  bool _showSolution = false;
  int _wrongAttempts = 0;
  String? _newBadge;
  bool _showBadgeToast = false;
  bool _showLevelList = true;

  @override
  void initState() {
    super.initState();
    _loadProgress();
  }

  Future<void> _loadProgress() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw != null) {
      setState(() {
        _progress = CodeLingoProgress.fromJson(jsonDecode(raw));
      });
    }
  }

  Future<void> _saveProgress(CodeLingoProgress p) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_storageKey, jsonEncode(p.toJson()));
  }

  CodeLingoLevel get _level => kCodeLingoLevels[_currentIdx];
  String get _code => _codes[_level.id] ?? _level.starterCode;

  bool _isUnlocked(int idx) {
    if (idx == 0) return true;
    return _progress.completed.contains(kCodeLingoLevels[idx - 1].id) ||
        _progress.completed.contains(kCodeLingoLevels[idx].id);
  }

  void _selectLevel(int idx) {
    if (!_isUnlocked(idx)) return;
    setState(() {
      _currentIdx = idx;
      _result = 'idle';
      _showHint = false;
      _showSolution = false;
      _wrongAttempts = 0;
      _showLevelList = false;
    });
  }

  void _handleRun() {
    final trimmed = _code.trim();
    if (trimmed.isEmpty || trimmed == _level.starterCode.trim()) return;

    final isCorrect = _level.validate(_code);
    setState(() => _result = isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      final today = DateTime.now().toDateString();
      final alreadyDone = _progress.completed.contains(_level.id);
      var newCompleted = List<int>.from(_progress.completed);
      var newStreak = _progress.streak;

      if (!alreadyDone) {
        newCompleted.add(_level.id);
        final last = _progress.lastDate;
        final yesterday =
            DateTime.now().subtract(const Duration(days: 1)).toDateString();
        if (last == today || last == yesterday) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
        final updated = CodeLingoProgress(
            completed: newCompleted, streak: newStreak, lastDate: today);
        setState(() {
          _progress = updated;
          _newBadge = _level.badge;
          _showBadgeToast = true;
        });
        _saveProgress(updated);
        Future.delayed(const Duration(milliseconds: 3500),
            () => mounted ? setState(() => _showBadgeToast = false) : null);
      }
    } else {
      final next = _wrongAttempts + 1;
      setState(() {
        _wrongAttempts = next;
        if (next >= 3) _showSolution = true;
      });
    }
  }

  void _handleReset() {
    setState(() {
      _codes[_level.id] = _level.starterCode;
      _result = 'idle';
      _showHint = false;
      _showSolution = false;
      _wrongAttempts = 0;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Stack(
            children: [
              if (_showLevelList) _buildLevelList() else _buildLesson(),

              // Badge toast
              if (_showBadgeToast && _newBadge != null)
                Positioned(
                  top: 12,
                  left: 20,
                  right: 20,
                  child: Material(
                    color: Colors.transparent,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 20, vertical: 12),
                      decoration: BoxDecoration(
                        color: AppTheme.accentYellow,
                        borderRadius: BorderRadius.circular(16),
                        boxShadow: [
                          BoxShadow(
                              color: Colors.black.withOpacity(0.3),
                              blurRadius: 12),
                        ],
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(Icons.star, color: Colors.black),
                          const SizedBox(width: 8),
                          Text(
                            'Badge Earned: $_newBadge',
                            style: const TextStyle(
                              color: Colors.black,
                              fontWeight: FontWeight.w900,
                              fontSize: 15,
                            ),
                          ),
                        ],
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

  // ── Level list ───────────────────────────────────────────────────────────────

  Widget _buildLevelList() {
    final done = _progress.completed.length;
    final pct = (done / kCodeLingoLevels.length * 100).round();

    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              GestureDetector(
                onTap: () => context.pop(),
                child: const Icon(Icons.arrow_back_ios,
                    color: AppTheme.textSecondary),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('CodeLingo 🐍',
                        style: Theme.of(context).textTheme.titleLarge),
                    Text(
                      '$done/${kCodeLingoLevels.length} completed • $pct%',
                      style: const TextStyle(
                          color: AppTheme.textSecondary, fontSize: 12),
                    ),
                  ],
                ),
              ),
              if (_progress.streak > 0)
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: AppTheme.accentOrange.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    '🔥 ${_progress.streak}',
                    style: const TextStyle(
                        color: AppTheme.accentOrange,
                        fontWeight: FontWeight.w700),
                  ),
                ),
            ],
          ),
        ),

        // Progress bar
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: LinearProgressIndicator(
            value: done / kCodeLingoLevels.length,
            backgroundColor: AppTheme.backgroundCard,
            valueColor:
                const AlwaysStoppedAnimation<Color>(AppTheme.accentGreen),
            minHeight: 6,
            borderRadius: BorderRadius.circular(3),
          ),
        ),
        const SizedBox(height: 16),

        Expanded(
          child: ListView.separated(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            itemCount: kCodeLingoLevels.length,
            separatorBuilder: (_, __) => const SizedBox(height: 10),
            itemBuilder: (_, i) {
              final lvl = kCodeLingoLevels[i];
              final unlocked = _isUnlocked(i);
              final completed = _progress.completed.contains(lvl.id);
              return _LevelTile(
                level: lvl,
                unlocked: unlocked,
                completed: completed,
                onTap: () => _selectLevel(i),
              );
            },
          ),
        ),
      ],
    );
  }

  // ── Lesson ───────────────────────────────────────────────────────────────────

  Widget _buildLesson() {
    final isCorrect = _result == 'correct';
    final isWrong = _result == 'wrong';
    final completed = _progress.completed.contains(_level.id);

    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              GestureDetector(
                onTap: () => setState(() => _showLevelList = true),
                child: const Icon(Icons.arrow_back_ios,
                    color: AppTheme.textSecondary),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  '${_level.id}. ${_level.title}',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: _difficultyColor(_level.difficulty).withOpacity(0.2),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  _difficultyLabel(_level.difficulty),
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: _difficultyColor(_level.difficulty),
                  ),
                ),
              ),
            ],
          ),
        ),

        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Concept
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.accentBlue.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                        color: AppTheme.accentBlue.withOpacity(0.3)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _level.concept,
                        style: const TextStyle(
                            color: AppTheme.accentBlue,
                            fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        _level.description,
                        style: const TextStyle(
                            color: AppTheme.textSecondary, fontSize: 13),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),

                // Task
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.6),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('📋 Task',
                          style: TextStyle(
                              color: AppTheme.textPrimary,
                              fontWeight: FontWeight.w700)),
                      const SizedBox(height: 6),
                      Text(
                        _level.task,
                        style: const TextStyle(
                            color: AppTheme.textSecondary,
                            fontSize: 13,
                            height: 1.5),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),

                // Code editor
                Container(
                  decoration: BoxDecoration(
                    color: const Color(0xFF0D1117),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: isCorrect
                          ? AppTheme.accentGreen
                          : isWrong
                              ? AppTheme.accentRed
                              : Colors.white.withOpacity(0.1),
                      width: isCorrect || isWrong ? 2 : 1,
                    ),
                  ),
                  child: Column(
                    children: [
                      // Toolbar
                      Padding(
                        padding: const EdgeInsets.all(10),
                        child: Row(
                          children: [
                            const Text('Python',
                                style: TextStyle(
                                    color: AppTheme.textTertiary, fontSize: 11)),
                            const Spacer(),
                            GestureDetector(
                              onTap: _handleReset,
                              child: const Icon(Icons.refresh,
                                  color: AppTheme.textTertiary, size: 18),
                            ),
                          ],
                        ),
                      ),
                      TextField(
                        controller: TextEditingController(text: _code)
                          ..selection = TextSelection.collapsed(
                              offset: _code.length),
                        onChanged: (v) =>
                            setState(() => _codes[_level.id] = v),
                        maxLines: null,
                        minLines: 6,
                        style: const TextStyle(
                          fontFamily: 'monospace',
                          color: Color(0xFFE6EDF3),
                          fontSize: 13,
                          height: 1.6,
                        ),
                        decoration: const InputDecoration(
                          border: InputBorder.none,
                          contentPadding: EdgeInsets.fromLTRB(14, 0, 14, 14),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),

                // Feedback
                if (isCorrect)
                  _FeedbackBanner(
                      icon: Icons.check_circle,
                      color: AppTheme.accentGreen,
                      text: '✅ Correct! ${_level.badge}')
                else if (isWrong)
                  _FeedbackBanner(
                      icon: Icons.cancel,
                      color: AppTheme.accentRed,
                      text: '❌ Not quite — try again!'),

                // Hint
                if (_showHint)
                  Container(
                    width: double.infinity,
                    margin: const EdgeInsets.only(top: 8),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppTheme.accentYellow.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                          color: AppTheme.accentYellow.withOpacity(0.4)),
                    ),
                    child: Text(
                      '💡 ${_level.hint}',
                      style: const TextStyle(
                          color: AppTheme.accentYellow,
                          fontSize: 13,
                          height: 1.5,
                          fontFamily: 'monospace'),
                    ),
                  ),

                // Solution
                if (_showSolution)
                  Container(
                    width: double.infinity,
                    margin: const EdgeInsets.only(top: 8),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppTheme.accentPurple.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                          color: AppTheme.accentPurple.withOpacity(0.4)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('💡 Solution',
                            style: TextStyle(
                                color: AppTheme.accentPurple,
                                fontWeight: FontWeight.w700)),
                        const SizedBox(height: 6),
                        Text(
                          _level.solution,
                          style: const TextStyle(
                              color: AppTheme.textSecondary,
                              fontFamily: 'monospace',
                              fontSize: 13),
                        ),
                      ],
                    ),
                  ),

                const SizedBox(height: 80),
              ],
            ),
          ),
        ),

        // Bottom bar
        Container(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
          color: AppTheme.backgroundDark,
          child: Row(
            children: [
              GestureDetector(
                onTap: () => setState(() => _showHint = !_showHint),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.6),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white.withOpacity(0.1)),
                  ),
                  child: const Text('💡', style: TextStyle(fontSize: 20)),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: AppButton(
                  label: completed ? '✓ Completed — Run Again' : '▶ Run Code',
                  onPressed: _handleRun,
                  color: completed ? AppTheme.accentGreen : AppTheme.primaryColor,
                ),
              ),
              if (_currentIdx < kCodeLingoLevels.length - 1 && completed) ...[
                const SizedBox(width: 12),
                GestureDetector(
                  onTap: () => _selectLevel(_currentIdx + 1),
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppTheme.accentGreen.withOpacity(0.2),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.arrow_forward,
                        color: AppTheme.accentGreen),
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _LevelTile extends StatelessWidget {
  final CodeLingoLevel level;
  final bool unlocked;
  final bool completed;
  final VoidCallback onTap;

  const _LevelTile({
    required this.level,
    required this.unlocked,
    required this.completed,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: unlocked ? onTap : null,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withOpacity(0.6),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: completed
                ? AppTheme.accentGreen.withOpacity(0.5)
                : Colors.white.withOpacity(0.08),
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: completed
                    ? AppTheme.accentGreen.withOpacity(0.2)
                    : unlocked
                        ? AppTheme.primaryColor.withOpacity(0.2)
                        : AppTheme.backgroundCard,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Center(
                child: completed
                    ? const Icon(Icons.check, color: AppTheme.accentGreen, size: 18)
                    : unlocked
                        ? Text('${level.id}',
                            style: const TextStyle(
                                color: AppTheme.primaryLight,
                                fontWeight: FontWeight.w800))
                        : const Icon(Icons.lock, color: AppTheme.textTertiary, size: 16),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    level.title,
                    style: TextStyle(
                      color: unlocked
                          ? AppTheme.textPrimary
                          : AppTheme.textTertiary,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    level.concept,
                    style: const TextStyle(
                        color: AppTheme.textSecondary, fontSize: 11),
                  ),
                ],
              ),
            ),
            if (completed)
              Text(level.badge, style: const TextStyle(fontSize: 18)),
          ],
        ),
      ),
    );
  }
}

class _FeedbackBanner extends StatelessWidget {
  final IconData icon;
  final Color color;
  final String text;

  const _FeedbackBanner(
      {required this.icon, required this.color, required this.text});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withOpacity(0.4)),
      ),
      child: Row(
        children: [
          Icon(icon, color: color, size: 18),
          const SizedBox(width: 8),
          Text(text,
              style: TextStyle(color: color, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}

Color _difficultyColor(CodingDifficulty d) {
  switch (d) {
    case CodingDifficulty.beginner:
      return AppTheme.accentGreen;
    case CodingDifficulty.intermediate:
      return AppTheme.accentYellow;
    case CodingDifficulty.advanced:
      return AppTheme.accentRed;
  }
}

String _difficultyLabel(CodingDifficulty d) {
  switch (d) {
    case CodingDifficulty.beginner:
      return 'Beginner';
    case CodingDifficulty.intermediate:
      return 'Intermediate';
    case CodingDifficulty.advanced:
      return 'Advanced';
  }
}

extension on DateTime {
  String toDateString() =>
      '${weekday == 7 ? "Sun" : weekday == 1 ? "Mon" : weekday == 2 ? "Tue" : weekday == 3 ? "Wed" : weekday == 4 ? "Thu" : weekday == 5 ? "Fri" : "Sat"} $month/$day/$year';
}
