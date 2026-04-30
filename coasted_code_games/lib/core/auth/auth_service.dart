import 'package:supabase_flutter/supabase_flutter.dart';
import '../../shared/models/profile.dart';

/// Single Supabase auth service for both students and instructors.
/// Role lives in the `profiles` table (not in auth metadata).
class AuthService {
  AuthService._();
  static final AuthService instance = AuthService._();

  SupabaseClient get _sb => Supabase.instance.client;

  User? get currentUser => _sb.auth.currentUser;
  bool get isSignedIn => currentUser != null;

  Future<AuthResponse> signIn({
    required String email,
    required String password,
  }) {
    return _sb.auth.signInWithPassword(email: email, password: password);
  }

  /// Sign up + insert profile row with role.
  Future<AuthResponse> signUp({
    required String email,
    required String password,
    required String displayName,
    required UserRole role,
  }) async {
    final res = await _sb.auth.signUp(
      email: email,
      password: password,
      data: {'display_name': displayName, 'role': roleToString(role)},
    );
    final user = res.user;
    if (user != null) {
      await _sb.from('profiles').upsert({
        'id': user.id,
        'email': email,
        'display_name': displayName,
        'role': roleToString(role),
      });
    }
    return res;
  }

  Future<void> signOut() => _sb.auth.signOut();

  Future<void> resetPassword(String email) {
    return _sb.auth.resetPasswordForEmail(email);
  }

  /// Fetch profile (with role) for currently signed-in user.
  Future<Profile?> fetchCurrentProfile() async {
    final user = currentUser;
    if (user == null) return null;
    final row = await _sb
        .from('profiles')
        .select()
        .eq('id', user.id)
        .maybeSingle();
    if (row == null) return null;
    return Profile.fromMap(row);
  }
}
