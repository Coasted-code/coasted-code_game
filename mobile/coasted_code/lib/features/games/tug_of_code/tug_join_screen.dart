import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/auth/auth_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

class TugJoinScreen extends ConsumerStatefulWidget {
  const TugJoinScreen({super.key});

  @override
  ConsumerState<TugJoinScreen> createState() => _TugJoinScreenState();
}

class _TugJoinScreenState extends ConsumerState<TugJoinScreen> {
  final _supabase = Supabase.instance.client;
  final _codeCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    final name = ref.read(currentUserNameProvider);
    if (name != null) _nameCtrl.text = name;
  }

  @override
  void dispose() {
    _codeCtrl.dispose();
    _nameCtrl.dispose();
    super.dispose();
  }

  Future<void> _join() async {
    final code = _codeCtrl.text.trim().toUpperCase();
    final displayName = _nameCtrl.text.trim();
    if (code.length != 6) {
      showError(context, 'Enter the 6-character room code');
      return;
    }
    if (displayName.isEmpty) {
      showError(context, 'Enter your display name');
      return;
    }

    setState(() => _loading = true);
    try {
      // Find the game by room code
      final gameData = await _supabase
          .from('tow_games')
          .select()
          .eq('room_code', code)
          .single();
      final game = TowGame.fromJson(gameData);

      if (game.status == 'finished') {
        if (mounted) showError(context, 'This game has already ended');
        return;
      }

      // Insert player
      final userId = ref.read(currentUserIdProvider);
      final playerData = await _supabase
          .from('tow_players')
          .insert({
            'game_id': game.id,
            'user_id': userId,
            'display_name': displayName,
            'is_instructor': false,
          })
          .select()
          .single();
      final player = TowPlayer.fromJson(playerData);

      if (mounted) {
        context.push(
          '/student/games/tug-of-code/lobby',
          extra: {
            'gameId': game.id,
            'playerId': player.id,
            'roomCode': code,
            'displayName': displayName,
          },
        );
      }
    } catch (e) {
      if (mounted) {
        showError(context, 'Game not found. Check the room code.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                GestureDetector(
                  onTap: () => context.pop(),
                  child: const Icon(Icons.arrow_back_ios,
                      color: AppTheme.textSecondary),
                ),
                const SizedBox(height: 28),
                const Text('⚔️', style: TextStyle(fontSize: 52)),
                const SizedBox(height: 16),
                Text('Tug of Code',
                    style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 8),
                const Text(
                  'Enter the room code to join a team battle',
                  style: TextStyle(color: AppTheme.textSecondary),
                ),
                const SizedBox(height: 40),

                TextFormField(
                  controller: _nameCtrl,
                  textCapitalization: TextCapitalization.words,
                  decoration: const InputDecoration(
                    labelText: 'Your Display Name',
                    prefixIcon: Icon(Icons.person_outline),
                  ),
                ),
                const SizedBox(height: 16),

                TextField(
                  controller: _codeCtrl,
                  textCapitalization: TextCapitalization.characters,
                  textAlign: TextAlign.center,
                  maxLength: 6,
                  style: const TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 6,
                    color: AppTheme.textPrimary,
                  ),
                  decoration: const InputDecoration(
                    labelText: 'Room Code',
                    hintText: 'ABC123',
                    counterText: '',
                    hintStyle:
                        TextStyle(color: AppTheme.textTertiary, letterSpacing: 6),
                  ),
                ),
                const Spacer(),
                AppButton(
                  label: 'Join Battle',
                  loading: _loading,
                  onPressed: _join,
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
