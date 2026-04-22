import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../auth/auth_state.dart';
import '../theme/app_theme.dart';
import '../../features/auth/student_login_screen.dart';
import '../../features/auth/forgot_password_screen.dart';
import '../../features/auth/check_email_screen.dart';
import '../../features/auth/update_password_screen.dart';
import '../../features/auth/instructor_login_screen.dart';
import '../../features/dashboard/instructor_dashboard.dart';
import '../../features/student/student_shell.dart';
import '../../features/games/games_home_screen.dart';
import '../../features/games/codelingo/codelingo_screen.dart';
import '../../features/games/code_quest/code_quest_screen.dart';
import '../../features/games/code_relay/code_relay_screen.dart';
import '../../features/games/maths_challenge/maths_challenge_screen.dart';
import '../../features/games/tug_of_code/tug_join_screen.dart';
import '../../features/games/tug_of_code/tug_create_screen.dart';
import '../../features/games/coasted_quiz/quiz_join_screen.dart';
import '../../features/games/coasted_quiz/quiz_host_screen.dart';
import '../../features/courses/courses_list_screen.dart';
import '../../features/assignments/assignments_list_screen.dart';
import '../../features/schedule/schedule_list_screen.dart';
import '../../features/profile/profile_screen.dart';
import '../../features/instructor/instructor_students_screen.dart';
import '../../features/instructor/instructor_courses_screen.dart';
import '../../features/instructor/instructor_assignments_screen.dart';
import '../../features/instructor/instructor_projects_screen.dart';
import '../../features/instructor/instructor_announcements_screen.dart';
import '../../features/instructor/instructor_reports_screen.dart';
import '../../features/instructor/instructor_schedule_screen.dart';
import '../../features/instructor/instructor_profile_screen.dart';
import '../../features/messages/student_messages_screen.dart';
import '../../features/messages/chat_screen.dart';
import '../../features/instructor/instructor_shell.dart';

