import '../models/app_models.dart';

class MazeMageLevels {
  static List<MazeLevel> getAllLevels() {
    return [
      ...chapter1Levels,
      ...chapter2Levels,
      ...chapter3Levels,
      ...chapter4Levels,
    ];
  }

  static List<MazeLevel> getLevelsForChapter(int chapter) {
    switch (chapter) {
      case 1:
        return chapter1Levels;
      case 2:
        return chapter2Levels;
      case 3:
        return chapter3Levels;
      case 4:
        return chapter4Levels;
      default:
        return [];
    }
  }

  // Chapter 1: Sequence (Levels 1-5)
  static const List<MazeLevel> chapter1Levels = [
    MazeLevel(
      id: 'c1-l1',
      chapter: 1,
      level: 1,
      title: 'First Steps',
      concept: 'Basic Movement',
      grid: [
        [1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 2, 1], // Goal at (4, 2)
        [1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.castSpell,
      ],
      maxBlocks: 5,
      hint: 'Use moveForward to reach the goal. Cast your spell when you get there!',
      stars2: 4, // 4 or fewer blocks for 2 stars
      stars3: 3, // 3 blocks for 3 stars (optimal: move ×3, cast)
    ),

    MazeLevel(
      id: 'c1-l2',
      chapter: 1,
      level: 2,
      title: 'Turn Around',
      concept: 'Turning',
      grid: [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 0, 1], // Goal at (3, 3)
        [1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.castSpell,
      ],
      maxBlocks: 10,
      hint: 'Move forward, turn right at the corner, then move to the goal!',
      stars2: 6,
      stars3: 5,
    ),

    MazeLevel(
      id: 'c1-l3',
      chapter: 1,
      level: 3,
      title: 'The Spiral',
      concept: 'Combining Moves',
      grid: [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.castSpell,
      ],
      maxBlocks: 15,
      hint: 'Follow the spiral path clockwise around the center!',
      stars2: 12,
      stars3: 11,
    ),

    MazeLevel(
      id: 'c1-l4',
      chapter: 1,
      level: 4,
      title: 'Zig Zag',
      concept: 'Path Planning',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1],
        [1, 0, 1, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 1, 2, 1], // Goal at (6, 5)
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.castSpell,
      ],
      maxBlocks: 20,
      hint: 'Navigate the zig-zag path. Plan your turns carefully!',
      stars2: 16,
      stars3: 15,
    ),

