import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_state.dart';
import '../theme/app_theme.dart';
import '../../shared/models/profile.dart';

import '../../features/auth/role_select_screen.dart';
import '../../features/auth/login_screen.dart';
import '../../features/auth/signup_screen.dart';
import '../../features/auth/forgot_password_screen.dart';

import '../../features/student/student_shell.dart';
import '../../features/student/profile_screen.dart' as student_profile;
import '../../features/student/live_screen.dart';

import '../../features/instructor/instructor_shell.dart';
import '../../features/instructor/host_dashboard.dart';
import '../../features/instructor/profile_screen.dart' as instructor_profile;

import '../../features/tutorials/tutorials_browse_screen.dart';
import '../../features/tutorials/tutorials_manage_screen.dart';

import '../../features/games/games_home_screen.dart';
import '../../features/games/codelingo/codelingo_screen.dart';
import '../../features/games/code_quest/code_quest_screen.dart';
import '../../features/games/code_relay/code_relay_screen.dart';
import '../../features/games/maths_challenge/maths_challenge_screen.dart';
import '../../features/games/maze_mage/maze_mage_screen.dart';
import '../../features/games/coasted_quiz/quiz_join_screen.dart';
import '../../features/games/coasted_quiz/quiz_host_screen.dart';
import '../../features/games/tug_of_code/tug_join_screen.dart';
import '../../features/games/tug_of_code/tug_create_screen.dart';

class AppRouter {
  AppRouter._();

  static GoRouter create(Ref ref) {
    return GoRouter(
      initialLocation: '/',
      refreshListenable: _AuthListenable(ref),
      redirect: (context, state) {
        final auth = ref.read(authStateProvider);
        final loc = state.uri.toString();
        final isPublic = loc == '/' ||
            loc.startsWith('/login') ||
            loc.startsWith('/signup') ||
            loc.startsWith('/forgot-password');

        if (!auth.isAuthenticated) {
          return isPublic ? null : '/';
        }
        // Authenticated.
        if (isPublic) {
          return auth.isStudent ? '/student/games' : '/instructor/host';
        }
        if (loc.startsWith('/student') && !auth.isStudent) {
          return '/instructor/host';
        }
        if (loc.startsWith('/instructor') && !auth.isInstructor) {
          return '/student/games';
        }
        return null;
      },
      routes: [
        GoRoute(path: '/', builder: (_, __) => const RoleSelectScreen()),
        GoRoute(
          path: '/login',
          builder: (_, state) {
            final r = state.uri.queryParameters['role'] == 'instructor'
                ? UserRole.instructor
                : UserRole.student;
            return LoginScreen(expectedRole: r);
          },
        ),
        GoRoute(
          path: '/signup',
          builder: (_, state) {
            final r = state.uri.queryParameters['role'] == 'instructor'
                ? UserRole.instructor
                : UserRole.student;
            return SignupScreen(role: r);
          },
        ),
        GoRoute(
          path: '/forgot-password',
          builder: (_, __) => const ForgotPasswordScreen(),
        ),

        // Student shell tabs
        GoRoute(
          path: '/student/games',
          builder: (_, __) =>
              const StudentShell(child: GamesHomeScreen()),
        ),
        GoRoute(
          path: '/student/live',
          builder: (_, __) => const StudentShell(child: LiveScreen()),
        ),
        GoRoute(
          path: '/student/tutorials',
          builder: (_, __) =>
              const StudentShell(child: TutorialsBrowseScreen()),
        ),
        GoRoute(
          path: '/student/profile',
          builder: (_, __) => const StudentShell(
              child: student_profile.StudentProfileScreen()),
        ),

        // Student game routes (no shell)
        GoRoute(
          path: '/student/games/codelingo',
          builder: (_, __) => const CodeLingoScreen(),
        ),
        GoRoute(
          path: '/student/games/code-quest',
          builder: (_, __) => const CodeQuestScreen(),
        ),
        GoRoute(
          path: '/student/games/code-relay',
          builder: (_, __) => const CodeRelayScreen(),
        ),
        GoRoute(
          path: '/student/games/maths-challenge',
          builder: (_, __) => const MathsChallengeScreen(),
        ),
        GoRoute(
          path: '/student/games/maze-mage',
          builder: (_, __) => const MazeMageScreen(),
        ),
        GoRoute(
          path: '/student/games/quiz/join',
          builder: (_, __) => const QuizJoinScreen(),
        ),
        GoRoute(
          path: '/student/games/tug-of-code/join',
          builder: (_, __) => const TugJoinScreen(),
        ),

        // Instructor shell tabs
        GoRoute(
          path: '/instructor/host',
          builder: (_, __) =>
              const InstructorShell(child: HostDashboard()),
        ),
        GoRoute(
          path: '/instructor/tutorials',
          builder: (_, __) =>
              const InstructorShell(child: TutorialsManageScreen()),
        ),
        GoRoute(
          path: '/instructor/profile',
          builder: (_, __) => const InstructorShell(
              child: instructor_profile.InstructorProfileScreen()),
        ),

        // Instructor game routes (no shell)
        GoRoute(
          path: '/instructor/quiz/host',
          builder: (_, __) => const QuizHostScreen(),
        ),
        GoRoute(
          path: '/instructor/tug-of-code/create',
          builder: (_, __) => const TugCreateScreen(),
        ),
      ],
      errorBuilder: (context, state) => Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline,
                  size: 64, color: AppTheme.error),
              const SizedBox(height: 12),
              Text('Page not found: ${state.uri}'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => context.go('/'),
                child: const Text('Go home'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AuthListenable extends ChangeNotifier {
  _AuthListenable(this.ref) {
    ref.listen<AuthState>(authStateProvider, (_, __) => notifyListeners());
  }
  final Ref ref;
}

final routerProvider =
    Provider<GoRouter>((ref) => AppRouter.create(ref));
