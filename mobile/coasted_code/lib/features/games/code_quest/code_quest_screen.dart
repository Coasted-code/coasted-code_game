import 'dart:async';
import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/utils/code_quest_levels.dart';
import '../../../shared/widgets/app_widgets.dart';

const _progressKey = 'cq-completed-levels';

// Grid cell values
const _empty = 0;
const _obstacle = 1;
const _goal = 2;
const _star = 3;

class CodeQuestScreen extends StatefulWidget {
  const CodeQuestScreen({super.key});

  @override
  State<CodeQuestScreen> createState() => _CodeQuestScreenState();
}

class _CodeQuestScreenState extends State<CodeQuestScreen> {
  Map<String, int> _completedLevels = {}; // levelId → stars
  int _selectedLevelIdx = -1; // -1 = world map

  @override
  void initState() {
    super.initState();
    _loadProgress();
  }

  Future<void> _loadProgress() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_progressKey);
    if (raw != null) {
      setState(() {
        final decoded = jsonDecode(raw) as Map<String, dynamic>;
        _completedLevels = decoded.map((k, v) => MapEntry(k, v as int));
      });
    }
  }

  Future<void> _saveCompletion(String levelId, int stars) async {
    _completedLevels[levelId] = stars;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_progressKey, jsonEncode(_completedLevels));
  }

  bool _isLevelUnlocked(int idx) {
    if (idx == 0) return true;
    final prev = kWorld1Levels[idx - 1];
    return _completedLevels.containsKey(prev.id);
  }

  void _onLevelComplete(String levelId, int stars) {
    _saveCompletion(levelId, stars);
    setState(() => _selectedLevelIdx = -1);
    showSuccess(context, '⭐ Level complete! $stars star${stars != 1 ? "s" : ""} earned.');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: _selectedLevelIdx == -1
              ? _WorldMap(
                  levels: kWorld1Levels,
                  completedLevels: _completedLevels,
                  isUnlocked: _isLevelUnlocked,
                  onSelectLevel: (idx) =>
                      setState(() => _selectedLevelIdx = idx),
                  onBack: () => context.pop(),
                )
              : _LevelPlay(
                  level: kWorld1Levels[_selectedLevelIdx],
                  onComplete: _onLevelComplete,
                  onBack: () => setState(() => _selectedLevelIdx = -1),
                ),
        ),
      ),
    );
  }
}

// ── World Map ─────────────────────────────────────────────────────────────────

class _WorldMap extends StatelessWidget {
  final List<CQLevel> levels;
  final Map<String, int> completedLevels;
  final bool Function(int idx) isUnlocked;
  final void Function(int idx) onSelectLevel;
  final VoidCallback onBack;

  const _WorldMap({
    required this.levels,
    required this.completedLevels,
    required this.isUnlocked,
    required this.onSelectLevel,
    required this.onBack,
  });

