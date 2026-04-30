import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../../../shared/models/app_models.dart';

// Spell node hierarchy for tree structure
abstract class SpellNode {
  const SpellNode();

  Future<ExecutionContext> execute(ExecutionContext context);
}

class CommandNode extends SpellNode {
  final SpellCommand command;

  const CommandNode({required this.command});

  @override
  Future<MazeExecutionContext> execute(ExecutionContext context) async {
    final mazeContext =
        context is MazeExecutionContext ? context as MazeExecutionContext : MazeExecutionContext(
      position: context.position,
      direction: context.direction,
      mana: context.mana,
      starsCollected: context.starsCollected,
      isComplete: context.isComplete,
      isDead: context.isDead,
      visitedPositions: context.visitedPositions,
      grid: [], // Will be provided by parent
    );

    return _executeCommand(command, mazeContext);
  }

  MazeExecutionContext _executeCommand(
      SpellCommand command, MazeExecutionContext context) {
    switch (command) {
      case SpellCommand.moveForward:
        return _moveForward(context);
      case SpellCommand.turnLeft:
        return _turnLeft(context);
      case SpellCommand.turnRight:
        return _turnRight(context);
      case SpellCommand.castSpell:
        return _castSpell(context);
      case SpellCommand.useMana:
        return _useMana(context);
      default:
        return context; // Control flow commands handled by parent nodes
    }
  }

  MazeExecutionContext _moveForward(MazeExecutionContext context) {
    final newDir = context.direction;
    final newX = context.position.x + newDir.dx;
    final newY = context.position.y + newDir.dy;
    final gridSize = context.grid.length;

    // Check bounds
    if (newX < 0 || newX >= gridSize || newY < 0 || newY >= gridSize) {
      return context.copyWith(isDead: true);
    }

    // Check wall
    if (context.grid[newY][newX] == 1) {
      return context.copyWith(isDead: true);
    }

    final newPos = MazePosition(newX, newY);
    final updatedVisited = [...context.visitedPositions, newPos];

    return context.copyWith(
      position: newPos,
      visitedPositions: updatedVisited,
    );
  }

  MazeExecutionContext _turnLeft(MazeExecutionContext context) {
    return context.copyWith(direction: context.direction.turnLeft());
  }

  MazeExecutionContext _turnRight(MazeExecutionContext context) {
    return context.copyWith(direction: context.direction.turnRight());
  }

  MazeExecutionContext _castSpell(MazeExecutionContext context) {
    // Check if on goal (will be validated by SequenceNode)
    return context.copyWith(isComplete: true);
  }

  MazeExecutionContext _useMana(MazeExecutionContext context) {
    return context.copyWith(mana: (context.mana - 10).clamp(0, 100));
  }
}

class RepeatNode extends SpellNode {
  final int count;
  final List<SpellNode> body;

  const RepeatNode({required this.count, required this.body});

  @override
  Future<ExecutionContext> execute(ExecutionContext context) async {
    ExecutionContext currentContext = context;

    for (int i = 0; i < count; i++) {
      for (final node in body) {
        currentContext = await node.execute(currentContext);

        // Check if completed or died during execution
        if (currentContext.isComplete || currentContext.isDead) {
          return currentContext;
        }
      }
    }

    return currentContext;
  }
}

class RepeatUntilWallNode extends SpellNode {
  final List<SpellNode> body;

  const RepeatUntilWallNode({required this.body});

  @override
  Future<ExecutionContext> execute(ExecutionContext context) async {
    ExecutionContext currentContext = context;
    final grid =
        context.grid; // We'll need to pass grid to context for this check

    // Execute until wall is detected ahead
    while (true) {
      // Check if wall ahead
      final aheadX = currentContext.position.x + currentContext.direction.dx;
      final aheadY = currentContext.position.y + currentContext.direction.dy;

      if (aheadX < 0 ||
          aheadX >= 10 /* gridSize */ ||
          aheadY < 0 ||
          aheadY >= 10 /* gridSize */ ||
          grid[aheadY][aheadX] == 1 /* wall */) {
        break;
      }

      // Execute body
      for (final node in body) {
        currentContext = await node.execute(currentContext);

        if (currentContext.isComplete || currentContext.isDead) {
          return currentContext;
        }
      }
    }

    return currentContext;
  }
}

class ConditionalNode extends SpellNode {
  final SpellCommand condition;
  final List<SpellNode> thenBranch;

  const ConditionalNode({
    required this.condition,
    required this.thenBranch,
  });

  @override
  Future<ExecutionContext> execute(ExecutionContext context) async {
    // Check condition
    if (_checkCondition(condition, context)) {
      ExecutionContext currentContext = context;
      for (final node in thenBranch) {
        currentContext = await node.execute(currentContext);

        if (currentContext.isComplete || currentContext.isDead) {
          return currentContext;
        }
      }
      return currentContext;
    }

    return context;
  }

  bool _checkCondition(SpellCommand condition, ExecutionContext context) {
    if (condition == SpellCommand.ifWallThenTurn) {
      final grid =
          context.grid; // We'll need to pass grid to context for this check
      final aheadX = context.position.x + context.direction.dx;
      final aheadY = context.position.y + context.direction.dy;

      // Check if wall ahead
      if (aheadX < 0 ||
          aheadX >= 10 /* gridSize */ ||
          aheadY < 0 ||
          aheadY >= 10 /* gridSize */) {
        return true;
      }

      return grid[aheadY][aheadX] == 1 /* wall */;
    }

    return false;
  }
}

