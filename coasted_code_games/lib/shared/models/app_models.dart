// ─── Math Challenge ───────────────────────────────────────────────────────────

enum AgeBand { age6to9, age10to13, age14to17 }

enum MathDifficulty { easy, medium, hard }

class MathQuestion {
  final String text;
  final int answer;
  final List<int> options;
  final MathDifficulty difficulty;

  const MathQuestion({
    required this.text,
    required this.answer,
    required this.options,
    required this.difficulty,
  });
}

class AnswerRecord {
  final bool correct;
  final int timeMs;

  const AnswerRecord({required this.correct, required this.timeMs});
}

class BadgeInfo {
  final String label;
  final String emoji;

  const BadgeInfo({required this.label, required this.emoji});
}

// ─── CodeLingo ────────────────────────────────────────────────────────────────

enum CodingDifficulty { beginner, intermediate, advanced }

class CodeLingoLevel {
  final int id;
  final String title;
  final String concept;
  final CodingDifficulty difficulty;
  final String description;
  final String task;
  final String hint;
  final String starterCode;
  final String solution;
  final String expectedOutput;
  final String badge;
  final bool Function(String code) validate;

  const CodeLingoLevel({
    required this.id,
    required this.title,
    required this.concept,
    required this.difficulty,
    required this.description,
    required this.task,
    required this.hint,
    required this.starterCode,
    required this.solution,
    required this.expectedOutput,
    required this.badge,
    required this.validate,
  });
}

class CodeLingoProgress {
  final List<int> completed;
  final int streak;
  final String lastDate;

  const CodeLingoProgress({
    this.completed = const [],
    this.streak = 0,
    this.lastDate = '',
  });

  CodeLingoProgress copyWith({
    List<int>? completed,
    int? streak,
    String? lastDate,
  }) {
    return CodeLingoProgress(
      completed: completed ?? this.completed,
      streak: streak ?? this.streak,
      lastDate: lastDate ?? this.lastDate,
    );
  }

  Map<String, dynamic> toJson() => {
        'completed': completed,
        'streak': streak,
        'lastDate': lastDate,
      };

  factory CodeLingoProgress.fromJson(Map<String, dynamic> json) {
    return CodeLingoProgress(
      completed: List<int>.from(json['completed'] ?? []),
      streak: json['streak'] ?? 0,
      lastDate: json['lastDate'] ?? '',
    );
  }
}

// ─── Code Quest ───────────────────────────────────────────────────────────────

enum BlockCommand { up, down, left, right, jump, collect, repeat2, repeat3 }

extension BlockCommandLabel on BlockCommand {
  String get label {
    switch (this) {
      case BlockCommand.up:
        return '↑ Up';
      case BlockCommand.down:
        return '↓ Down';
      case BlockCommand.left:
        return '← Left';
      case BlockCommand.right:
        return '→ Right';
      case BlockCommand.jump:
        return '⤴ Jump';
      case BlockCommand.collect:
        return '★ Collect';
      case BlockCommand.repeat2:
        return '↻ ×2';
      case BlockCommand.repeat3:
        return '↻ ×3';
    }
  }
}

class CQPosition {
  final int x;
  final int y;

  const CQPosition(this.x, this.y);

  CQPosition copyWith({int? x, int? y}) =>
      CQPosition(x ?? this.x, y ?? this.y);

  @override
  bool operator ==(Object other) =>
      other is CQPosition && other.x == x && other.y == y;

  @override
  int get hashCode => Object.hash(x, y);

  @override
  String toString() => '($x, $y)';
}

class CQLevel {
  final String id;
  final int world;
  final int level;
  final String title;
  final String hint;
  final List<List<int>> grid; // 0=empty, 1=obstacle, 2=goal, 3=star
  final int gridSize;
  final CQPosition startPos;
  final int starsRequired;
  final List<BlockCommand> availableBlocks;
  final int maxBlocks;
  final int minBlocks;

  const CQLevel({
    required this.id,
    required this.world,
    required this.level,
    required this.title,
    required this.hint,
    required this.grid,
    required this.gridSize,
    required this.startPos,
    required this.starsRequired,
    required this.availableBlocks,
    required this.maxBlocks,
    required this.minBlocks,
  });
}

// ─── Maze Mage ─────────────────────────────────────────────────────────────────

enum SpellCommand {
  // Chapter 1: Sequence
  moveForward,
  turnLeft,
  turnRight,
  castSpell,

  // Chapter 2: Loops
  repeat2,
  repeat3,
  repeatUntilWall,

  // Chapter 3: Conditionals
  ifWallThenTurn,

  // Chapter 4: Variables
  useMana,
}

