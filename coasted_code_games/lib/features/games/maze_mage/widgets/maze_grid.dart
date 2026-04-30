import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/models/app_models.dart';

class MazeGrid extends StatelessWidget {
  final List<List<int>> grid;
  final MazePosition wizardPosition;
  final WizardDirection wizardDirection;
  final double cellSize;
  final bool showGridLines;

  const MazeGrid({
    super.key,
    required this.grid,
    required this.wizardPosition,
    required this.wizardDirection,
    this.cellSize = 40.0,
    this.showGridLines = true,
  });

  @override
  Widget build(BuildContext context) {
    final gridSize = grid.length;

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withValues(alpha: 0.3),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppTheme.accentPurple.withValues(alpha: 0.3),
          width: 2,
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Grid
          SizedBox(
            width: gridSize * cellSize,
            height: gridSize * cellSize,
            child: Stack(
              children: [
                // Grid cells
                for (int y = 0; y < gridSize; y++)
                  for (int x = 0; x < gridSize; x++)
                    Positioned(
                      left: x * cellSize,
                      top: y * cellSize,
                      child: _buildCell(x, y, grid[y][x]),
                    ),

                // Wizard
                Positioned(
                  left: wizardPosition.x * cellSize,
                  top: wizardPosition.y * cellSize,
                  child: _buildWizard(),
                ),
              ],
            ),
          ),

          // Legend
          const SizedBox(height: 16),
          _buildLegend(),
        ],
      ),
    );
  }

  Widget _buildCell(int x, int y, int cellType) {
    return Container(
      width: cellSize,
      height: cellSize,
      decoration: BoxDecoration(
        color: _getCellColor(cellType),
        border: showGridLines
            ? Border.all(
                color: AppTheme.textSecondary.withValues(alpha: 0.1),
                width: 1,
              )
            : null,
      ),
      child: Center(
        child: _buildCellIcon(cellType),
      ),
    );
  }

  Color _getCellColor(int cellType) {
    switch (cellType) {
      case 0: // Path
        return AppTheme.backgroundCard.withValues(alpha: 0.5);
      case 1: // Wall
        return const Color(0xFF2D3748);
      case 2: // Goal
        return AppTheme.accentYellow.withValues(alpha: 0.3);
      case 3: // Mana
        return AppTheme.accentBlue.withValues(alpha: 0.3);
      case 4: // Trap
        return AppTheme.accentRed.withValues(alpha: 0.3);
      default:
        return AppTheme.backgroundCard.withValues(alpha: 0.5);
    }
  }

  Widget _buildCellIcon(int cellType) {
    switch (cellType) {
      case 2: // Goal
        return const Icon(Icons.star, color: AppTheme.accentYellow, size: 24);
      case 3: // Mana
        return const Icon(Icons.bolt,
            color: AppTheme.accentBlue, size: 20);
      case 4: // Trap
        return const Icon(Icons.warning,
            color: AppTheme.accentRed, size: 20);
      default:
        return const SizedBox.shrink();
    }
  }

  Widget _buildWizard() {
    return Container(
      width: cellSize,
      height: cellSize,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: AppTheme.accentPurple.withValues(alpha: 0.8),
        boxShadow: [
          BoxShadow(
            color: AppTheme.accentPurple.withValues(alpha: 0.5),
            blurRadius: 8,
            spreadRadius: 2,
          ),
        ],
      ),
      child: Center(
        child: Text(
          '🧙',
          style: TextStyle(
            fontSize: cellSize * 0.7,
          ),
        ),
      ),
    );
  }

  Widget _buildLegend() {
    return Wrap(
      spacing: 16,
      runSpacing: 8,
      alignment: WrapAlignment.center,
      children: [
        _buildLegendItem('🧙', 'Wizard'),
        _buildLegendItem('⭐', 'Goal'),
        _buildLegendItem('⚡', 'Mana'),
        _buildLegendItem('⚠', 'Trap'),
        _buildLegendItem('⬛', 'Wall'),
      ],
    );
  }

  Widget _buildLegendItem(String emoji, String label) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(emoji, style: const TextStyle(fontSize: 16)),
        const SizedBox(width: 4),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            color: AppTheme.textSecondary,
          ),
        ),
      ],
    );
  }
}

// Animated version for execution
class AnimatedMazeGrid extends StatefulWidget {
  final List<List<int>> grid;
  final MazePosition wizardPosition;
  final WizardDirection wizardDirection;
  final double cellSize;
  final bool showGridLines;

  const AnimatedMazeGrid({
    super.key,
    required this.grid,
    required this.wizardPosition,
    required this.wizardDirection,
    this.cellSize = 40.0,
    this.showGridLines = true,
  });

  @override
  State<AnimatedMazeGrid> createState() => _AnimatedMazeGridState();
}

class _AnimatedMazeGridState extends State<AnimatedMazeGrid>
    with SingleTickerProviderStateMixin {
  late AnimationController _animationController;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _animationController = AnimationController(
      duration: const Duration(milliseconds: 200),
      vsync: this,
    );
    _scaleAnimation = Tween<double>(begin: 1.0, end: 1.2).animate(
      CurvedAnimation(parent: _animationController, curve: Curves.easeInOut),
    );
    _animationController.forward();
  }

  @override
  void didUpdateWidget(AnimatedMazeGrid oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.wizardPosition != widget.wizardPosition ||
        oldWidget.wizardDirection != widget.wizardDirection) {
      _animationController.reset();
      _animationController.forward();
    }
  }

  @override
  void dispose() {
    _animationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ScaleTransition(
      scale: _scaleAnimation,
      child: MazeGrid(
        grid: widget.grid,
        wizardPosition: widget.wizardPosition,
        wizardDirection: widget.wizardDirection,
        cellSize: widget.cellSize,
        showGridLines: widget.showGridLines,
      ),
    );
  }
}
