import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/instructor_bottom_nav.dart';

/// Instructor portal shell with bottom navigation
/// This wraps all instructor screens and provides the navigation bar
class InstructorShell extends ConsumerWidget {
  final Widget child;

  const InstructorShell({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authStateProvider);
    final name = auth.userName ?? 'Instructor';
    final firstName = name.split(' ').first;
    final currentPath = GoRouterState.of(context).uri.toString();

    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: Column(
          children: [
            // Top header bar
            _buildHeader(context, ref, firstName),

            // Main content area
            Expanded(
              child: child,
            ),
          ],
        ),
      ),
      bottomNavigationBar: InstructorBottomNav(currentPath: currentPath),
      extendBody: true,
    );
  }

  Widget _buildHeader(BuildContext context, WidgetRef ref, String firstName) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard.withValues(alpha: 0.5),
        border: Border(
          bottom: BorderSide(
            color: AppTheme.textTertiary.withValues(alpha: 0.2),
            width: 1,
          ),
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Row(
          children: [
            // Logo
            Image.asset(
              'assets/images/coasted_logo.png',
              width: 32,
              height: 32,
              fit: BoxFit.contain,
            ),
            const SizedBox(width: 12),

            // Greeting
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    'Hi, $firstName 🏫',
                    style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Text(
                    _getGreetingSubtitle(),
                    style: const TextStyle(
                      color: AppTheme.textSecondary,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),

            // Avatar with menu
            PopupMenuButton<String>(
              icon: CircleAvatar(
                backgroundColor: AppTheme.accentPurple,
                child: ClipOval(
                  child: Image.asset(
                    'assets/images/coasted_logo.png',
                    width: 28,
                    height: 28,
                    fit: BoxFit.contain,
                  ),
                ),
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
              onSelected: (value) async {
                if (value == 'logout') {
                  final notifier = ref.read(authStateProvider.notifier);
                  await notifier.signOut();
                  if (context.mounted) {
                    context.go('/');
                  }
                } else if (value == 'profile') {
                  if (context.mounted) {
                    context.push('/instructor/profile');
                  }
                }
              },
              itemBuilder: (context) => [
                const PopupMenuItem(
                  value: 'profile',
                  child: Row(
                    children: [
                      Icon(Icons.person, size: 18, color: AppTheme.primaryColor),
                      SizedBox(width: 8),
                      Text('Profile'),
                    ],
                  ),
                ),
                const PopupMenuItem(
                  value: 'logout',
                  child: Row(
                    children: [
                      Icon(Icons.logout, size: 18, color: AppTheme.error),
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
    );
  }

  String _getGreetingSubtitle() {
    final hour = DateTime.now().hour;
    if (hour < 12) {
      return 'Good morning ☀️';
    } else if (hour < 17) {
      return 'Good afternoon 🌤️';
    } else {
      return 'Good evening 🌙';
    }
  }
}
