import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';

import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';
import '../../../shared/utils/maze_mage_levels.dart';
import 'widgets/maze_grid.dart';
import 'widgets/spell_builder.dart';
import 'parsers/spell_executor.dart';
import 'models/maze_mage_progress.dart';

enum ScreenState { chapterSelect, levelSelect, gamePlay }

class MazeMageScreen extends ConsumerStatefulWidget {
  const MazeMageScreen({super.key});

  @override
  ConsumerState<MazeMageScreen> createState() => _MazeMageScreenState();
}

class _MazeMageScreenState extends ConsumerState<MazeMageScreen> {
  ScreenState currentState = ScreenState.chapterSelect;
  int selectedChapter = 1;
  int selectedLevel = 1;
  MazeMageProgress? progress;

  // Gameplay state
  MazeLevel? currentLevel;
  List<SpellCommand> currentSpell = [];
  bool isExecuting = false;
  int executingBlockIndex = -1;
  MazePosition? wizardPosition;
  WizardDirection? wizardDirection;
  int currentMana = 100;
  bool levelComplete = false;
  bool levelFailed = false;
  String? failureReason;

  @override
  void initState() {
    super.initState();
    _loadProgress();
  }

  Future<void> _loadProgress() async {
    final prefs = await SharedPreferences.getInstance();
    final progressJson = prefs.getString('maze_mage_progress');
    if (progressJson != null) {
      setState(() {
        progress = MazeMageProgress.fromJson(jsonDecode(progressJson));
      });
    } else {
      setState(() {
        progress = const MazeMageProgress();
      });
    }
  }

