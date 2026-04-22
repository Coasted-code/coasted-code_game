import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/auth/auth_state.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/widgets/app_widgets.dart';

class QuizJoinScreen extends ConsumerStatefulWidget {
  const QuizJoinScreen({super.key});

  @override
  ConsumerState<QuizJoinScreen> createState() => _QuizJoinScreenState();
}

class _QuizJoinScreenState extends ConsumerState<QuizJoinScreen> {
  final _pinCtrl = TextEditingController();
  final _nicknameCtrl = TextEditingController();
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    // Pre-fill nickname from account
    final name = ref.read(currentUserNameProvider);
    if (name != null) _nicknameCtrl.text = name;
  }

  @override
  void dispose() {
    _pinCtrl.dispose();
    _nicknameCtrl.dispose();
    super.dispose();
  }

  Future<void> _join() async {
    final pin = _pinCtrl.text.trim();
    final nickname = _nicknameCtrl.text.trim();
    if (pin.length != 6) {
      showError(context, 'Enter the 6-digit PIN from your instructor');
      return;
    }
    if (nickname.isEmpty) {
      showError(context, 'Enter a nickname');
      return;
    }

    setState(() => _loading = true);
    try {
      final baseUrl = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
      final dio = Dio();
      final res = await dio.post(
        '$baseUrl/api/quiz/session',
        data: {'action': 'join', 'pin': pin, 'nickname': nickname},
      );
      final sessionId = res.data['session']['id'] as String;
      final playerId = res.data['player']['id'] as String;
      if (mounted) {
        context.push(
          '/student/games/quiz/play',
          extra: {
            'sessionId': sessionId,
            'playerId': playerId,
            'nickname': nickname,
          },
        );
      }
    } catch (e) {
      if (mounted) {
        showError(context, 'Game not found. Check the PIN and try again.');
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
                const Text('⭐', style: TextStyle(fontSize: 52)),
                const SizedBox(height: 16),
                Text('Coasted Quiz',
                    style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 8),
                const Text(
                  'Enter the PIN your instructor shared to join the game',
                  style: TextStyle(color: AppTheme.textSecondary),
                ),
                const SizedBox(height: 40),

                PinInput(
                  controller: _pinCtrl,
                  label: 'Game PIN',
                  onSubmitted: (_) => FocusScope.of(context).nextFocus(),
                ),
                const SizedBox(height: 20),

                TextFormField(
                  controller: _nicknameCtrl,
                  textCapitalization: TextCapitalization.words,
                  decoration: const InputDecoration(
                    labelText: 'Nickname',
                    prefixIcon: Icon(Icons.person_outline),
                  ),
                ),
                const Spacer(),

                AppButton(
                  label: 'Join Game',
                  loading: _loading,
                  onPressed: _join,
                  icon: Icons.play_arrow,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