// Role selection screen
class RoleSelectScreen extends StatelessWidget {
  const RoleSelectScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 24),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: AppTheme.backgroundCard.withValues(alpha: 0.6),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: Colors.white.withValues(alpha: 0.1),
                        width: 1,
                      ),
                    ),
                    child: Image.asset(
                      'assets/images/coasted_logo.png',
                      width: 80,
                      height: 80,
                      fit: BoxFit.contain,
                    ),
                  ),
                  const SizedBox(height: 24),
                  Text(
                    'Coasted Code',
                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                      color: AppTheme.textPrimary,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Learn programming through interactive games',
                    style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                      color: AppTheme.textSecondary,
                    ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 48),
                  _buildRoleButton(
                    context: context,
                    icon: '🎮',
                    title: 'Student',
                    description: 'Play games and learn',
                    onTap: () => context.push('/student/login'),
                    color: AppTheme.primaryColor,
                  ),
                  const SizedBox(height: 16),
                  _buildRoleButton(
                    context: context,
                    icon: '🏫',
                    title: 'Instructor',
                    description: 'Host games and manage',
                    onTap: () => context.push('/instructor/login'),
                    color: AppTheme.accentPurple,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildRoleButton({
    required BuildContext context,
    required String icon,
    required String title,
    required String description,
    required VoidCallback onTap,
    required Color color,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withValues(alpha: 0.6),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: Colors.white.withValues(alpha: 0.1),
            width: 1,
          ),
        ),
        child: Row(
          children: [
            Text(icon, style: const TextStyle(fontSize: 40)),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: color,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    description,
                    style: const TextStyle(
                      fontSize: 14,
                      color: AppTheme.textSecondary,
                    ),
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

/// Router configuration with role-based guards
class AppRouter {
  AppRouter._();

  static GoRouter createRouter(Ref ref) {
    return GoRouter(
      initialLocation: '/',
      redirect: (BuildContext context, GoRouterState state) {
        final authState = ref.read(authStateProvider);
        final isAuthenticated = authState.isAuthenticated;
        final isStudent = authState.isStudent;
        final isInstructor = authState.isInstructor;
        final isGuest = !isAuthenticated;

        // Get current location
        final location = state.uri.toString();

        // Public routes (including auth flow)
        final publicRoutes = [
          '/',
          '/student/login',
          '/student/auth/forgot-password',
          '/student/auth/check-email',
          '/student/auth/update-password',
          '/instructor/login',
        ];

        if (publicRoutes.any((route) => location == route || location.startsWith(route))) {
          // If already authenticated, redirect to appropriate dashboard
          if (isStudent && location == '/student/login') {
            return '/student/games';
          }
          if (isInstructor && location == '/instructor/login') {
            return '/instructor/dashboard';
          }
          return null; // Allow access
        }

        // Student routes - require student authentication
        if (location.startsWith('/student')) {
          if (isGuest || isInstructor) {
            return '/student/login';
          }
          return null;
        }

        // Instructor routes - require instructor authentication
        if (location.startsWith('/instructor')) {
          if (isGuest || isStudent) {
            return '/instructor/login';
          }
          return null;
        }

        // Default redirect for authenticated users
        if (isAuthenticated) {
          if (isStudent) {
            return '/student/games';
          }
          if (isInstructor) {
            return '/instructor/dashboard';
          }
        }

        // Default redirect for unauthenticated users
        return '/';
      },

      routes: [
        // Role selection / home
        GoRoute(
          path: '/',
          name: 'home',
          builder: (context, state) => const RoleSelectScreen(),
        ),

        // Student login
        GoRoute(
          path: '/student/login',
          name: 'student_login',
          builder: (context, state) => const StudentLoginScreen(),
        ),

        // Student password reset flow
        GoRoute(
          path: '/student/auth/forgot-password',
          name: 'forgot_password',
          builder: (context, state) => const ForgotPasswordScreen(),
        ),
        GoRoute(
          path: '/student/auth/check-email',
          name: 'check_email',
          builder: (context, state) {
            final email = state.extra as String? ?? '';
            return CheckEmailScreen(email: email);
          },
        ),
        GoRoute(
          path: '/student/auth/update-password',
          name: 'update_password',
          builder: (context, state) => const UpdatePasswordScreen(),
        ),

        // ============== STUDENT PORTAL (with shell) ==============
        // Note: These routes use a shared shell layout (bottom nav)
        // Individual games don't show bottom nav, other tabs do

        // Games tab (individual game routes)
        GoRoute(
          path: '/student/games/codelingo',
          name: 'codelingo',
          builder: (context, state) => const CodeLingoScreen(),
        ),
        GoRoute(
          path: '/student/games/code-quest',
          name: 'code_quest',
          builder: (context, state) => const CodeQuestScreen(),
        ),
        GoRoute(
          path: '/student/games/code-relay',
          name: 'code_relay',
          builder: (context, state) => const CodeRelayScreen(),
        ),
        GoRoute(
          path: '/student/games/maths-challenge',
          name: 'maths_challenge',
          builder: (context, state) => const MathsChallengeScreen(),
        ),
        GoRoute(
          path: '/student/games/quiz/join',
          name: 'quiz_join',
          builder: (context, state) => const QuizJoinScreen(),
        ),
        GoRoute(
          path: '/student/games/tug-of-code/join',
          name: 'tug_join',
          builder: (context, state) => const TugJoinScreen(),
        ),

        // Student portal main tabs (with bottom nav shell)
        // We wrap each in a way that the shell provides bottom nav
        GoRoute(
          path: '/student/games',
          name: 'student_games',
          builder: (context, state) => const StudentShell(child: GamesHomeScreen()),
        ),
        GoRoute(
          path: '/student/courses',
          name: 'student_courses',
          builder: (context, state) => const StudentShell(child: CoursesListScreen()),
        ),
        GoRoute(
          path: '/student/assignments',
          name: 'student_assignments',
          builder: (context, state) => const StudentShell(child: AssignmentsListScreen()),
        ),
        GoRoute(
          path: '/student/schedule',
          name: 'student_schedule',
          builder: (context, state) => const StudentShell(child: ScheduleListScreen()),
        ),
        GoRoute(
          path: '/student/profile',
          name: 'student_profile',
          builder: (context, state) => const StudentShell(child: ProfileScreen()),
        ),
        GoRoute(
          path: '/student/messages',
          name: 'student_messages',
          builder: (context, state) => const StudentShell(child: StudentMessagesScreen()),
        ),
        GoRoute(
          path: '/student/messages/chat/:userId',
          name: 'student_chat',
          builder: (context, state) {
            final userId = state.pathParameters['userId'] ?? '';
            return ChatScreen(otherUserId: userId);
          },
        ),

        // ============== INSTRUCTOR ROUTES ==============
        GoRoute(
          path: '/instructor/login',
          name: 'instructor_login',
          builder: (context, state) => const InstructorLoginScreen(),
        ),

        // Instructor portal main tabs (with bottom nav shell)
        GoRoute(
          path: '/instructor/dashboard',
          name: 'instructor_dashboard',
          builder: (context, state) =>
              const InstructorShell(child: InstructorDashboard()),
        ),
        GoRoute(
          path: '/instructor/students',
          name: 'instructor_students',
          builder: (context, state) =>
              const InstructorShell(child: InstructorStudentsScreen()),
        ),
        GoRoute(
          path: '/instructor/courses',
          name: 'instructor_courses',
          builder: (context, state) =>
              const InstructorShell(child: InstructorCoursesScreen()),
        ),
        GoRoute(
          path: '/instructor/assignments',
          name: 'instructor_assignments',
          builder: (context, state) =>
              const InstructorShell(child: InstructorAssignmentsScreen()),
        ),
        GoRoute(
          path: '/instructor/reports',
          name: 'instructor_reports',
          builder: (context, state) =>
              const InstructorShell(child: InstructorReportsScreen()),
        ),
        GoRoute(
          path: '/instructor/projects',
          name: 'instructor_projects',
          builder: (context, state) =>
              const InstructorShell(child: InstructorProjectsScreen()),
        ),
        GoRoute(
          path: '/instructor/announcements',
          name: 'instructor_announcements',
          builder: (context, state) =>
              const InstructorShell(child: InstructorAnnouncementsScreen()),
        ),
        GoRoute(
          path: '/instructor/schedule',
          name: 'instructor_schedule',
          builder: (context, state) =>
              const InstructorShell(child: InstructorScheduleScreen()),
        ),
        GoRoute(
          path: '/instructor/profile',
          name: 'instructor_profile',
          builder: (context, state) =>
              const InstructorShell(child: InstructorProfileScreen()),
        ),
        GoRoute(
          path: '/instructor/messages',
          name: 'instructor_messages',
          builder: (context, state) =>
              const InstructorShell(child: StudentMessagesScreen()),
        ),

        // Instructor games (full screen, no bottom nav)
        GoRoute(
          path: '/instructor/quiz/host',
          name: 'quiz_host',
          builder: (context, state) => const QuizHostScreen(),
        ),
        GoRoute(
          path: '/instructor/tug-of-code/create',
          name: 'tug_create',
          builder: (context, state) => const TugCreateScreen(),
        ),

        // Chat screen (full screen, no bottom nav)
        GoRoute(
          path: '/instructor/messages/chat/:userId',
          name: 'instructor_chat',
          builder: (context, state) {
            final userId = state.pathParameters['userId'] ?? '';
            return ChatScreen(otherUserId: userId);
          },
        ),
      ],

      errorBuilder: (context, state) => Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: AppTheme.error),
              const SizedBox(height: 16),
              Text(
                'Page not found',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 8),
              Text(
                'Invalid route: ${state.uri}',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => context.go('/'),
                child: const Text('Go Home'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Router provider
final routerProvider = Provider<GoRouter>((ref) {
  return AppRouter.createRouter(ref);
});
