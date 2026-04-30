import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/app_widgets.dart';

/// Games home screen - shows all available games
/// This is now the default student games view
class GamesHomeScreen extends ConsumerWidget {
  const GamesHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: CustomScrollView(
            slivers: [
              // Header
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 10, 20, 20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: () async {
                            await ref
                                .read(authStateProvider.notifier)
                                .signOut();
                          },
                          icon: const Icon(Icons.arrow_back,
                              color: AppTheme.textPrimary, size: 18),
                          label: const Text(
                            'Switch account',
                            style: TextStyle(color: AppTheme.textPrimary),
                          ),
                          style: TextButton.styleFrom(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 12, vertical: 8),
                            backgroundColor:
                                AppTheme.backgroundCard.withValues(alpha: 0.6),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      SectionHeader(
                        title: '⚡ Live Games',
                        subtitle: 'Join a game with your class',
                      ),
                    ],
                  ),
                ),
              ),

              // Live games grid
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 14,
                    crossAxisSpacing: 14,
                    childAspectRatio: 1.1,
                  ),
                  delegate: SliverChildListDelegate([
                    GameCard(
                      title: 'Coasted Quiz',
                      subtitle: 'Join with a PIN',
                      emoji: '⭐',
                      color: AppTheme.accentYellow,
                      badge: 'Live',
                      onTap: () => context.push('/student/games/quiz/join'),
                    ),
                    GameCard(
                      title: 'Tug of Code',
                      subtitle: 'Team battles',
                      emoji: '⚔️',
                      color: AppTheme.accentRed,
                      badge: 'Live',
                      onTap: () => context.push('/student/games/tug-of-code/join'),
                    ),
                  ]),
                ),
              ),

              // Solo games section
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 28, 20, 8),
                  child: SectionHeader(
                    title: '🎮 Solo Games',
                    subtitle: 'Practice at your own pace',
                  ),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 0, 20, 30),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 14,
                    crossAxisSpacing: 14,
                    childAspectRatio: 1.1,
                  ),
                  delegate: SliverChildListDelegate([
                    GameCard(
                      title: 'Maths Challenge',
                      subtitle: 'Adaptive math quiz',
                      emoji: '🧮',
                      color: AppTheme.accentBlue,
                      onTap: () => context.push('/student/games/maths-challenge'),
                    ),
                    GameCard(
                      title: 'CodeLingo',
                      subtitle: '15 Python levels',
                      emoji: '🐍',
                      color: AppTheme.accentGreen,
                      onTap: () => context.push('/student/games/codelingo'),
                    ),
                    GameCard(
                      title: 'Maze Mage',
                      subtitle: 'Spell & maze puzzle',
                      emoji: '🧙',
                      color: AppTheme.accentPurple,
                      onTap: () => context.push('/student/games/maze-mage'),
                    ),
                    GameCard(
                      title: 'Code Quest',
                      subtitle: 'Block coding puzzle',
                      emoji: '🤖',
                      color: AppTheme.accentBlue,
                      onTap: () => context.push('/student/games/code-quest'),
                    ),
                    GameCard(
                      title: 'Code Relay',
                      subtitle: 'Algorithm race',
                      emoji: '🏃',
                      color: AppTheme.accentOrange,
                      onTap: () => context.push('/student/games/code-relay'),
                    ),
                  ]),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
