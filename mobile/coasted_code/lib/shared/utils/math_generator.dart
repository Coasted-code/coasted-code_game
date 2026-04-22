import 'dart:math';
import '../models/app_models.dart';

final _rng = Random();

int _rand(int min, int max) => _rng.nextInt(max - min + 1) + min;

List<int> _shuffleOptions(int correct, List<int> distractors) {
  final opts = [correct, ...distractors.take(3)];
  opts.shuffle(_rng);
  return opts;
}

/// Generate a math question for the given age band and difficulty.
/// Ports generateQuestion() from app/math-challenge/page.tsx
MathQuestion generateQuestion(AgeBand ageBand, MathDifficulty difficulty) {
  String text = '';
  int answer = 0;

  switch (ageBand) {
    case AgeBand.age6to9:
      switch (difficulty) {
        case MathDifficulty.easy:
          final a = _rand(1, 10), b = _rand(1, 10);
          if (_rng.nextBool()) {
            text = '$a + $b = ?';
            answer = a + b;
          } else {
            final big = max(a, b), small = min(a, b);
            text = '$big − $small = ?';
            answer = big - small;
          }
        case MathDifficulty.medium:
          final a = _rand(2, 5), b = _rand(2, 10);
          text = '$a × $b = ?';
          answer = a * b;
        case MathDifficulty.hard:
          final a = _rand(10, 50), b = _rand(1, 9);
          text = '$a + $b = ?';
          answer = a + b;
      }
    case AgeBand.age10to13:
      switch (difficulty) {
        case MathDifficulty.easy:
          final a = _rand(5, 20), b = _rand(5, 20);
          text = '$a × $b = ?';
          answer = a * b;
        case MathDifficulty.medium:
          final a = _rand(2, 12), b = _rand(2, 12);
          text = '${a * b} ÷ $a = ?';
          answer = b;
        case MathDifficulty.hard:
          final a = _rand(10, 30), b = _rand(10, 30);
          text = '$a × $b = ?';
          answer = a * b;
      }
    case AgeBand.age14to17:
      switch (difficulty) {
        case MathDifficulty.easy:
          final a = _rand(10, 50), b = _rand(10, 50);
          text = '$a × $b = ?';
          answer = a * b;
        case MathDifficulty.medium:
          final base = _rand(2, 12);
          text = '$base² = ?';
          answer = base * base;
        case MathDifficulty.hard:
          final pcts = [10, 20, 25, 50];
          final pct = pcts[_rand(0, 3)];
          final total = _rand(100, 500);
          text = '$pct% of $total = ?';
          answer = ((pct / 100) * total).round();
      }
  }

  final spread = max(3, (answer * 0.2).round());
  final distractors = <int>[];
  while (distractors.length < 3) {
    final d = answer + _rand(-spread, spread);
    if (d != answer && d >= 0 && !distractors.contains(d)) {
      distractors.add(d);
    }
  }

  return MathQuestion(
    text: text,
    answer: answer,
    options: _shuffleOptions(answer, distractors),
    difficulty: difficulty,
  );
}

/// Adaptive difficulty — ports nextDifficulty() from page.tsx
const _speedThresholds = {
  AgeBand.age6to9: 8000,
  AgeBand.age10to13: 6000,
  AgeBand.age14to17: 5000,
};

MathDifficulty nextDifficulty(
  List<AnswerRecord> history,
  MathDifficulty current,
  AgeBand ageBand,
) {
  if (history.length < 2) return current;
  final recent = history.length >= 3 ? history.sublist(history.length - 3) : history;
  final correctCount = recent.where((r) => r.correct).length;
  final avgTime = recent.map((r) => r.timeMs).reduce((a, b) => a + b) / recent.length;
  final threshold = _speedThresholds[ageBand]!;

  if (correctCount >= 2 && avgTime < threshold) {
    return current == MathDifficulty.easy
        ? MathDifficulty.medium
        : MathDifficulty.hard;
  }
  if (correctCount == 0) {
    return current == MathDifficulty.hard
        ? MathDifficulty.medium
        : MathDifficulty.easy;
  }
  return current;
}

/// Badge based on accuracy percentage
BadgeInfo getBadge(double accuracy) {
  if (accuracy == 100) return const BadgeInfo(label: 'Perfect Mind', emoji: '🏆');
  if (accuracy >= 80) return const BadgeInfo(label: 'Maths Star', emoji: '⭐');
  if (accuracy >= 60) return const BadgeInfo(label: 'Brain Builder', emoji: '🧠');
  if (accuracy >= 40) return const BadgeInfo(label: 'Rising Thinker', emoji: '📈');
  return const BadgeInfo(label: 'Champion-in-Training', emoji: '🎖️');
}

String ageBandLabel(AgeBand band) {
  switch (band) {
    case AgeBand.age6to9:
      return '6–9';
    case AgeBand.age10to13:
      return '10–13';
    case AgeBand.age14to17:
      return '14–17';
  }
}