  Future<void> _saveProgress() async {
    if (progress == null) return;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
        'maze_mage_progress', jsonEncode(progress!.toJson()));
  }

  void _selectChapter(int chapter) {
    if (progress != null && progress!.isChapterUnlocked(chapter)) {
      setState(() {
        selectedChapter = chapter;
        currentState = ScreenState.levelSelect;
      });
    }
  }

  void _selectLevel(int level) {
    setState(() {
      selectedLevel = level;
      currentState = ScreenState.gamePlay;
      _loadLevel();
    });
  }

  void _loadLevel() {
    final levels = MazeMageLevels.getLevelsForChapter(selectedChapter);
    final level = levels.firstWhere(
      (l) => l.level == selectedLevel,
      orElse: () => levels.first,
    );

    setState(() {
      currentLevel = level;
      currentSpell = [];
      isExecuting = false;
      executingBlockIndex = -1;
      wizardPosition = level.startPosition;
      wizardDirection = level.startDirection;
      currentMana = level.manaLimit ?? 100;
      levelComplete = false;
      levelFailed = false;
      failureReason = null;
    });
  }

  void _onSpellChanged(List<SpellCommand> newSpell) {
    setState(() {
      currentSpell = newSpell;
    });
  }

  Future<void> _runSpell() async {
    if (currentLevel == null || currentSpell.isEmpty || isExecuting) return;

    setState(() {
      isExecuting = true;
      executingBlockIndex = -1;
      levelComplete = false;
      levelFailed = false;
      failureReason = null;
    });

    final executor = SpellExecutor(
      grid: currentLevel!.grid,
      gridSize: currentLevel!.gridSize,
      onStep: (context) {
        setState(() {
          wizardPosition = context.position;
          wizardDirection = context.direction;
          currentMana = context.mana;
        });
      },
      onComplete: () {
        setState(() {
          isExecuting = false;
          levelComplete = true;
          _onLevelComplete();
        });
      },
      onError: (error) {
        setState(() {
          isExecuting = false;
          levelFailed = true;
          failureReason = error;
        });
        _showFailureDialog();
      },
    );

    await executor.executeSpell(
      currentSpell,
      currentLevel!.startPosition,
      currentLevel!.startDirection,
      startingMana: currentMana,
    );
  }

  void _resetGame() {
    if (currentLevel == null) return;
    setState(() {
      currentSpell = [];
      isExecuting = false;
      executingBlockIndex = -1;
      wizardPosition = currentLevel!.startPosition;
      wizardDirection = currentLevel!.startDirection;
      currentMana = currentLevel!.manaLimit ?? 100;
      levelComplete = false;
      levelFailed = false;
      failureReason = null;
    });
  }

  Future<void> _showHint() async {
    if (currentLevel == null) return;

    final levelId = currentLevel!.id;
    final remainingHints = progress?.getHintsForLevel(levelId) ?? 3;

    if (remainingHints > 0) {
      await MazeMageProgressService.useHint(levelId);
      await _loadProgress();

      if (!mounted) return;
      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          backgroundColor: AppTheme.backgroundCard,
          title: Row(
            children: [
              Icon(Icons.lightbulb,
                  color: AppTheme.accentYellow, size: 28),
              const SizedBox(width: 8),
              const Text('Hint',
                  style: TextStyle(color: AppTheme.textPrimary)),
            ],
          ),
          content: Text(
            currentLevel!.hint,
            style: const TextStyle(color: AppTheme.textSecondary, fontSize: 16),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Got it!',
                  style: TextStyle(color: AppTheme.accentPurple)),
            ),
          ],
        ),
      );
    } else {
      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          backgroundColor: AppTheme.backgroundCard,
          title: const Text('No hints remaining!',
              style: TextStyle(color: AppTheme.textPrimary)),
          content: const Text(
            'You\'ve used all your hints for this level.',
            style: TextStyle(color: AppTheme.textSecondary),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('OK',
                  style: TextStyle(color: AppTheme.accentPurple)),
            ),
          ],
        ),
      );
    }
  }

  void _skipLevel() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.backgroundCard,
        title: const Text('Skip Level?',
            style: TextStyle(color: AppTheme.textPrimary)),
        content: const Text(
          'Are you sure you want to skip this level? You won\'t earn any stars.',
          style: TextStyle(color: AppTheme.textSecondary),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel',
                style: TextStyle(color: AppTheme.textSecondary)),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _backToLevels();
            },
            child: const Text('Skip',
                style: TextStyle(color: AppTheme.accentRed)),
          ),
        ],
      ),
    );
  }

  Future<void> _onLevelComplete() async {
    if (currentLevel == null) return;

    // Calculate stars
    final stars = MazeMageProgressService.calculateStars(
      currentSpell.length,
      currentLevel!.stars2,
      currentLevel!.stars3,
    );

    // Check for efficient caster badge
    if (MazeMageProgressService.canEarnEfficientCasterBadge(
          currentSpell.length,
          currentLevel!.stars3,
        )) {
      // Badge will be awarded in progress update
    }

    // Update progress
    final updatedProgress =
        await MazeMageProgressService.updateLevelStars(
      currentLevel!.id,
      stars,
    );

    // Check if chapter should be unlocked
    if (MazeMageProgressService.shouldUnlockNextChapter(
          updatedProgress.completedLevels,
          selectedChapter,
        )) {
      await MazeMageProgressService.unlockChapter(selectedChapter + 1);
      await _loadProgress();
    } else {
      setState(() {
        progress = updatedProgress;
      });
      await _saveProgress();
    }

    if (!mounted) return;
    _showCompletionDialog(stars);
  }

  void _showCompletionDialog(int stars) {
    final levelId = currentLevel!.id;
    final isNewBest = stars > (progress?.getStarsForLevel(levelId) ?? 0);

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.backgroundCard,
        contentPadding: const EdgeInsets.all(20),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Success icon
            Icon(
              isNewBest && stars == 3 ? Icons.emoji_events : Icons.check_circle,
              color: isNewBest && stars == 3
                  ? AppTheme.accentYellow
                  : AppTheme.accentGreen,
              size: 64,
            ),
            const SizedBox(height: 16),

            // Title
            Text(
              isNewBest && stars == 3 ? 'New Best!' : 'Level Complete!',
              style: const TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 8),

            // Stars
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (int i = 0; i < 3; i++)
                  Icon(
                    i < stars ? Icons.star : Icons.star_border,
                    color: i < stars
                        ? AppTheme.accentYellow
                        : AppTheme.textSecondary.withValues(alpha: 0.3),
                    size: 32,
                  ),
              ],
            ),
            const SizedBox(height: 16),

            // Stats
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.backgroundCard.withValues(alpha: 0.5),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      Column(
                        children: [
                          Text('${currentSpell.length}',
                              style: const TextStyle(
                                  fontSize: 20,
                                  fontWeight: FontWeight.bold,
                                  color: AppTheme.textPrimary)),
                          const Text('Blocks Used',
                              style: TextStyle(
                                  fontSize: 12, color: AppTheme.textSecondary)),
                        ],
                      ),
                      if (currentLevel!.manaLimit != null) ...[
                        Container(
                            width: 1,
                            height: 40,
                            color: AppTheme.textSecondary.withValues(alpha: 0.3)),
                        Column(
                          children: [
                            Text('$currentMana',
                                style: const TextStyle(
                                    fontSize: 20,
                                    fontWeight: FontWeight.bold,
                                    color: AppTheme.textPrimary)),
                            const Text('Mana Left',
                                style: TextStyle(
                                    fontSize: 12, color: AppTheme.textSecondary)),
                          ],
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Buttons
            Row(
              children: [
                Expanded(
                  child: AppButton(
                    label: 'Retry',
                    onPressed: () {
                      Navigator.pop(context);
                      _resetGame();
                    },
                    color: AppTheme.textSecondary,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: AppButton(
                    label: selectedLevel < 5 ? 'Next Level' : 'Done',
                    onPressed: () {
                      Navigator.pop(context);
                      if (selectedLevel < 5) {
                        _selectLevel(selectedLevel + 1);
                      } else {
                        _backToLevels();
                      }
                    },
                    color: AppTheme.accentGreen,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  void _showFailureDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.backgroundCard,
        title: Row(
          children: [
            Icon(Icons.error, color: AppTheme.accentRed, size: 28),
            const SizedBox(width: 8),
            const Text('Spell Failed!',
                style: TextStyle(color: AppTheme.textPrimary)),
          ],
        ),
        content: Text(
          failureReason ?? 'Your spell didn\'t reach the goal.',
          style: const TextStyle(color: AppTheme.textSecondary, fontSize: 16),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Try Again',
                style: TextStyle(color: AppTheme.accentPurple)),
          ),
        ],
      ),
    );
  }

  void _backToChapters() {
    setState(() {
      currentState = ScreenState.chapterSelect;
    });
  }

  void _backToLevels() {
    setState(() {
      currentState = ScreenState.levelSelect;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: _buildCurrentScreen(),
        ),
      ),
    );
  }

  Widget _buildCurrentScreen() {
    switch (currentState) {
      case ScreenState.chapterSelect:
        return _buildChapterSelect();
      case ScreenState.levelSelect:
        return _buildLevelSelect();
      case ScreenState.gamePlay:
        return _buildGamePlay();
    }
  }

  Widget _buildChapterSelect() {
    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              IconButton(
                onPressed: () => context.pop(),
                icon: const Icon(Icons.arrow_back,
                    color: AppTheme.textPrimary, size: 24),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text('🧙',
                          style: TextStyle(
                              fontSize: 32, fontWeight: FontWeight.bold)),
                      const SizedBox(width: 12),
                      const Text('Maze Mage',
                          style: TextStyle(
                              fontSize: 28,
                              fontWeight: FontWeight.bold,
                              color: AppTheme.textPrimary)),
                    ],
                  ),
                  const Text('Spell your way through the maze!',
                      style: TextStyle(
                          fontSize: 14, color: AppTheme.textSecondary)),
                ],
              ),
            ],
          ),
        ),

        // Progress Stats
        if (progress != null)
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.backgroundCard.withValues(alpha: 0.6),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                Column(
                  children: [
                    Text('${progress!.totalStars}',
                        style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                            color: AppTheme.accentYellow)),
                    const Text('Total Stars',
                        style: TextStyle(
                            fontSize: 12, color: AppTheme.textSecondary)),
                  ],
                ),
                Container(
                    width: 1,
                    height: 40,
                    color: AppTheme.textSecondary.withValues(alpha: 0.3)),
                Column(
                  children: [
                    Text('${progress!.badges.length}',
                        style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.bold,
                            color: AppTheme.accentPurple)),
                    const Text('Badges',
                        style: TextStyle(
                            fontSize: 12, color: AppTheme.textSecondary)),
                  ],
                ),
              ],
            ),
          ),

        const SizedBox(height: 24),

        // Chapter Cards
        Expanded(
          child: ListView(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            children: [
              const SectionHeader(
                  title: '✨ Chapters', subtitle: 'Select a chapter to play'),
              const SizedBox(height: 16),
              _buildChapterCard(
                chapter: 1,
                title: 'Sequence',
                concept: 'Basic movement and turns',
                emoji: '📍',
                color: AppTheme.accentBlue,
                isLocked: false,
              ),
              const SizedBox(height: 14),
              _buildChapterCard(
                chapter: 2,
                title: 'Loops',
                concept: 'Repeat blocks',
                emoji: '🔄',
                color: AppTheme.accentGreen,
                isLocked: progress == null || !progress!.isChapterUnlocked(2),
              ),
              const SizedBox(height: 14),
              _buildChapterCard(
                chapter: 3,
                title: 'Conditionals',
                concept: 'If-wall-then blocks',
                emoji: '❓',
                color: AppTheme.accentYellow,
                isLocked: progress == null || !progress!.isChapterUnlocked(3),
              ),
              const SizedBox(height: 14),
              _buildChapterCard(
                chapter: 4,
                title: 'Variables',
                concept: 'Mana management',
                emoji: '⚡',
                color: AppTheme.accentPurple,
                isLocked: progress == null || !progress!.isChapterUnlocked(4),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildChapterCard({
    required int chapter,
    required String title,
    required String concept,
    required String emoji,
    required Color color,
    required bool isLocked,
  }) {
    return GestureDetector(
      onTap: isLocked ? null : () => _selectChapter(chapter),
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: isLocked
                ? [
                    AppTheme.backgroundCard.withValues(alpha: 0.3),
                    AppTheme.backgroundCard.withValues(alpha: 0.1),
                  ]
                : [
                    color.withValues(alpha: 0.8),
                    color.withValues(alpha: 0.4),
                  ],
          ),
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isLocked
                ? AppTheme.textSecondary.withValues(alpha: 0.2)
                : color.withValues(alpha: 0.6),
            width: 2,
          ),
        ),
        child: Row(
          children: [
            Text(emoji,
                style: TextStyle(
                    fontSize: 48,
                    color: isLocked
                        ? AppTheme.textSecondary.withValues(alpha: 0.5)
                        : null)),
            const SizedBox(width: 20),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Chapter $chapter',
                      style: TextStyle(
                          fontSize: 14,
                          color: isLocked
                              ? AppTheme.textSecondary.withValues(alpha: 0.6)
                              : AppTheme.textSecondary)),
                  const SizedBox(height: 4),
                  Text(title,
                      style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: isLocked
                              ? AppTheme.textSecondary.withValues(alpha: 0.6)
                              : AppTheme.textPrimary)),
                  const SizedBox(height: 4),
                  Text(concept,
                      style: TextStyle(
                          fontSize: 14,
                          color: isLocked
                              ? AppTheme.textSecondary.withValues(alpha: 0.4)
                              : AppTheme.textSecondary)),
                ],
              ),
            ),
            if (isLocked)
              Icon(Icons.lock,
                  color: AppTheme.textSecondary.withValues(alpha: 0.4), size: 24)
            else
              Icon(Icons.arrow_forward,
                  color: color.withValues(alpha: 0.8), size: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildLevelSelect() {
    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              IconButton(
                onPressed: _backToChapters,
                icon: const Icon(Icons.arrow_back,
                    color: AppTheme.textPrimary, size: 24),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Chapter $selectedChapter',
                      style: const TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.bold,
                          color: AppTheme.textPrimary)),
                  Text('Select a level',
                      style: TextStyle(
                          fontSize: 14, color: AppTheme.textSecondary)),
                ],
              ),
            ],
          ),
        ),

        // Level Grid
        Expanded(
          child: GridView.builder(
            padding: const EdgeInsets.all(20),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 16,
              crossAxisSpacing: 16,
              childAspectRatio: 1.2,
            ),
            itemCount: 5,
            itemBuilder: (context, index) {
              final level = index + 1;
              final levelId = 'c$selectedChapter-l$level';
              final stars = progress?.getStarsForLevel(levelId) ?? 0;
              final isUnlocked = level == 1 ||
                  (progress != null &&
                      progress!.getStarsForLevel('c$selectedChapter-l${level - 1}') >
                          0);

              return _buildLevelCard(level, stars, isUnlocked);
            },
          ),
        ),
      ],
    );
  }

  Widget _buildLevelCard(int level, int stars, bool isUnlocked) {
    return GestureDetector(
      onTap: isUnlocked ? () => _selectLevel(level) : null,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isUnlocked
              ? AppTheme.backgroundCard.withValues(alpha: 0.6)
              : AppTheme.backgroundCard.withValues(alpha: 0.2),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isUnlocked
                ? AppTheme.accentPurple.withValues(alpha: 0.6)
                : AppTheme.textSecondary.withValues(alpha: 0.2),
            width: 2,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (!isUnlocked)
              Icon(Icons.lock,
                  color: AppTheme.textSecondary.withValues(alpha: 0.4),
                  size: 32)
            else
              Text('$level',
                  style: const TextStyle(
                      fontSize: 48,
                      fontWeight: FontWeight.bold,
                      color: AppTheme.textPrimary)),
            const SizedBox(height: 12),
            if (isUnlocked)
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  for (int i = 0; i < 3; i++)
                    Icon(
                      i < stars ? Icons.star : Icons.star_border,
                      color: i < stars
                          ? AppTheme.accentYellow
                          : AppTheme.textSecondary.withValues(alpha: 0.3),
                      size: 20,
                    ),
                ],
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildGamePlay() {
    if (currentLevel == null) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }

    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              IconButton(
                onPressed: isExecuting ? null : _backToLevels,
                icon: const Icon(Icons.arrow_back,
                    color: AppTheme.textPrimary, size: 24),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      currentLevel!.title,
                      style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: AppTheme.textPrimary),
                    ),
                    Text(
                      'Chapter $selectedChapter • Level $selectedLevel',
                      style: TextStyle(
                          fontSize: 12, color: AppTheme.textSecondary),
                    ),
                  ],
                ),
              ),
              // Mana display for Chapter 4
              if (currentLevel!.manaLimit != null)
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: currentMana < 20
                        ? AppTheme.accentRed.withValues(alpha: 0.2)
                        : AppTheme.accentBlue.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: currentMana < 20
                          ? AppTheme.accentRed
                          : AppTheme.accentBlue,
                      width: 2,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        Icons.bolt,
                        color: currentMana < 20
                            ? AppTheme.accentRed
                            : AppTheme.accentBlue,
                        size: 16,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '$currentMana',
                        style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.bold,
                            color: currentMana < 20
                                ? AppTheme.accentRed
                                : AppTheme.accentBlue),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),

        // Game Content
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Maze Grid
                if (wizardPosition != null && wizardDirection != null)
                  MazeGrid(
                    grid: currentLevel!.grid,
                    wizardPosition: wizardPosition!,
                    wizardDirection: wizardDirection!,
                    cellSize: 35.0,
                  ),

                const SizedBox(height: 16),

                // Execution Controls
                _buildExecutionControls(),

                const SizedBox(height: 16),

                // Spell Builder
                Container(
                  height: 300,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withValues(alpha: 0.3),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: SpellBuilder(
                    availableBlocks: currentLevel!.availableBlocks,
                    currentSpell: currentSpell,
                    maxBlocks: currentLevel!.maxBlocks,
                    onSpellChanged: _onSpellChanged,
                    executingBlockIndex: executingBlockIndex,
                    isExecuting: isExecuting,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildExecutionControls() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withValues(alpha: 0.6),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppTheme.accentPurple.withValues(alpha: 0.3),
          width: 2,
        ),
      ),
      child: Row(
        children: [
          // Run Button
          Expanded(
            child: AppButton(
              label: isExecuting ? 'Casting...' : '▶ Run Spell',
              onPressed: (currentSpell.isEmpty || isExecuting) ? null : _runSpell,
              color: isExecuting ? AppTheme.textSecondary : AppTheme.accentGreen,
              loading: isExecuting,
            ),
          ),
          const SizedBox(width: 8),

          // Reset Button
          AppButton(
            label: '🔄',
            onPressed: isExecuting ? null : _resetGame,
            color: AppTheme.accentYellow,
            width: 50,
          ),
          const SizedBox(width: 8),

          // Hint Button
          AppButton(
            label: '💡',
            onPressed: isExecuting ? null : _showHint,
            color: AppTheme.accentBlue,
            width: 50,
          ),
          const SizedBox(width: 8),

          // Skip Button
          AppButton(
            label: '⏭',
            onPressed: isExecuting ? null : _skipLevel,
            color: AppTheme.textSecondary,
            width: 50,
          ),
        ],
      ),
    );
  }
}