// Spell executor
class SpellExecutor {
  final List<List<int>> grid;
  final int gridSize;
  final Function(MazeExecutionContext) onStep;
  final VoidCallback onComplete;
  final Function(String) onError;

  SpellExecutor({
    required this.grid,
    required this.gridSize,
    required this.onStep,
    required this.onComplete,
    required this.onError,
  });

  // Build tree from flat block list (simplified for Chapter 1)
  SpellNode buildSpellTree(List<SpellCommand> blocks) {
    // For Chapter 1 (flat list), just convert each block to CommandNode
    // Later chapters will need more complex parsing for nesting
    return _buildFlatList(blocks);
  }

  SpellNode _buildFlatList(List<SpellCommand> blocks) {
    // Create a sequence node that executes all blocks in order
    return SequenceNode(
      blocks: blocks.map((cmd) => CommandNode(command: cmd)).toList(),
      onStep: onStep,
      grid: grid,
      gridSize: gridSize,
    );
  }

  Future<void> executeSpell(
    List<SpellCommand> blocks,
    MazePosition startPosition,
    WizardDirection startDirection, {
    int? startingMana,
  }) async {
    try {
      final tree = buildSpellTree(blocks);
      final initialContext = MazeExecutionContext(
        position: startPosition,
        direction: startDirection,
        mana: startingMana ?? 100,
        grid: grid,
      );

      final context = await tree.execute(initialContext);

      if (context.isComplete) {
        onComplete();
      } else if (context.isDead) {
        onError('You hit a wall or went out of bounds!');
      } else {
        onError('Spell completed but goal not reached!');
      }
    } catch (e) {
      onError('Error executing spell: $e');
    }
  }

  // Check if position is valid (within bounds and not a wall)
  bool isValidPosition(MazePosition pos) {
    if (pos.x < 0 || pos.x >= gridSize || pos.y < 0 || pos.y >= gridSize) {
      return false;
    }
    return grid[pos.y][pos.x] != 1; // 1 = wall
  }

  // Get cell type at position
  int getCellType(MazePosition pos) {
    if (pos.x < 0 || pos.x >= gridSize || pos.y < 0 || pos.y >= gridSize) {
      return 1; // Treat out of bounds as wall
    }
    return grid[pos.y][pos.x];
  }
}

// Sequence node for flat list execution
class SequenceNode extends SpellNode {
  final List<SpellNode> blocks;
  final Function(MazeExecutionContext)? onStep;
  final List<List<int>> grid;
  final int gridSize;

  const SequenceNode({
    required this.blocks,
    this.onStep,
    required this.grid,
    required this.gridSize,
  });

  @override
  Future<MazeExecutionContext> execute(ExecutionContext context) async {
    MazeExecutionContext currentContext =
        context is MazeExecutionContext ? context as MazeExecutionContext : MazeExecutionContext(
      position: context.position,
      direction: context.direction,
      mana: context.mana,
      starsCollected: context.starsCollected,
      isComplete: context.isComplete,
      isDead: context.isDead,
      visitedPositions: context.visitedPositions,
      grid: grid,
    );

    for (final node in blocks) {
      // Add delay between steps for visualization
      await Future.delayed(const Duration(milliseconds: 400));

      currentContext = await node.execute(currentContext) as MazeExecutionContext;

      // Notify UI of step
      onStep?.call(currentContext);

      // Check if completed or died
      if (currentContext.isComplete || currentContext.isDead) {
        return currentContext;
      }

      // Check for special cells
      final cellType = grid[currentContext.position.y][currentContext.position.x];
      if (cellType == 2) {
        // Goal
        currentContext = currentContext.copyWith(isComplete: true);
        return currentContext;
      } else if (cellType == 3) {
        // Mana potion
        currentContext = currentContext.copyWith(
          mana: (currentContext.mana + 20).clamp(0, 100),
        );
      } else if (cellType == 4) {
        // Trap
        currentContext = currentContext.copyWith(
          mana: (currentContext.mana - 30).clamp(0, 100),
          isDead: currentContext.mana <= 0,
        );
      }
    }

    return currentContext;
  }
}

// Extended ExecutionContext with grid reference
class MazeExecutionContext extends ExecutionContext {
  const MazeExecutionContext({
    required MazePosition position,
    required WizardDirection direction,
    int mana = 100,
    int starsCollected = 0,
    bool isComplete = false,
    bool isDead = false,
    List<MazePosition> visitedPositions = const [],
    required List<List<int>> grid,
  }) : super(
          position: position,
          direction: direction,
          mana: mana,
          starsCollected: starsCollected,
          isComplete: isComplete,
          isDead: isDead,
          visitedPositions: visitedPositions,
          grid: grid,
        );

  @override
  MazeExecutionContext copyWith({
    MazePosition? position,
    WizardDirection? direction,
    int? mana,
    int? starsCollected,
    bool? isComplete,
    bool? isDead,
    List<MazePosition>? visitedPositions,
    List<List<int>>? grid,
  }) {
    return MazeExecutionContext(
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
}