extension SpellCommandLabel on SpellCommand {
  String get label {
    switch (this) {
      case SpellCommand.moveForward:
        return '↑ Forward';
      case SpellCommand.turnLeft:
        return '↰ Left';
      case SpellCommand.turnRight:
        return '↱ Right';
      case SpellCommand.castSpell:
        return '✦ Cast';
      case SpellCommand.repeat2:
        return '↻ ×2';
      case SpellCommand.repeat3:
        return '↻ ×3';
      case SpellCommand.repeatUntilWall:
        return '↻ Until Wall';
      case SpellCommand.ifWallThenTurn:
        return 'If Wall → Turn';
      case SpellCommand.useMana:
        return '⚡ Use Mana';
    }
  }

  String get emoji {
    switch (this) {
      case SpellCommand.moveForward:
        return '↑';
      case SpellCommand.turnLeft:
        return '↰';
      case SpellCommand.turnRight:
        return '↱';
      case SpellCommand.castSpell:
        return '✦';
      case SpellCommand.repeat2:
        return '↻²';
      case SpellCommand.repeat3:
        return '↻³';
      case SpellCommand.repeatUntilWall:
        return '↻∞';
      case SpellCommand.ifWallThenTurn:
        return '?';
      case SpellCommand.useMana:
        return '⚡';
    }
  }

  int get chapter {
    switch (this) {
      case SpellCommand.moveForward:
      case SpellCommand.turnLeft:
      case SpellCommand.turnRight:
      case SpellCommand.castSpell:
        return 1;
      case SpellCommand.repeat2:
      case SpellCommand.repeat3:
      case SpellCommand.repeatUntilWall:
        return 2;
      case SpellCommand.ifWallThenTurn:
        return 3;
      case SpellCommand.useMana:
        return 4;
    }
  }
}

enum WizardDirection { north, south, east, west }

extension WizardDirectionExtension on WizardDirection {
  int get dx {
    switch (this) {
      case WizardDirection.north:
        return 0;
      case WizardDirection.south:
        return 0;
      case WizardDirection.east:
        return 1;
      case WizardDirection.west:
        return -1;
    }
  }

  int get dy {
    switch (this) {
      case WizardDirection.north:
        return -1;
      case WizardDirection.south:
        return 1;
      case WizardDirection.east:
        return 0;
      case WizardDirection.west:
        return 0;
    }
  }

  WizardDirection turnLeft() {
    switch (this) {
      case WizardDirection.north:
        return WizardDirection.west;
      case WizardDirection.west:
        return WizardDirection.south;
      case WizardDirection.south:
        return WizardDirection.east;
      case WizardDirection.east:
        return WizardDirection.north;
    }
  }

  WizardDirection turnRight() {
    switch (this) {
      case WizardDirection.north:
        return WizardDirection.east;
      case WizardDirection.east:
        return WizardDirection.south;
      case WizardDirection.south:
        return WizardDirection.west;
      case WizardDirection.west:
        return WizardDirection.north;
    }
  }

  String get emoji {
    switch (this) {
      case WizardDirection.north:
        return '⬆';
      case WizardDirection.south:
        return '⬇';
      case WizardDirection.east:
        return '➡';
      case WizardDirection.west:
        return '⬅';
    }
  }
}

class MazePosition {
  final int x;
  final int y;

  const MazePosition(this.x, this.y);

  MazePosition move(int dx, int dy) => MazePosition(x + dx, y + dy);

  MazePosition copyWith({int? x, int? y}) =>
      MazePosition(x ?? this.x, y ?? this.y);

  @override
  bool operator ==(Object other) =>
      other is MazePosition && other.x == x && other.y == y;

  @override
  int get hashCode => Object.hash(x, y);

  @override
  String toString() => '($x, $y)';
}

class MazeLevel {
  final String id;
  final int chapter;
  final int level;
  final String title;
  final String concept;
  final List<List<int>> grid; // 0=path, 1=wall, 2=goal, 3=mana, 4=trap
  final MazePosition startPosition;
  final WizardDirection startDirection;
  final List<SpellCommand> availableBlocks;
  final int maxBlocks;
  final int? manaLimit; // Chapter 4 only
  final String hint;
  final int stars2; // blocks needed for 2 stars
  final int stars3; // blocks needed for 3 stars

  const MazeLevel({
    required this.id,
    required this.chapter,
    required this.level,
    required this.title,
    required this.concept,
    required this.grid,
    required this.startPosition,
    required this.startDirection,
    required this.availableBlocks,
    required this.maxBlocks,
    this.manaLimit,
    required this.hint,
    required this.stars2,
    required this.stars3,
  });

  int get gridSize => grid.length;
}

class MazeMageProgress {
  final Map<String, int> completedLevels; // levelId -> stars (0-3)
  final List<int> unlockedChapters;
  final int totalStars;
  final List<String> badges;
  final Map<String, int> hintsRemaining; // levelId -> hints left

