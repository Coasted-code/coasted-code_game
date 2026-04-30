import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_theme.dart';

class StudentShell extends StatelessWidget {
  final Widget child;
  const StudentShell({super.key, required this.child});

  static const _tabs = [
    ('/student/games', Icons.sports_esports, 'Games'),
    ('/student/live', Icons.live_tv, 'Live'),
    ('/student/tutorials', Icons.play_circle_fill, 'Tutorials'),
    ('/student/profile', Icons.person, 'Profile'),
  ];

  int _currentIndex(String location) {
    for (var i = 0; i < _tabs.length; i++) {
      if (location.startsWith(_tabs[i].$1)) return i;
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final loc = GoRouterState.of(context).uri.toString();
    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        backgroundColor: AppTheme.backgroundCard,
        indicatorColor: AppTheme.primaryColor.withValues(alpha: 0.25),
        selectedIndex: _currentIndex(loc),
        onDestinationSelected: (i) => context.go(_tabs[i].$1),
        destinations: [
          for (final t in _tabs)
            NavigationDestination(icon: Icon(t.$2), label: t.$3),
        ],
      ),
    );
  }
}