    MazeLevel(
      id: 'c1-l5',
      chapter: 1,
      level: 5,
      title: 'The Long Path',
      concept: 'Complex Sequencing',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 2, 1], // Goal at (7, 7)
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.castSpell,
      ],
      maxBlocks: 30,
      hint: 'This is a long journey! Take it step by step.',
      stars2: 25,
      stars3: 23,
    ),
  ];

  // Chapter 2: Loops (Levels 6-10)
  static const List<MazeLevel> chapter2Levels = [
    MazeLevel(
      id: 'c2-l1',
      chapter: 2,
      level: 1,
      title: 'Back and Forth',
      concept: 'Basic Loops',
      grid: [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.castSpell,
      ],
      maxBlocks: 10,
      hint: 'Use repeat2 to avoid writing the same commands twice!',
      stars2: 6,
      stars3: 5,
    ),

    MazeLevel(
      id: 'c2-l2',
      chapter: 2,
      level: 2,
      title: 'The Corridor',
      concept: 'Loop Efficiency',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.repeat3,
        SpellCommand.castSpell,
      ],
      maxBlocks: 8,
      hint: 'A long straight corridor is perfect for repeat3!',
      stars2: 5,
      stars3: 4,
    ),

    MazeLevel(
      id: 'c2-l3',
      chapter: 2,
      level: 3,
      title: 'The Garden',
      concept: 'Nested Loops',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.repeat3,
        SpellCommand.castSpell,
      ],
      maxBlocks: 12,
      hint: 'Try nesting repeat2 inside repeat2 for a grid pattern!',
      stars2: 8,
      stars3: 6,
    ),

    MazeLevel(
      id: 'c2-l4',
      chapter: 2,
      level: 4,
      title: 'Wall Runner',
      concept: 'Conditional Loops',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeatUntilWall,
        SpellCommand.castSpell,
      ],
      maxBlocks: 6,
      hint: 'Use repeatUntilWall to keep moving until you hit a wall!',
      stars2: 4,
      stars3: 3,
    ),

    MazeLevel(
      id: 'c2-l5',
      chapter: 2,
      level: 5,
      title: 'The Maze',
      concept: 'Loop Combinations',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1, 1, 2, 1], // Goal at (7, 6)
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.repeat3,
        SpellCommand.castSpell,
      ],
      maxBlocks: 15,
      hint: 'Combine different loop types to navigate efficiently!',
      stars2: 12,
      stars3: 10,
    ),
  ];

  // Chapter 3: Conditionals (Levels 11-15)
  static const List<MazeLevel> chapter3Levels = [
    MazeLevel(
      id: 'c3-l1',
      chapter: 3,
      level: 1,
      title: 'Dead End',
      concept: 'Conditional Logic',
      grid: [
        [1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 1, 0, 0, 1],
        [1, 0, 0, 1, 0, 2, 1], // Goal at (5, 2)
        [1, 0, 0, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.ifWallThenTurn,
        SpellCommand.castSpell,
      ],
      maxBlocks: 10,
      hint: 'Use ifWallThenTurn to handle the dead end automatically!',
      stars2: 7,
      stars3: 6,
    ),

    MazeLevel(
      id: 'c3-l2',
      chapter: 3,
      level: 2,
      title: 'The Fork',
      concept: 'Path Planning',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.ifWallThenTurn,
        SpellCommand.castSpell,
      ],
      maxBlocks: 12,
      hint: 'The conditional will help you choose the right path at the fork!',
      stars2: 9,
      stars3: 8,
    ),

    MazeLevel(
      id: 'c3-l3',
      chapter: 3,
      level: 3,
      title: 'Blind Corner',
      concept: 'Conditional Chains',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 2, 1], // Goal at (7, 6)
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.ifWallThenTurn,
        SpellCommand.castSpell,
      ],
      maxBlocks: 15,
      hint: 'Chain multiple conditionals to navigate blindly through corners!',
      stars2: 12,
      stars3: 10,
    ),

    MazeLevel(
      id: 'c3-l4',
      chapter: 3,
      level: 4,
      title: 'The Puzzle',
      concept: 'Control Flow Mix',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.ifWallThenTurn,
        SpellCommand.castSpell,
      ],
      maxBlocks: 12,
      hint: 'Mix loops and conditionals for the perfect solution!',
      stars2: 9,
      stars3: 7,
    ),

    MazeLevel(
      id: 'c3-l5',
      chapter: 3,
      level: 5,
      title: 'Master Labyrinth',
      concept: 'Advanced Control Flow',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1, 1, 2, 1], // Goal at (7, 6)
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.repeat3,
        SpellCommand.ifWallThenTurn,
        SpellCommand.castSpell,
      ],
      maxBlocks: 18,
      hint: 'This requires mastery of all control flow concepts!',
      stars2: 15,
      stars3: 12,
    ),
  ];

  // Chapter 4: Variables (Levels 16-20)
  static const List<MazeLevel> chapter4Levels = [
    MazeLevel(
      id: 'c4-l1',
      chapter: 4,
      level: 1,
      title: 'Mana Well',
      concept: 'Resource Introduction',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 3, 0, 0, 0, 1], // Mana at (3, 1)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.useMana,
        SpellCommand.castSpell,
      ],
      maxBlocks: 12,
      manaLimit: 50,
      hint: 'Collect mana potions (⚡) to increase your mana. Use mana wisely!',
      stars2: 10,
      stars3: 9,
    ),

    MazeLevel(
      id: 'c4-l2',
      chapter: 4,
      level: 2,
      title: 'Budget Caster',
      concept: 'Resource Optimization',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.useMana,
        SpellCommand.castSpell,
      ],
      maxBlocks: 10,
      manaLimit: 30,
      hint: 'You have limited mana! Find the most efficient path.',
      stars2: 8,
      stars3: 7,
    ),

    MazeLevel(
      id: 'c4-l3',
      chapter: 4,
      level: 3,
      title: 'Mana Trap',
      concept: 'Resource Management',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 4, 0, 0, 1], // Trap at (4, 1)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.useMana,
        SpellCommand.castSpell,
      ],
      maxBlocks: 10,
      manaLimit: 60,
      hint: 'Traps (⚠) consume extra mana! Avoid them if possible.',
      stars2: 8,
      stars3: 7,
    ),

    MazeLevel(
      id: 'c4-l4',
      chapter: 4,
      level: 4,
      title: 'The Gauntlet',
      concept: 'Strategic Planning',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 3, 4, 3, 0, 0, 1], // Mana, trap, mana
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 4, 0, 0, 0, 1], // Trap
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.useMana,
        SpellCommand.castSpell,
      ],
      maxBlocks: 12,
      manaLimit: 50,
      hint: 'Plan your route carefully. Collect mana, avoid traps!',
      stars2: 10,
      stars3: 9,
    ),

    MazeLevel(
      id: 'c4-l5',
      chapter: 4,
      level: 5,
      title: "Archmage's Test",
      concept: 'Mastery',
      grid: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 4, 0, 0, 0, 1], // Trap
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 2, 1, 1, 1, 0, 1], // Goal at (3, 3)
        [1, 0, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 4, 0, 0, 3, 1], // Trap, mana
        [1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
      startPosition: MazePosition(1, 1),
      startDirection: WizardDirection.east,
      availableBlocks: [
        SpellCommand.moveForward,
        SpellCommand.turnLeft,
        SpellCommand.turnRight,
        SpellCommand.repeat2,
        SpellCommand.ifWallThenTurn,
        SpellCommand.useMana,
        SpellCommand.castSpell,
      ],
      maxBlocks: 15,
      manaLimit: 40,
      hint: 'The ultimate test! Use all your skills efficiently.',
      stars2: 12,
      stars3: 10,
    ),
  ];
}
