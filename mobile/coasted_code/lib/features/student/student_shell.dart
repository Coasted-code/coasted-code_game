import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/student_bottom_nav.dart';

/// Student portal shell with bottom navigation
/// This wraps all student screens and provides the navigation bar
class StudentShell extends ConsumerWidget {
  final Widget child;

  const StudentShell({
    super.key,
    required this.child,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final auth = ref.watch(authStateProvider);
    final name = auth.userName ?? 'Student';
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
      bottomNavigationBar: StudentBottomNav(currentPath: currentPath),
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
                    'Hello, $firstName! 👋',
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

            // Avatar with logout
            PopupMenuButton<String>(
              icon: CircleAvatar(
                backgroundColor: AppTheme.primaryColor,
                child: Text(
                  firstName.substring(0, 1).toUpperCase(),
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.w700,
                    fontSize: 18,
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
                }
              },
              itemBuilder: (context) => [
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
