import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/auth/auth_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

class TugCreateScreen extends ConsumerStatefulWidget {
  const TugCreateScreen({super.key});

  @override
  ConsumerState<TugCreateScreen> createState() => _TugCreateScreenState();
}

class _TugCreateScreenState extends ConsumerState<TugCreateScreen> {
  final _supabase = Supabase.instance.client;

  // Config
  String _subject = 'coding';
  String _ageRange = '10-13';
  String _difficulty = 'medium';
  bool _enableSteal = true;
  bool _enableStreak = false;
  final _teamACtrl = TextEditingController(text: 'Team Alpha');
  final _teamBCtrl = TextEditingController(text: 'Team Beta');
  bool _creating = false;

  @override
  void dispose() {
    _teamACtrl.dispose();
    _teamBCtrl.dispose();
    super.dispose();
  }

  String _genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    final rng = Random();
    return List.generate(6, (_) => chars[rng.nextInt(chars.length)]).join();
  }

  Future<void> _createGame() async {
    setState(() => _creating = true);
    try {
      final instructorId = ref.read(currentUserIdProvider);
      final instructorName = ref.read(currentUserNameProvider);
      final roomCode = _genRoomCode();

      final config = {
        'subject': _subject,
        'age_range': _ageRange,
        'difficulty': _difficulty,
        'enable_steal': _enableSteal,
        'enable_streak': _enableStreak,
      };

      // Insert game
      final gameData = await _supabase
          .from('tow_games')
          .insert({
            'room_code': roomCode,
            'created_by': instructorId,
            'instructor_name': instructorName,
            'status': 'lobby',
            'config': config,
          })
          .select()
          .single();
      final game = TowGame.fromJson(gameData);

      // Insert 2 teams
      await _supabase.from('tow_teams').insert([
        {
          'game_id': game.id,
          'name': _teamACtrl.text.trim(),
          'color': 'blue',
          'avatar': 'robot',
          'score': 0,
          'side': 'left',
        },
        {
          'game_id': game.id,
          'name': _teamBCtrl.text.trim(),
          'color': 'red',
          'avatar': 'robot',
          'score': 0,
          'side': 'right',
        },
      ]);

      if (mounted) {
        context.pushReplacement(
          '/instructor/tug-of-code/host',
          extra: {
            'gameId': game.id,
            'roomCode': roomCode,
          },
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() => _creating = false);
        showError(context, 'Failed to create game: ${e.toString()}');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                GestureDetector(
                  onTap: () => context.pop(),
                  child: const Icon(Icons.arrow_back_ios,
                      color: AppTheme.textSecondary),
                ),
                const SizedBox(height: 20),
                const Text('⚔️', style: TextStyle(fontSize: 44)),
                const SizedBox(height: 12),
                Text('Create Tug of Code',
                    style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 8),
                const Text('Configure the game, then share the room code',
                    style:
                        TextStyle(color: AppTheme.textSecondary, fontSize: 13)),
                const SizedBox(height: 28),

                // Team names
                const SectionHeader(title: 'Team Names'),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _teamACtrl,
                  decoration: const InputDecoration(
                    labelText: '🔵 Team 1 Name',
                    prefixIcon: Icon(Icons.group_outlined),
                  ),
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _teamBCtrl,
                  decoration: const InputDecoration(
                    labelText: '🔴 Team 2 Name',
                    prefixIcon: Icon(Icons.group_outlined),
                  ),
                ),
                const SizedBox(height: 24),

                // Subject
                const SectionHeader(title: 'Subject'),
                const SizedBox(height: 12),
                _OptionRow(
                  options: const [
                    ('Coding', 'coding'),
                    ('Math', 'math'),
                    ('AI', 'ai'),
                  ],
                  selected: _subject,
                  onSelect: (v) => setState(() => _subject = v),
                  color: AppTheme.accentPurple,
                ),
                const SizedBox(height: 20),

                // Age range
                const SectionHeader(title: 'Age Group'),
                const SizedBox(height: 12),
                _OptionRow(
                  options: const [
                    ('6–9', '6-9'),
                    ('10–13', '10-13'),
                    ('14–17', '14-17'),
                  ],
                  selected: _ageRange,
                  onSelect: (v) => setState(() => _ageRange = v),
                  color: AppTheme.accentBlue,
                ),
                const SizedBox(height: 20),

                // Difficulty
                const SectionHeader(title: 'Difficulty'),
                const SizedBox(height: 12),
                _OptionRow(
                  options: const [
                    ('Easy', 'easy'),
                    ('Medium', 'medium'),
                    ('Hard', 'hard'),
                  ],
                  selected: _difficulty,
                  onSelect: (v) => setState(() => _difficulty = v),
                  color: AppTheme.accentOrange,
                ),
                const SizedBox(height: 24),

                // Toggles
                const SectionHeader(title: 'Game Options'),
                const SizedBox(height: 12),
                _ToggleRow(
                  label: 'Enable Steal',
                  subtitle: 'If team 1 misses, team 2 can steal the point',
                  value: _enableSteal,
                  onChanged: (v) => setState(() => _enableSteal = v),
                ),
                const SizedBox(height: 10),
                _ToggleRow(
                  label: 'Streak Bonus',
                  subtitle: 'Consecutive correct answers give extra points',
                  value: _enableStreak,
                  onChanged: (v) => setState(() => _enableStreak = v),
                ),
                const SizedBox(height: 32),

                AppButton(
                  label: 'Create Game Room',
                  loading: _creating,
                  onPressed: _createGame,
                  color: AppTheme.accentRed,
                  icon: Icons.sports_kabaddi,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _OptionRow extends StatelessWidget {
  final List<(String, String)> options;
  final String selected;
  final void Function(String) onSelect;
  final Color color;

  const _OptionRow({
    required this.options,
    required this.selected,
    required this.onSelect,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: options.map((opt) {
        final isSelected = selected == opt.$2;
        return Expanded(
          child: GestureDetector(
            onTap: () => onSelect(opt.$2),
            child: Container(
              margin: EdgeInsets.only(
                right: opt == options.last ? 0 : 8,
              ),
              padding: const EdgeInsets.symmetric(vertical: 12),
              decoration: BoxDecoration(
                color: isSelected
                    ? color.withOpacity(0.2)
                    : AppTheme.backgroundCard.withOpacity(0.6),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: isSelected
                      ? color
                      : Colors.white.withOpacity(0.1),
                  width: isSelected ? 2 : 1,
                ),
              ),
              child: Text(
                opt.$1,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: isSelected ? color : AppTheme.textSecondary,
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                ),
              ),
            ),
          ),
        );
      }).toList(),
    );
  }
}

class _ToggleRow extends StatelessWidget {
  final String label;
  final String subtitle;
  final bool value;
  final void Function(bool) onChanged;

  const _ToggleRow({
    required this.label,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withOpacity(0.6),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white.withOpacity(0.08)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label,
                    style: const TextStyle(
                        color: AppTheme.textPrimary,
                        fontWeight: FontWeight.w600)),
                Text(subtitle,
                    style: const TextStyle(
                        color: AppTheme.textSecondary, fontSize: 11)),
              ],
            ),
          ),
          Switch(
            value: value,
            onChanged: onChanged,
            activeColor: AppTheme.primaryColor,
          ),
        ],
      ),
    );
  }
}
