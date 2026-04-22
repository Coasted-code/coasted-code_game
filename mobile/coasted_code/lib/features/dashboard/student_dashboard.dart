import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/app_widgets.dart';

class StudentDashboard extends ConsumerWidget {
  const StudentDashboard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authStateProvider);
    final name = auth.userName ?? 'Student';
    final firstName = name.split(' ').first;

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: CustomScrollView(
            slivers: [
              // Header
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Hello, $firstName! 👋',
                              style: Theme.of(context)
                                  .textTheme
                                  .headlineSmall
                                  ?.copyWith(fontWeight: FontWeight.w900),
                            ),
                            const Text(
                              'What do you want to learn today?',
                              style: TextStyle(
                                  color: AppTheme.textSecondary, fontSize: 13),
                            ),
                          ],
                        ),
                      ),
                      PopupMenuButton<String>(
                        icon: const CircleAvatar(
                          backgroundColor: AppTheme.primaryColor,
                          child: Icon(Icons.person, color: Colors.white),
                        ),
                        onSelected: (v) async {
                          if (v == 'logout') {
                            await ref.read(authStateProvider.notifier).signOut();
                            if (context.mounted) context.go('/');
                          }
                        },
                        itemBuilder: (_) => [
                          const PopupMenuItem(
                            value: 'logout',
                            child: Row(
                              children: [
                                Icon(Icons.logout, size: 18),
                                SizedBox(width: 8),
                                Text('Log Out'),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              // Multiplayer section
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 28, 20, 8),
                  child: SectionHeader(
                    title: '⚡ Live Games',
                    subtitle: 'Join a game with your class',
                  ),
                ),
              ),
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
                      title: 'Code Quest',
                      subtitle: 'Block coding puzzle',
                      emoji: '🤖',
                      color: AppTheme.accentPurple,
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
