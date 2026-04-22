import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'student_auth.dart';
import 'instructor_auth.dart';

/// User role enum
enum UserRole {
  student,
  instructor,
  none,
}

/// Authentication state model
class AuthState {
  final UserRole role;
  final bool isLoading;
  final String? error;
  final String? userId;
  final String? userName;
  final String? userEmail;

  const AuthState({
    required this.role,
    this.isLoading = false,
    this.error,
    this.userId,
    this.userName,
    this.userEmail,
  });

  AuthState copyWith({
    UserRole? role,
    bool? isLoading,
    String? error,
    String? userId,
    String? userName,
    String? userEmail,
  }) {
    return AuthState(
      role: role ?? this.role,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userEmail: userEmail ?? this.userEmail,
    );
  }

  /// Check if any user is authenticated
  bool get isAuthenticated => role != UserRole.none;

  /// Check if student is authenticated
  bool get isStudent => role == UserRole.student;

  /// Check if instructor is authenticated
  bool get isInstructor => role == UserRole.instructor;
}

/// Authentication state notifier
///
/// Manages authentication state for both students and instructors
class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(const AuthState(role: UserRole.none)) {
    _initAuth();
  }

  /// Initialize auth state by checking for existing sessions
  Future<void> _initAuth() async {
    state = state.copyWith(isLoading: true);

    try {
      // Check for student session
      final studentAuth = StudentAuth.instance;
      if (studentAuth.isSignedIn) {
        final user = studentAuth.currentUser;
        state = AuthState(
          role: UserRole.student,
          userId: user?.id,
          userName: user?.userMetadata?['display_name'] ?? user?.email,
        );
        return;
      }

      // Check for instructor session
      final instructorAuth = InstructorAuth.instance;
      final isInstructor = await instructorAuth.isSignedIn();
      if (isInstructor) {
        final instructor = await instructorAuth.getCurrentInstructor();
        if (instructor != null) {
          state = AuthState(
            role: UserRole.instructor,
            userId: instructor.id,
            userName: instructor.name,
            userEmail: instructor.email,
          );
          return;
        }
      }

      // No session found
      state = const AuthState(role: UserRole.none);
    } catch (e) {
      state = AuthState(
        role: UserRole.none,
        error: e.toString(),
      );
    }
  }

  /// Sign in as student
  Future<void> signInStudent({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final studentAuth = StudentAuth.instance;
      final response = await studentAuth.signInWithEmail(
        email: email,
        password: password,
      );

      final user = response.user;
      state = AuthState(
        role: UserRole.student,
        userId: user?.id,
        userName: user?.userMetadata?['display_name'] ?? user?.email,
      );
    } catch (e) {
      state = AuthState(
        role: UserRole.none,
        error: e.toString(),
      );
      rethrow;
    }
  }

  /// Sign up as student
  Future<void> signUpStudent({
    required String email,
    required String password,
    required String displayName,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final studentAuth = StudentAuth.instance;
      final response = await studentAuth.signUpWithEmail(
        email: email,
        password: password,
        displayName: displayName,
      );

      final user = response.user;
      state = AuthState(
        role: UserRole.student,
        userId: user?.id,
        userName: displayName,
      );
    } catch (e) {
      state = AuthState(
        role: UserRole.none,
        error: e.toString(),
      );
      rethrow;
    }
  }

  /// Sign in as instructor
  Future<void> signInInstructor({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final instructorAuth = InstructorAuth.instance;
      final instructor = await instructorAuth.signInWithEmail(
        email: email,
        password: password,
      );

      state = AuthState(
        role: UserRole.instructor,
        userId: instructor.id,
        userName: instructor.name,
        userEmail: instructor.email,
      );
    } catch (e) {
      state = AuthState(
        role: UserRole.none,
        error: e.toString(),
      );
      rethrow;
    }
  }

  /// Sign out
  Future<void> signOut() async {
    state = state.copyWith(isLoading: true);

    try {
      if (state.isStudent) {
        await StudentAuth.instance.signOut();
      } else if (state.isInstructor) {
        await InstructorAuth.instance.signOut();
      }

      state = const AuthState(role: UserRole.none);
    } catch (e) {
      state = state.copyWith(
        error: e.toString(),
        isLoading: false,
      );
      rethrow;
    }
  }

  /// Clear error
  void clearError() {
    state = state.copyWith(error: null);
  }

  /// Reset password for student
  Future<void> resetPassword(String email) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final studentAuth = StudentAuth.instance;
      await studentAuth.resetPassword(email);
      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(
        error: e.toString(),
        isLoading: false,
      );
      rethrow;
    }
  }
}

/// Providers

/// Auth state provider
final authStateProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});

/// Current user role provider
final userRoleProvider = Provider<UserRole>((ref) {
  return ref.watch(authStateProvider).role;
});

/// Is authenticated provider
final isAuthenticatedProvider = Provider<bool>((ref) {
  return ref.watch(authStateProvider).isAuthenticated;
});

/// Is student provider
final isStudentProvider = Provider<bool>((ref) {
  return ref.watch(authStateProvider).isStudent;
});

/// Is instructor provider
final isInstructorProvider = Provider<bool>((ref) {
  return ref.watch(authStateProvider).isInstructor;
});

/// Current user ID provider
final currentUserIdProvider = Provider<String?>((ref) {
  return ref.watch(authStateProvider).userId;
});

/// Current user name provider
final currentUserNameProvider = Provider<String?>((ref) {
  return ref.watch(authStateProvider).userName;
});
