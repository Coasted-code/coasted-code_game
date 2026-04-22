import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/providers/instructor_provider.dart';
import '../../shared/widgets/app_widgets.dart';

/// Instructor dashboard with analytics and quick actions
/// Note: Header and navigation are now provided by InstructorShell
class InstructorDashboard extends ConsumerStatefulWidget {
  const InstructorDashboard({super.key});

  @override
  ConsumerState<InstructorDashboard> createState() => _InstructorDashboardState();
}

class _InstructorDashboardState extends ConsumerState<InstructorDashboard> {
  bool _isInitialLoad = true;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_isInitialLoad) {
      _isInitialLoad = false;
      // Fetch stats on first load
      final userId = ref.read(authStateProvider).userId ?? '';
      if (userId.isNotEmpty) {
        Future.microtask(() {
          ref.read(instructorStatsProvider.notifier).fetchStats(userId);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final statsState = ref.watch(instructorStatsProvider);

    return SafeArea(
      child: CustomScrollView(
        slivers: [
          // Welcome section
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Dashboard',
                    style: Theme.of(context)
                        .textTheme
                        .headlineLarge
                        ?.copyWith(
                          fontWeight: FontWeight.w900,
                          color: AppTheme.textPrimary,
                        ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Overview of your classroom activity',
                    style: TextStyle(
                      color: AppTheme.textSecondary,
                      fontSize: 14,
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Stats cards
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 24, 20, 0),
            sliver: SliverGrid(
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 14,
                crossAxisSpacing: 14,
                childAspectRatio: 1.5,
              ),
              delegate: SliverChildListDelegate([
                _buildStatCard(
                  context,
                  icon: Icons.people,
                  label: 'Students',
                  value: statsState.isLoading
                      ? '...'
                      : '${statsState.studentsCount}',
                  color: AppTheme.accentBlue,
                  onTap: () => context.go('/instructor/students'),
                ),
                _buildStatCard(
                  context,
                  icon: Icons.menu_book,
                  label: 'Courses',
                  value: statsState.isLoading
                      ? '...'
                      : '${statsState.coursesCount}',
                  color: AppTheme.accentGreen,
                  onTap: () => context.go('/instructor/courses'),
                ),
                _buildStatCard(
                  context,
                  icon: Icons.assignment,
                  label: 'Assignments',
                  value: statsState.isLoading
                      ? '...'
                      : '${statsState.assignmentsCount}',
                  color: AppTheme.accentYellow,
                  onTap: () => context.go('/instructor/assignments'),
                ),
                _buildStatCard(
                  context,
                  icon: Icons.calendar_today,
                  label: 'Schedule',
                  value: statsState.isLoading
                      ? '...'
                      : '${statsState.scheduleCount}',
                  color: AppTheme.accentPurple,
                  onTap: () => context.go('/instructor/schedule'),
                ),
              ]),
            ),
          ),

          // Quick actions section
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 32, 20, 12),
              child: SectionHeader(
                title: '⚡ Host Game Session',
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                _QuickActionCard(
                  icon: '⭐',
                  title: 'Coasted Quiz',
                  subtitle: 'Start a live quiz with PIN',
                  color: AppTheme.accentYellow,
                  onTap: () => context.push('/instructor/quiz/host'),
                ),
                const SizedBox(height: 12),
                _QuickActionCard(
                  icon: '⚔️',
                  title: 'Tug of Code',
                  subtitle: 'Team battle game session',
                  color: AppTheme.accentRed,
                  onTap: () => context.push('/instructor/tug-of-code/create'),
                ),
                const SizedBox(height: 32),
              ]),
            ),
          ),

          // Recent activity placeholder
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 12),
              child: SectionHeader(
                title: '📊 Recent Activity',
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 30),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                _ActivityItem(
                  icon: Icons.quiz,
                  title: 'No recent activity',
                  time: 'Start hosting games to see activity here',
                  color: AppTheme.textSecondary,
                ),
              ]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String value,
    required Color color,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: color.withValues(alpha: 0.3), width: 1.5),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color, size: 24),
            const Spacer(),
            Text(
              value,
              style: TextStyle(
                color: color,
                fontSize: 24,
                fontWeight: FontWeight.w800,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: const TextStyle(
                color: AppTheme.textSecondary,
                fontSize: 12,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _QuickActionCard extends StatelessWidget {
  final String icon;
  final String title;
  final String subtitle;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: color.withValues(alpha: 0.4), width: 1.5),
        ),
        child: Row(
          children: [
            Container(
              width: 52,
              height: 52,
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Center(
                child: Text(icon, style: const TextStyle(fontSize: 26)),
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    subtitle,
                    style: const TextStyle(
                        color: AppTheme.textSecondary, fontSize: 12),
                  ),
                ],
              ),
            ),
            Icon(Icons.arrow_forward_ios, color: color, size: 20),
          ],
        ),
      ),
    );
  }
}

class _ActivityItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String time;
  final Color color;

  const _ActivityItem({
    required this.icon,
    required this.title,
    required this.time,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withValues(alpha: 0.5),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Icon(icon, color: color, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                Text(
                  time,
                  style: const TextStyle(
                    color: AppTheme.textSecondary,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
