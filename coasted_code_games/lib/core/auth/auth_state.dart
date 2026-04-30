import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../shared/models/profile.dart';
import 'auth_service.dart';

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
  }) =>
      AuthState(
        role: role ?? this.role,
        isLoading: isLoading ?? this.isLoading,
        error: error,
        userId: userId ?? this.userId,
        userName: userName ?? this.userName,
        userEmail: userEmail ?? this.userEmail,
      );

  bool get isAuthenticated => role != UserRole.none;
  bool get isStudent => role == UserRole.student;
  bool get isInstructor => role == UserRole.instructor;
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(const AuthState(role: UserRole.none)) {
    _init();
  }

  Future<void> _init() async {
    state = state.copyWith(isLoading: true);
    try {
      if (!AuthService.instance.isSignedIn) {
        state = const AuthState(role: UserRole.none);
        return;
      }
      final p = await AuthService.instance.fetchCurrentProfile();
      if (p == null) {
        state = const AuthState(role: UserRole.none);
        return;
      }
      state = AuthState(
        role: p.role,
        userId: p.id,
        userName: p.displayName,
        userEmail: p.email,
      );
    } catch (e) {
      state = AuthState(role: UserRole.none, error: e.toString());
    }
  }

  Future<void> signIn({
    required String email,
    required String password,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      await AuthService.instance.signIn(email: email, password: password);
      final p = await AuthService.instance.fetchCurrentProfile();
      if (p == null) {
        throw Exception('Profile not found');
      }
      state = AuthState(
        role: p.role,
        userId: p.id,
        userName: p.displayName,
        userEmail: p.email,
      );
    } catch (e) {
      state = AuthState(role: UserRole.none, error: e.toString());
      rethrow;
    }
  }

  Future<void> signUp({
    required String email,
    required String password,
    required String displayName,
    required UserRole role,
  }) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      await AuthService.instance.signUp(
        email: email,
        password: password,
        displayName: displayName,
        role: role,
      );
      final user = AuthService.instance.currentUser;
      state = AuthState(
        role: role,
        userId: user?.id,
        userName: displayName,
        userEmail: email,
      );
    } catch (e) {
      state = AuthState(role: UserRole.none, error: e.toString());
      rethrow;
    }
  }

  Future<void> signOut() async {
    await AuthService.instance.signOut();
    state = const AuthState(role: UserRole.none);
  }

  Future<void> resetPassword(String email) async {
    await AuthService.instance.resetPassword(email);
  }

  void clearError() => state = state.copyWith(error: null);
}

final authStateProvider =
    StateNotifierProvider<AuthNotifier, AuthState>((ref) => AuthNotifier());

final currentUserIdProvider =
    Provider<String?>((ref) => ref.watch(authStateProvider).userId);
final currentUserNameProvider =
    Provider<String?>((ref) => ref.watch(authStateProvider).userName);
final isStudentProvider =
    Provider<bool>((ref) => ref.watch(authStateProvider).isStudent);
final isInstructorProvider =
    Provider<bool>((ref) => ref.watch(authStateProvider).isInstructor);
