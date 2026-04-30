import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../../shared/models/app_models.dart';

class MazeMageProgressService {
  static const String _progressKey = 'maze_mage_progress';
  static const int _hintsPerLevel = 3;

  static Future<MazeMageProgress> loadProgress() async {
    final prefs = await SharedPreferences.getInstance();
    final progressJson = prefs.getString(_progressKey);

    if (progressJson != null) {
      try {
        return MazeMageProgress.fromJson(jsonDecode(progressJson));
      } catch (e) {
        // If corrupted, return fresh progress
        return const MazeMageProgress();
      }
    }

    return const MazeMageProgress();
  }

  static Future<void> saveProgress(MazeMageProgress progress) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_progressKey, jsonEncode(progress.toJson()));
  }

  static Future<MazeMageProgress> updateLevelStars(
    String levelId,
    int stars,
  ) async {
    final progress = await loadProgress();

    // Only update if new stars are better
    final currentStars = progress.getStarsForLevel(levelId);
    if (stars > currentStars) {
      final updatedCompleted = Map<String, int>.from(progress.completedLevels);
      updatedCompleted[levelId] = stars;

      // Recalculate total stars
      final totalStars = updatedCompleted.values.reduce((a, b) => a + b);

      // Check for new badges
      final newBadges = _checkForNewBadges(
        updatedCompleted,
        progress.badges,
        totalStars,
      );

      return progress.copyWith(
        completedLevels: updatedCompleted,
        totalStars: totalStars,
        badges: [...progress.badges, ...newBadges],
      );
    }

    return progress;
  }

  static Future<MazeMageProgress> useHint(String levelId) async {
    final progress = await loadProgress();

    final hintsRemaining = progress.getHintsForLevel(levelId);
    if (hintsRemaining > 0) {
      final updatedHints = Map<String, int>.from(progress.hintsRemaining);
      updatedHints[levelId] = hintsRemaining - 1;

      return progress.copyWith(hintsRemaining: updatedHints);
    }

    return progress;
  }

  static Future<MazeMageProgress> unlockChapter(int chapter) async {
    final progress = await loadProgress();

    if (!progress.isChapterUnlocked(chapter)) {
      final updatedChapters = [...progress.unlockedChapters, chapter];
      updatedChapters.sort();

      return progress.copyWith(unlockedChapters: updatedChapters);
    }

    return progress;
  }

  static List<String> _checkForNewBadges(
    Map<String, int> completedLevels,
    List<String> currentBadges,
    int totalStars,
  ) {
    final newBadges = <String>[];

    // First spell - Complete Level 1
    if (!currentBadges.contains('first_spell') &&
        completedLevels.containsKey('c1-l1')) {
      newBadges.add('first_spell');
    }

    // Chapter completion badges
    for (int chapter = 1; chapter <= 4; chapter++) {
      final badgeName = 'chapter_${chapter}_complete';
      if (!currentBadges.contains(badgeName)) {
        bool allComplete = true;
        for (int level = 1; level <= 5; level++) {
          if (!completedLevels.containsKey('c$chapter-l$level')) {
            allComplete = false;
            break;
          }
        }
        if (allComplete) {
          newBadges.add(badgeName);
        }
      }
    }

    // Loop master - Complete Chapter 2 with all 3-star ratings
    if (!currentBadges.contains('loop_master')) {
      bool allThreeStar = true;
      for (int level = 1; level <= 5; level++) {
        final stars = completedLevels['c2-l$level'] ?? 0;
        if (stars < 3) {
          allThreeStar = false;
          break;
        }
      }
      if (allThreeStar) {
        newBadges.add('loop_master');
      }
    }

    // Efficient caster - Solve any level using minimum blocks
    // This is checked during level completion based on blocks used

    // Archmage - Complete all levels with 3-star ratings
    if (!currentBadges.contains('archmage')) {
      bool allThreeStar = true;
      for (int chapter = 1; chapter <= 4; chapter++) {
        for (int level = 1; level <= 5; level++) {
          final stars = completedLevels['c$chapter-l$level'] ?? 0;
          if (stars < 3) {
            allThreeStar = false;
            break;
          }
        }
        if (!allThreeStar) break;
      }
      if (allThreeStar) {
        newBadges.add('archmage');
      }
    }

    // Speed runner - Complete chapter in under 10 minutes
    // This would need to be tracked during gameplay

    return newBadges;
  }

  static Future<void> resetProgress() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_progressKey);
  }

  static int calculateStars(
    int blocksUsed,
    int stars2Threshold,
    int stars3Threshold,
  ) {
    if (blocksUsed <= stars3Threshold) {
      return 3;
    } else if (blocksUsed <= stars2Threshold) {
      return 2;
    } else {
      return 1;
    }
  }

  static bool canEarnEfficientCasterBadge(
    int blocksUsed,
    int optimalBlocks,
  ) {
    return blocksUsed == optimalBlocks;
  }

  static List<String> getBadgeInfo() {
    return [
      'first_spell:🎯 Complete your first spell',
      'chapter_1_complete:📖 Master sequence commands',
      'chapter_2_complete:🔄 Learn the power of loops',
      'chapter_3_complete:❓ Master conditional logic',
      'chapter_4_complete:⚡ Conquer mana management',
      'loop_master:🏆 Perfect all Chapter 2 levels',
      'efficient_caster:💎 Solve with optimal blocks',
      'archmage:👑 Complete all levels perfectly',
      'no_hints_needed:🤔 Complete 5 levels without hints',
      'speed_runner:⚡ Finish chapter in under 10 minutes',
    ];
  }

  static Map<String, String> getBadgeDisplayInfo(String badgeId) {
    final badgeInfo = {
      'first_spell': {'emoji': '🎯', 'name': 'First Spell'},
      'chapter_1_complete': {'emoji': '📖', 'name': 'Sequence Master'},
      'chapter_2_complete': {'emoji': '🔄', 'name': 'Loop Wizard'},
      'chapter_3_complete': {'emoji': '❓', 'name': 'Logic Lord'},
      'chapter_4_complete': {'emoji': '⚡', 'name': 'Mana Master'},
      'loop_master': {'emoji': '🏆', 'name': 'Loop Master'},
      'efficient_caster': {'emoji': '💎', 'name': 'Efficient Caster'},
      'archmage': {'emoji': '👑', 'name': 'Archmage'},
      'no_hints_needed': {'emoji': '🤔', 'name': 'Independent'},
      'speed_runner': {'emoji': '⚡', 'name': 'Speed Runner'},
    };

    return badgeInfo[badgeId] ?? {'emoji': '🏅', 'name': 'Badge'};
  }

  static bool shouldUnlockNextChapter(
    Map<String, int> completedLevels,
    int currentChapter,
  ) {
    // Check if all levels in current chapter are completed
    for (int level = 1; level <= 5; level++) {
      if (!completedLevels.containsKey('c$currentChapter-l$level')) {
        return false;
      }
    }
    return true;
  }

  static List<String> getCompletedLevelsInChapter(
    Map<String, int> completedLevels,
    int chapter,
  ) {
    final completed = <String>[];
    for (int level = 1; level <= 5; level++) {
      final levelId = 'c$chapter-l$level';
      if (completedLevels.containsKey(levelId)) {
        completed.add(levelId);
      }
    }
    return completed;
  }

  static int getChapterStarCount(
    Map<String, int> completedLevels,
    int chapter,
  ) {
    int totalStars = 0;
    for (int level = 1; level <= 5; level++) {
      totalStars += completedLevels['c$chapter-l$level'] ?? 0;
    }
    return totalStars;
  }
}
