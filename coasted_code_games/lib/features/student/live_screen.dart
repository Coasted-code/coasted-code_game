import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/app_widgets.dart';

class LiveScreen extends StatelessWidget {
  const LiveScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SectionHeader(
                  title: '⚡ Join Live Game',
                  subtitle: 'Pick the format your instructor is hosting',
                ),
                const SizedBox(height: 16),
                Expanded(
                  child: GridView.count(
                    crossAxisCount: 2,
                    mainAxisSpacing: 14,
                    crossAxisSpacing: 14,
                    childAspectRatio: 1.1,
                    children: [
                      GameCard(
                        title: 'Coasted Quiz',
                        subtitle: 'Join with PIN',
                        emoji: '⭐',
                        color: AppTheme.accentYellow,
                        onTap: () =>
                            context.push('/student/games/quiz/join'),
                      ),
                      GameCard(
                        title: 'Tug of Code',
                        subtitle: 'Team battle',
                        emoji: '⚔️',
                        color: AppTheme.accentRed,
                        onTap: () =>
                            context.push('/student/games/tug-of-code/join'),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
