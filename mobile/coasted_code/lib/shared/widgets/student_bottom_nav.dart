import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';

/// Bottom navigation bar for student portal
class StudentBottomNav extends StatelessWidget {
  final String currentPath;

  const StudentBottomNav({
    super.key,
    required this.currentPath,
  });

  // Navigation destinations
  static const List<_NavDestination> _destinations = [
    _NavDestination(
      icon: Icons.sports_esports,
      label: 'Games',
      route: '/student/games',
    ),
    _NavDestination(
      icon: Icons.menu_book,
      label: 'Courses',
      route: '/student/courses',
    ),
    _NavDestination(
      icon: Icons.assignment,
      label: 'Assignments',
      route: '/student/assignments',
    ),
    _NavDestination(
      icon: Icons.message,
      label: 'Messages',
      route: '/student/messages',
    ),
    _NavDestination(
      icon: Icons.calendar_today,
      label: 'Schedule',
      route: '/student/schedule',
    ),
    _NavDestination(
      icon: Icons.person,
      label: 'Profile',
      route: '/student/profile',
    ),
  ];

  int _getCurrentIndex() {
    for (int i = 0; i < _destinations.length; i++) {
      if (currentPath.startsWith(_destinations[i].route)) {
        return i;
      }
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final currentIndex = _getCurrentIndex();

    return Container(
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: SafeArea(
        child: SizedBox(
          height: 65,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: _destinations.asMap().entries.map((entry) {
              final index = entry.key;
              final dest = entry.value;
              final isActive = index == currentIndex;

              return _NavItem(
                icon: dest.icon,
                label: dest.label,
                isActive: isActive,
                onTap: () => _onNavTap(context, dest.route),
              );
            }).toList(),
          ),
        ),
      ),
    );
  }

  void _onNavTap(BuildContext context, String route) {
    if (currentPath != route) {
      context.go(route);
    }
  }
}

class _NavDestination {
  final IconData icon;
  final String label;
  final String route;

  const _NavDestination({
    required this.icon,
    required this.label,
    required this.route,
  });
}

class _NavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isActive;
  final VoidCallback onTap;

  const _NavItem({
    required this.icon,
    required this.label,
    required this.isActive,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        width: 60,
        padding: const EdgeInsets.symmetric(vertical: 8),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: isActive
                    ? AppTheme.primaryColor.withValues(alpha: 0.15)
                    : Colors.transparent,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(
                icon,
                color: isActive ? AppTheme.primaryColor : AppTheme.textTertiary,
                size: 24,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                fontWeight: isActive ? FontWeight.w700 : FontWeight.w500,
                color: isActive ? AppTheme.primaryColor : AppTheme.textTertiary,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
