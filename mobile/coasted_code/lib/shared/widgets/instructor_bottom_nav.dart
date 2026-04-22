import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';

/// Bottom navigation bar for instructor portal
class InstructorBottomNav extends StatelessWidget {
  final String currentPath;

  const InstructorBottomNav({
    super.key,
    required this.currentPath,
  });

  static const List<_NavDestination> _destinations = [
    _NavDestination(
      icon: Icons.dashboard,
      label: 'Dashboard',
      route: '/instructor/dashboard',
    ),
    _NavDestination(
      icon: Icons.people,
      label: 'Students',
      route: '/instructor/students',
    ),
    _NavDestination(
      icon: Icons.menu_book,
      label: 'Courses',
      route: '/instructor/courses',
    ),
    _NavDestination(
      icon: Icons.calendar_today,
      label: 'Schedule',
      route: '/instructor/schedule',
    ),
    _NavDestination(
      icon: Icons.message,
      label: 'Messages',
      route: '/instructor/messages',
    ),
    _NavDestination(
      icon: Icons.person,
      label: 'Profile',
      route: '/instructor/profile',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 12,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 70,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: _destinations.map((dest) {
              final isSelected = currentPath == dest.route ||
                  (currentPath.startsWith(dest.route) &&
                      dest.route != '/instructor/dashboard');

              return Expanded(
                child: GestureDetector(
                  onTap: () => context.go(dest.route),
                  behavior: HitTestBehavior.opaque,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(
                        dest.icon,
                        color: isSelected
                            ? AppTheme.primaryColor
                            : AppTheme.textTertiary,
                        size: 24,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        dest.label,
                        style: TextStyle(
                          color: isSelected
                              ? AppTheme.primaryColor
                              : AppTheme.textTertiary,
                          fontSize: 11,
                          fontWeight:
                              isSelected ? FontWeight.w700 : FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
        ),
      ),
    );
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
