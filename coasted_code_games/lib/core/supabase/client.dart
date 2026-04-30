import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Supabase client wrapper
///
/// Initialize this in main.dart before runApp():
/// ```dart
/// await Supabase.initialize(
///   url: dotenv.get('SUPABASE_URL'),
///   anonKey: dotenv.get('SUPABASE_ANON_KEY'),
/// );
/// ```
class SupabaseClientWrapper {
  SupabaseClientWrapper._();

  static SupabaseClientWrapper? _instance;
  static SupabaseClientWrapper get instance => _instance ??= SupabaseClientWrapper._();

  /// Get the Supabase client instance
  static dynamic get client => Supabase.instance.client;

  /// Convenience getter for auth
  static GoTrueClient get auth => Supabase.instance.client.auth;

  /// Convenience getter for realtime channels
  static RealtimeChannel channel(String name) => Supabase.instance.client.channel(name);

  /// Check if user is authenticated (student)
  bool get isAuthenticated => auth.currentSession != null;

  /// Get current user ID
  String? get currentUserId => auth.currentUser?.id;

  /// Get current user email
  String? get currentUserEmail => auth.currentUser?.email;
}