  const MazeMageProgress({
    this.completedLevels = const {},
    this.unlockedChapters = const [1],
    this.totalStars = 0,
    this.badges = const [],
    this.hintsRemaining = const {},
  });

  MazeMageProgress copyWith({
    Map<String, int>? completedLevels,
    List<int>? unlockedChapters,
    int? totalStars,
    List<String>? badges,
    Map<String, int>? hintsRemaining,
  }) {
    return MazeMageProgress(
      completedLevels: completedLevels ?? this.completedLevels,
      unlockedChapters: unlockedChapters ?? this.unlockedChapters,
      totalStars: totalStars ?? this.totalStars,
      badges: badges ?? this.badges,
      hintsRemaining: hintsRemaining ?? this.hintsRemaining,
    );
  }

  Map<String, dynamic> toJson() => {
        'completedLevels': completedLevels,
        'unlockedChapters': unlockedChapters,
        'totalStars': totalStars,
        'badges': badges,
        'hintsRemaining': hintsRemaining,
      };

  factory MazeMageProgress.fromJson(Map<String, dynamic> json) {
    return MazeMageProgress(
      completedLevels: Map<String, int>.from(json['completedLevels'] ?? {}),
      unlockedChapters: List<int>.from(json['unlockedChapters'] ?? [1]),
      totalStars: json['totalStars'] ?? 0,
      badges: List<String>.from(json['badges'] ?? []),
      hintsRemaining: Map<String, int>.from(json['hintsRemaining'] ?? {}),
    );
  }

  int getStarsForLevel(String levelId) => completedLevels[levelId] ?? 0;
  bool isChapterUnlocked(int chapter) => unlockedChapters.contains(chapter);
  int getHintsForLevel(String levelId) => hintsRemaining[levelId] ?? 3;
}

class ExecutionContext {
  final MazePosition position;
  final WizardDirection direction;
  final int mana;
  final int starsCollected;
  final bool isComplete;
  final bool isDead;
  final List<MazePosition> visitedPositions;
  final List<List<int>> grid; // Grid reference for collision detection

  const ExecutionContext({
    required this.position,
    required this.direction,
    this.mana = 100,
    this.starsCollected = 0,
    this.isComplete = false,
    this.isDead = false,
    this.visitedPositions = const [],
    required this.grid,
  });

  ExecutionContext copyWith({
    MazePosition? position,
    WizardDirection? direction,
    int? mana,
    int? starsCollected,
    bool? isComplete,
    bool? isDead,
    List<MazePosition>? visitedPositions,
    List<List<int>>? grid,
  }) {
    return ExecutionContext(
      position: position ?? this.position,
      direction: direction ?? this.direction,
      mana: mana ?? this.mana,
      starsCollected: starsCollected ?? this.starsCollected,
      isComplete: isComplete ?? this.isComplete,
      isDead: isDead ?? this.isDead,
      visitedPositions: visitedPositions ?? this.visitedPositions,
      grid: grid ?? this.grid,
    );
  }

  bool hasVisited(MazePosition pos) => visitedPositions.contains(pos);
}

// ─── Code Relay ───────────────────────────────────────────────────────────────

class RelayPuzzle {
  final int id;
  final String title;
  final String concept;
  final List<String> steps;

  const RelayPuzzle({
    required this.id,
    required this.title,
    required this.concept,
    required this.steps,
  });
}

// ─── Coasted Quiz (game_sessions table) ──────────────────────────────────────

class GameSession {
  final String id;
  final String quizId;
  final String hostId;
  final String pin;
  final String status; // waiting, active, finished
  final int currentQuestionIndex;
  final Map<String, dynamic>? settings;

  const GameSession({
    required this.id,
    required this.quizId,
    required this.hostId,
    required this.pin,
    required this.status,
    required this.currentQuestionIndex,
    this.settings,
  });

  factory GameSession.fromJson(Map<String, dynamic> json) {
    return GameSession(
      id: json['id'] as String,
      quizId: json['quiz_id'] as String,
      hostId: json['host_id'] as String,
      pin: json['pin'] as String,
      status: json['status'] as String,
      currentQuestionIndex: json['current_question_index'] as int? ?? -1,
      settings: json['settings'] as Map<String, dynamic>?,
    );
  }
}

class SessionPlayer {
  final String id;
  final String sessionId;
  final String nickname;
  final String? avatarUrl;
  final int score;
  final int streak;

  const SessionPlayer({
    required this.id,
    required this.sessionId,
    required this.nickname,
    this.avatarUrl,
    this.score = 0,
    this.streak = 0,
  });

  factory SessionPlayer.fromJson(Map<String, dynamic> json) {
    return SessionPlayer(
      id: json['id'] as String,
      sessionId: json['session_id'] as String,
      nickname: json['nickname'] as String,
      avatarUrl: json['avatar_url'] as String?,
      score: json['score'] as int? ?? 0,
      streak: json['streak'] as int? ?? 0,
    );
  }
}

