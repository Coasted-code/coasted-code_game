import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/app_widgets.dart';

class HostDashboard extends StatelessWidget {
  const HostDashboard({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: CustomScrollView(
            slivers: [
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
                  child: SectionHeader(
                    title: '🎤 Host a Live Game',
                    subtitle: 'Pick a format to start',
                  ),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                sliver: SliverGrid(
                  gridDelegate:
                      const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 14,
                    crossAxisSpacing: 14,
                    childAspectRatio: 1.1,
                  ),
                  delegate: SliverChildListDelegate([
                    GameCard(
                      title: 'Coasted Quiz',
                      subtitle: 'PIN-based quiz',
                      emoji: '⭐',
                      color: AppTheme.accentYellow,
                      onTap: () => context.push('/instructor/quiz/host'),
                    ),
                    GameCard(
                      title: 'Tug of Code',
                      subtitle: '2-team battle',
                      emoji: '⚔️',
                      color: AppTheme.accentRed,
                      onTap: () =>
                          context.push('/instructor/tug-of-code/create'),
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
