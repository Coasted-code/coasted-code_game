import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/models/app_models.dart';
import '../../../../shared/widgets/app_widgets.dart';

class SpellBuilder extends StatefulWidget {
  final List<SpellCommand> availableBlocks;
  final List<SpellCommand> currentSpell;
  final int maxBlocks;
  final Function(List<SpellCommand>) onSpellChanged;
  final int? executingBlockIndex;
  final bool isExecuting;

  const SpellBuilder({
    super.key,
    required this.availableBlocks,
    required this.currentSpell,
    required this.maxBlocks,
    required this.onSpellChanged,
    this.executingBlockIndex,
    this.isExecuting = false,
  });

  @override
  State<SpellBuilder> createState() => _SpellBuilderState();
}

class _SpellBuilderState extends State<SpellBuilder> {
  late List<SpellCommand> _currentSpell;

  @override
  void initState() {
    super.initState();
    _currentSpell = List.from(widget.currentSpell);
  }

  @override
  void didUpdateWidget(SpellBuilder oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.currentSpell != widget.currentSpell) {
      _currentSpell = List.from(widget.currentSpell);
    }
  }

  void _addBlock(SpellCommand block) {
    if (_currentSpell.length >= widget.maxBlocks) {
      _showBlockLimitError();
      return;
    }

    setState(() {
      _currentSpell.add(block);
      widget.onSpellChanged(_currentSpell);
    });
  }

  void _removeBlock(int index) {
    setState(() {
      _currentSpell.removeAt(index);
      widget.onSpellChanged(_currentSpell);
    });
  }

  void _clearAll() {
    setState(() {
      _currentSpell.clear();
      widget.onSpellChanged(_currentSpell);
    });
  }

  void _showBlockLimitError() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Maximum ${widget.maxBlocks} blocks allowed!'),
        backgroundColor: AppTheme.accentRed,
        duration: const Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Block counter
        _buildBlockCounter(),

        const SizedBox(height: 12),

        // Spell blocks list
        Expanded(
          child: _buildSpellList(),
        ),

        const SizedBox(height: 12),

        // Block palette
        _buildBlockPalette(),

        const SizedBox(height: 8),

        // Clear all button
        if (_currentSpell.isNotEmpty)
          AppButton(
            label: 'Clear All',
            onPressed: widget.isExecuting ? null : _clearAll,
            color: AppTheme.accentRed,
          ),
      ],
    );
  }

  Widget _buildBlockCounter() {
    final remaining = widget.maxBlocks - _currentSpell.length;
    final isNearLimit = remaining <= 3;
    final isAtLimit = remaining == 0;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: BoxDecoration(
        color: isAtLimit
            ? AppTheme.accentRed.withValues(alpha: 0.2)
            : isNearLimit
                ? AppTheme.accentYellow.withValues(alpha: 0.2)
                : AppTheme.backgroundCard.withValues(alpha: 0.6),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isAtLimit
              ? AppTheme.accentRed
              : isNearLimit
                  ? AppTheme.accentYellow
                  : AppTheme.textSecondary.withValues(alpha: 0.3),
          width: 2,
        ),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.extension,
            color: isAtLimit
                ? AppTheme.accentRed
                : isNearLimit
                    ? AppTheme.accentYellow
                    : AppTheme.accentPurple,
            size: 20,
          ),
          const SizedBox(width: 8),
          Text(
            '$_currentSpell.length / ${widget.maxBlocks} blocks',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.bold,
              color: isAtLimit
                  ? AppTheme.accentRed
                  : isNearLimit
                      ? AppTheme.accentYellow
                      : AppTheme.textPrimary,
            ),
          ),
          if (remaining <= 3) ...[
            const SizedBox(width: 8),
            Text(
              isAtLimit ? 'MAX!' : '$remaining left',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: isAtLimit
                    ? AppTheme.accentRed
                    : AppTheme.accentYellow,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSpellList() {
    if (_currentSpell.isEmpty) {
      return Container(
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withValues(alpha: 0.3),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppTheme.textSecondary.withValues(alpha: 0.2),
            width: 2,
          ),
        ),
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.touch_app,
                size: 48,
                color: AppTheme.textSecondary.withValues(alpha: 0.5),
              ),
              const SizedBox(height: 12),
              Text(
                'Tap blocks below to build your spell!',
                style: TextStyle(
                  fontSize: 14,
                  color: AppTheme.textSecondary.withValues(alpha: 0.7),
                ),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withValues(alpha: 0.3),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppTheme.accentPurple.withValues(alpha: 0.3),
          width: 2,
        ),
      ),
      child: ListView.separated(
        itemCount: _currentSpell.length,
        separatorBuilder: (context, index) => const SizedBox(height: 8),
        itemBuilder: (context, index) {
          final isExecuting = widget.executingBlockIndex == index;
          return _buildSpellBlock(_currentSpell[index], index, isExecuting);
        },
      ),
    );
  }

  Widget _buildSpellBlock(SpellCommand command, int index, bool isExecuting) {
    final isControlFlow = _isControlFlowCommand(command);

    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: isExecuting
              ? [
                  AppTheme.accentYellow.withValues(alpha: 0.8),
                  AppTheme.accentYellow.withValues(alpha: 0.4),
                ]
              : isControlFlow
                  ? [
                      AppTheme.accentGreen.withValues(alpha: 0.6),
                      AppTheme.accentGreen.withValues(alpha: 0.3),
                    ]
                  : [
                      AppTheme.accentPurple.withValues(alpha: 0.6),
                      AppTheme.accentPurple.withValues(alpha: 0.3),
                    ],
        ),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: isExecuting
              ? AppTheme.accentYellow
              : isControlFlow
                  ? AppTheme.accentGreen
                  : AppTheme.accentPurple,
          width: isExecuting ? 3 : 2,
        ),
        boxShadow: isExecuting
            ? [
                BoxShadow(
                  color: AppTheme.accentYellow.withValues(alpha: 0.5),
                  blurRadius: 12,
                  spreadRadius: 2,
                ),
              ]
            : [],
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: AppTheme.backgroundCard.withValues(alpha: 0.5),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Center(
            child: Text(
              command.emoji,
              style: const TextStyle(fontSize: 20),
            ),
          ),
        ),
        title: Text(
          command.label,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
            color: AppTheme.textPrimary,
          ),
        ),
        trailing: widget.isExecuting
            ? null
            : IconButton(
                icon: const Icon(Icons.close, color: AppTheme.textSecondary, size: 20),
                onPressed: () => _removeBlock(index),
              ),
      ),
    );
  }

  Widget _buildBlockPalette() {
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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Available Blocks',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.bold,
              color: AppTheme.textSecondary,
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: widget.availableBlocks.map((block) {
              return _buildPaletteBlock(block);
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildPaletteBlock(SpellCommand command) {
    final isControlFlow = _isControlFlowCommand(command);
    final canAdd = _currentSpell.length < widget.maxBlocks;

    return GestureDetector(
      onTap: widget.isExecuting || !canAdd ? null : () => _addBlock(command),
      child: AnimatedOpacity(
        duration: const Duration(milliseconds: 200),
        opacity: widget.isExecuting || !canAdd ? 0.5 : 1.0,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: isControlFlow
                  ? [
                      AppTheme.accentGreen.withValues(alpha: 0.7),
                      AppTheme.accentGreen.withValues(alpha: 0.4),
                    ]
                  : [
                      AppTheme.accentPurple.withValues(alpha: 0.7),
                      AppTheme.accentPurple.withValues(alpha: 0.4),
                    ],
            ),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isControlFlow ? AppTheme.accentGreen : AppTheme.accentPurple,
              width: 2,
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                command.emoji,
                style: const TextStyle(fontSize: 18),
              ),
              const SizedBox(width: 6),
              Text(
                command.label,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.bold,
                  color: AppTheme.textPrimary,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  bool _isControlFlowCommand(SpellCommand command) {
    return command == SpellCommand.repeat2 ||
        command == SpellCommand.repeat3 ||
        command == SpellCommand.repeatUntilWall ||
        command == SpellCommand.ifWallThenTurn;
  }
}