class QuizQuestion {
  final String id;
  final String quizId;
  final String questionText;
  final List<Map<String, dynamic>> options;
  final List<int> correctAnswer;
  final int timeLimit;
  final int points;
  final int order;

  const QuizQuestion({
    required this.id,
    required this.quizId,
    required this.questionText,
    required this.options,
    required this.correctAnswer,
    this.timeLimit = 30,
    this.points = 1000,
    required this.order,
  });

  factory QuizQuestion.fromJson(Map<String, dynamic> json) {
    final opts = (json['options'] as List?)
            ?.map((e) => Map<String, dynamic>.from(e as Map))
            .toList() ??
        [];
    final correct = (json['correct_answer'] as List?)
            ?.map((e) => e as int)
            .toList() ??
        [];
    return QuizQuestion(
      id: json['id'] as String,
      quizId: json['quiz_id'] as String,
      questionText: json['question_text'] as String,
      options: opts,
      correctAnswer: correct,
      timeLimit: json['time_limit'] as int? ?? 30,
      points: json['points'] as int? ?? 1000,
      order: json['order'] as int? ?? 0,
    );
  }
}

// ─── Tug of Code ─────────────────────────────────────────────────────────────

class TowGame {
  final String id;
  final String roomCode;
  final String createdBy;
  final String? instructorName;
  final String status; // lobby, active, paused, finished
  final Map<String, dynamic> config;

  const TowGame({
    required this.id,
    required this.roomCode,
    required this.createdBy,
    this.instructorName,
    required this.status,
    required this.config,
  });

  factory TowGame.fromJson(Map<String, dynamic> json) {
    return TowGame(
      id: json['id'] as String,
      roomCode: json['room_code'] as String,
      createdBy: json['created_by'] as String,
      instructorName: json['instructor_name'] as String?,
      status: json['status'] as String,
      config: Map<String, dynamic>.from(json['config'] as Map? ?? {}),
    );
  }
}

class TowTeam {
  final String id;
  final String gameId;
  final String name;
  final String color;
  final String avatar;
  final int score;
  final String side; // left, right

  const TowTeam({
    required this.id,
    required this.gameId,
    required this.name,
    required this.color,
    required this.avatar,
    this.score = 0,
    required this.side,
  });

  TowTeam copyWith({int? score}) => TowTeam(
        id: id,
        gameId: gameId,
        name: name,
        color: color,
        avatar: avatar,
        score: score ?? this.score,
        side: side,
      );

  factory TowTeam.fromJson(Map<String, dynamic> json) {
    return TowTeam(
      id: json['id'] as String,
      gameId: json['game_id'] as String,
      name: json['name'] as String,
      color: json['color'] as String? ?? 'blue',
      avatar: json['avatar'] as String? ?? 'robot',
      score: json['score'] as int? ?? 0,
      side: json['side'] as String? ?? 'left',
    );
  }
}

class TowPlayer {
  final String id;
  final String gameId;
  final String? teamId;
  final String? userId;
  final String displayName;
  final bool isInstructor;

  const TowPlayer({
    required this.id,
    required this.gameId,
    this.teamId,
    this.userId,
    required this.displayName,
    this.isInstructor = false,
  });

  factory TowPlayer.fromJson(Map<String, dynamic> json) {
    return TowPlayer(
      id: json['id'] as String,
      gameId: json['game_id'] as String,
      teamId: json['team_id'] as String?,
      userId: json['user_id'] as String?,
      displayName: json['display_name'] as String,
      isInstructor: json['is_instructor'] as bool? ?? false,
    );
  }
}

class TowQuestion {
  final String id;
  final String subject; // math, ai, coding
  final String? domain;
  final String difficulty; // easy, medium, hard
  final String? ageRange;
  final String questionText;
  final List<Map<String, dynamic>> options;
  final int correctIndex;
  final String? explanation;
  final String? hint;

  const TowQuestion({
    required this.id,
    required this.subject,
    this.domain,
    required this.difficulty,
    this.ageRange,
    required this.questionText,
    required this.options,
    required this.correctIndex,
    this.explanation,
    this.hint,
  });

  factory TowQuestion.fromJson(Map<String, dynamic> json) {
    final opts = (json['options'] as List?)
            ?.map((e) => Map<String, dynamic>.from(e as Map))
            .toList() ??
        [];
    return TowQuestion(
      id: json['id'] as String,
      subject: json['subject'] as String,
      domain: json['domain'] as String?,
      difficulty: json['difficulty'] as String,
      ageRange: json['age_range'] as String?,
      questionText: json['question_text'] as String,
      options: opts,
      correctIndex: json['correct_index'] as int,
      explanation: json['explanation'] as String?,
      hint: json['hint'] as String?,
    );
  }
}
