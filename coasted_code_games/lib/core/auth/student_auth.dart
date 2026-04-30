import 'package:supabase_flutter/supabase_flutter.dart';
import '../supabase/client.dart';

/// Student authentication service
///
/// Wraps Supabase Auth for student email/password authentication
class StudentAuth {
  StudentAuth._();
  static StudentAuth? _instance;
  static StudentAuth get instance => _instance ??= StudentAuth._();

  final _auth = SupabaseClientWrapper.auth;

  /// Sign in with email and password
  ///
  /// Returns [AuthResponse] on success, throws [AuthException] on failure
  Future<AuthResponse> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _auth.signInWithPassword(
        email: email,
        password: password,
      );
      return response;
    } on AuthException catch (e) {
      throw AuthException(e.message, statusCode: e.statusCode);
    }
  }

  /// Sign up with email and password
  ///
  /// Returns [AuthResponse] on success, throws [AuthException] on failure
  Future<AuthResponse> signUpWithEmail({
    required String email,
    required String password,
    required String displayName,
  }) async {
    try {
      final response = await _auth.signUp(
        email: email,
        password: password,
        data: {'display_name': displayName},
      );
      return response;
    } on AuthException catch (e) {
      throw AuthException(e.message, statusCode: e.statusCode);
    }
  }

  /// Sign out current student
  Future<void> signOut() async {
    await _auth.signOut();
  }

  /// Get current authenticated user
  User? get currentUser => _auth.currentUser;

  /// Check if user is signed in
  bool get isSignedIn => _auth.currentSession != null;

  /// Get current session
  Session? get currentSession => _auth.currentSession;

  /// Stream auth state changes
  Stream<AuthState> get authStateChanges => _auth.onAuthStateChange;

  /// Send password reset email
  Future<void> resetPassword(String email) async {
    await _auth.resetPasswordForEmail(email);
  }

  /// Update user display name
  Future<void> updateDisplayName(String displayName) async {
    await _auth.updateUser(UserAttributes(data: {'display_name': displayName}));
  }

  /// Update user password
  Future<void> updatePassword(String newPassword) async {
    await _auth.updateUser(UserAttributes(password: newPassword));
  }
}