  @override
  Widget build(BuildContext context) {
    final done = completedLevels.length;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(20),
          child: Row(
            children: [
              GestureDetector(
                  onTap: onBack,
                  child: const Icon(Icons.arrow_back_ios,
                      color: AppTheme.textSecondary)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Code Quest 🤖',
                        style: Theme.of(context).textTheme.titleLarge),
                    Text('$done/${levels.length} levels completed',
                        style: const TextStyle(
                            color: AppTheme.textSecondary, fontSize: 12)),
                  ],
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: GridView.builder(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              childAspectRatio: 1.3,
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
            ),
            itemCount: levels.length,
            itemBuilder: (_, i) {
              final lvl = levels[i];
              final unlocked = isUnlocked(i);
              final stars = completedLevels[lvl.id] ?? 0;
              return GestureDetector(
                onTap: unlocked ? () => onSelectLevel(i) : null,
                child: Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.7),
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: stars > 0
                          ? AppTheme.accentYellow.withOpacity(0.5)
                          : Colors.white.withOpacity(0.08),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'W${lvl.world}-${lvl.level}',
                            style: const TextStyle(
                                color: AppTheme.textTertiary, fontSize: 11),
                          ),
                          if (!unlocked)
                            const Icon(Icons.lock,
                                color: AppTheme.textTertiary, size: 16),
                        ],
                      ),
                      const Spacer(),
                      Text(
                        lvl.title,
                        style: TextStyle(
                          color: unlocked
                              ? AppTheme.textPrimary
                              : AppTheme.textTertiary,
                          fontWeight: FontWeight.w700,
                          fontSize: 13,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Row(
                        children: List.generate(
                          3,
                          (j) => Icon(
                            j < stars ? Icons.star : Icons.star_border,
                            color: j < stars
                                ? AppTheme.accentYellow
                                : AppTheme.textTertiary,
                            size: 16,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}

// ── Level Play ────────────────────────────────────────────────────────────────

class _LevelPlay extends StatefulWidget {
  final CQLevel level;
  final void Function(String levelId, int stars) onComplete;
  final VoidCallback onBack;

  const _LevelPlay({
    required this.level,
    required this.onComplete,
    required this.onBack,
  });

  @override
  State<_LevelPlay> createState() => _LevelPlayState();
}

class _LevelPlayState extends State<_LevelPlay> {
  late List<List<int>> _grid;
  late CQPosition _playerPos;
  final List<BlockCommand> _sequence = [];
  bool _executing = false;
  int _starsCollected = 0;
  String _gameState = 'idle'; // idle | running | success | fail

  @override
  void initState() {
    super.initState();
    _resetLevel();
  }

  void _resetLevel() {
    _grid = widget.level.grid.map((row) => List<int>.from(row)).toList();
    _playerPos = widget.level.startPos;
    _starsCollected = 0;
    _sequence.clear();
    _gameState = 'idle';
    _executing = false;
  }

  CQPosition _move(CQPosition pos, BlockCommand cmd) {
    switch (cmd) {
      case BlockCommand.up:
        return CQPosition(pos.x, pos.y - 1);
      case BlockCommand.down:
        return CQPosition(pos.x, pos.y + 1);
      case BlockCommand.left:
        return CQPosition(pos.x - 1, pos.y);
      case BlockCommand.right:
        return CQPosition(pos.x + 1, pos.y);
      case BlockCommand.jump:
        // Jump 2 in current direction (simplified: jump right)
        return CQPosition(pos.x + 2, pos.y);
      default:
        return pos;
    }
  }

  bool _inBounds(CQPosition pos) {
    final size = widget.level.gridSize;
    return pos.x >= 0 && pos.x < size && pos.y >= 0 && pos.y < size;
  }

  Future<void> _runSequence() async {
    if (_executing || _sequence.isEmpty) return;
    setState(() {
      _executing = true;
      _gameState = 'running';
    });

    var pos = widget.level.startPos;
    var stars = 0;
    final grid = widget.level.grid.map((r) => List<int>.from(r)).toList();

    for (final cmd in _sequence) {
      if (!mounted) return;
      final next = _move(pos, cmd);

      if (!_inBounds(next)) {
        setState(() {
          _gameState = 'fail';
          _executing = false;
        });
        return;
      }
      if (grid[next.y][next.x] == _obstacle) {
        setState(() {
          _gameState = 'fail';
          _executing = false;
        });
        return;
      }

      // Collect star
      if (grid[next.y][next.x] == _star) {
        grid[next.y][next.x] = _empty;
        stars++;
      }

      pos = next;
      setState(() {
        _playerPos = pos;
        _grid = grid;
        _starsCollected = stars;
      });
      await Future.delayed(const Duration(milliseconds: 380));
    }

    // Check if reached goal
    if (_grid[pos.y][pos.x] == _goal ||
        (widget.level.grid[pos.y][pos.x] == _goal)) {
      final efficiency = (widget.level.minBlocks / _sequence.length).clamp(0.0, 1.0);
      final starRating = stars >= widget.level.starsRequired
          ? (efficiency >= 0.9 ? 3 : efficiency >= 0.6 ? 2 : 1)
          : 1;
      setState(() => _gameState = 'success');
      await Future.delayed(const Duration(milliseconds: 600));
      widget.onComplete(widget.level.id, starRating);
    } else {
      setState(() {
        _gameState = 'fail';
        _executing = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final level = widget.level;
    final cellSize = (MediaQuery.of(context).size.width - 40 - (level.gridSize - 1) * 4) / level.gridSize;

    return Column(
      children: [
        // Header
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
          child: Row(
            children: [
              GestureDetector(
                onTap: widget.onBack,
                child: const Icon(Icons.arrow_back_ios,
                    color: AppTheme.textSecondary),
              ),
              const SizedBox(width: 8),
              Text('W${level.world}-${level.level}: ${level.title}',
                  style: Theme.of(context).textTheme.titleMedium),
              const Spacer(),
              Text('⭐ $_starsCollected/${_countStarsInGrid(level.grid)}',
                  style: const TextStyle(
                      color: AppTheme.accentYellow, fontWeight: FontWeight.w700)),
            ],
          ),
        ),

        // Grid
        Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: List.generate(level.gridSize, (row) {
              return Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: List.generate(level.gridSize, (col) {
                  final cell = _grid[row][col];
                  final isPlayer = _playerPos.x == col && _playerPos.y == row;
                  return Container(
                    width: cellSize,
                    height: cellSize,
                    margin: const EdgeInsets.all(2),
                    decoration: BoxDecoration(
                      color: _cellColor(cell, isPlayer),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: Colors.white.withOpacity(0.08)),
                    ),
                    child: Center(child: Text(_cellEmoji(cell, isPlayer),
                        style: TextStyle(fontSize: cellSize * 0.42))),
                  );
                }),
              );
            }),
          ),
        ),

        // Status message
        if (_gameState == 'fail')
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: AppTheme.accentRed.withOpacity(0.15),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppTheme.accentRed.withOpacity(0.4)),
            ),
            child: const Text('❌ Crashed! Try a different path.',
                textAlign: TextAlign.center,
                style: TextStyle(color: AppTheme.accentRed)),
          ),

        // Hint
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
          child: Text('💡 ${level.hint}',
              style: const TextStyle(
                  color: AppTheme.textSecondary, fontSize: 12, height: 1.5)),
        ),

        const Divider(color: Color(0xFF1E293B), height: 24),

        // Available blocks
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Wrap(
            spacing: 8,
            runSpacing: 8,
            children: level.availableBlocks.map((cmd) {
              return Draggable<BlockCommand>(
                data: cmd,
                feedback: Material(
                  color: Colors.transparent,
                  child: _BlockChip(cmd: cmd, dragging: true),
                ),
                childWhenDragging: Opacity(opacity: 0.4, child: _BlockChip(cmd: cmd)),
                child: GestureDetector(
                  onTap: () {
                    if (_sequence.length < level.maxBlocks) {
                      setState(() => _sequence.add(cmd));
                    }
                  },
                  child: _BlockChip(cmd: cmd),
                ),
              );
            }).toList(),
          ),
        ),

        const SizedBox(height: 12),

        // Sequence
        Container(
          height: 52,
          margin: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: AppTheme.backgroundCard.withOpacity(0.5),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: Colors.white.withOpacity(0.1)),
          ),
          child: DragTarget<BlockCommand>(
            onAcceptWithDetails: (details) {
              if (_sequence.length < level.maxBlocks) {
                setState(() => _sequence.add(details.data));
              }
            },
            builder: (_, __, ___) => _sequence.isEmpty
                ? const Center(
                    child: Text('Drag or tap blocks here',
                        style: TextStyle(
                            color: AppTheme.textTertiary, fontSize: 12)))
                : ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
                    itemCount: _sequence.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 4),
                    itemBuilder: (_, i) => GestureDetector(
                      onTap: () => setState(() => _sequence.removeAt(i)),
                      child: _BlockChip(cmd: _sequence[i], small: true),
                    ),
                  ),
          ),
        ),

        const SizedBox(height: 12),

        // Controls
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
          child: Row(
            children: [
              GestureDetector(
                onTap: () => setState(_resetLevel),
                child: Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: AppTheme.backgroundCard.withOpacity(0.6),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: Colors.white.withOpacity(0.1)),
                  ),
                  child: const Icon(Icons.refresh, color: AppTheme.textSecondary),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: AppButton(
                  label: _executing ? 'Running...' : '▶ Run',
                  loading: _executing,
                  onPressed: _sequence.isEmpty ? null : _runSequence,
                  color: AppTheme.accentGreen,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

int _countStarsInGrid(List<List<int>> grid) {
  int count = 0;
  for (final row in grid) {
    for (final cell in row) {
      if (cell == _star) count++;
    }
  }
  return count;
}

Color _cellColor(int cell, bool isPlayer) {
  if (isPlayer) return AppTheme.primaryColor.withOpacity(0.3);
  switch (cell) {
    case _obstacle:
      return const Color(0xFF374151);
    case _goal:
      return AppTheme.accentGreen.withOpacity(0.2);
    case _star:
      return AppTheme.accentYellow.withOpacity(0.15);
    default:
      return AppTheme.backgroundLight.withOpacity(0.5);
  }
}

String _cellEmoji(int cell, bool isPlayer) {
  if (isPlayer) return '🤖';
  switch (cell) {
    case _obstacle:
      return '🪨';
    case _goal:
      return '🏁';
    case _star:
      return '⭐';
    default:
      return '';
  }
}

class _BlockChip extends StatelessWidget {
  final BlockCommand cmd;
  final bool dragging;
  final bool small;

  const _BlockChip({required this.cmd, this.dragging = false, this.small = false});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.symmetric(
          horizontal: small ? 8 : 12, vertical: small ? 4 : 8),
      decoration: BoxDecoration(
        color: dragging
            ? AppTheme.primaryColor
            : AppTheme.primaryColor.withOpacity(0.2),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: AppTheme.primaryColor.withOpacity(0.5)),
      ),
      child: Text(
        cmd.label,
        style: TextStyle(
          color: AppTheme.textPrimary,
          fontSize: small ? 11 : 13,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
