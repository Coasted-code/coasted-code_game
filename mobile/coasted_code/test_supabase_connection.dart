import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';

Future<void> main() async {
  print('🔍 Testing Supabase Connection...\n');

  // Load environment variables
  try {
    await dotenv.load(fileName: '.env');
    print('✅ .env file loaded successfully');
  } catch (e) {
    print('❌ Failed to load .env file: $e');
    return;
  }

  // Check environment variables
  final supabaseUrl = dotenv.env['SUPABASE_URL'];
  final supabaseAnonKey = dotenv.env['SUPABASE_ANON_KEY'];

  print('\n📋 Environment Variables:');
  print('   SUPABASE_URL: ${supabaseUrl ?? "NOT FOUND"}');
  print('   SUPABASE_ANON_KEY: ${supabaseAnonKey != null ? "${supabaseAnonKey.substring(0, 20)}..." : "NOT FOUND"}');

  if (supabaseUrl == null || supabaseAnonKey == null) {
    print('\n❌ Missing required environment variables');
    return;
  }

  // Initialize Supabase
  try {
    await Supabase.initialize(
      url: supabaseUrl,
      anonKey: supabaseAnonKey,
    );
    print('\n✅ Supabase initialized successfully');
  } catch (e) {
    print('\n❌ Failed to initialize Supabase: $e');
    return;
  }

  // Test connection by checking auth state
  try {
    final auth = Supabase.instance.client.auth;
    final currentSession = auth.currentSession;
    print('\n🔐 Auth State:');
    print('   Current Session: ${currentSession != null ? "Active" : "None"}');
    print('   Current User: ${auth.currentUser?.email ?? "None"}');
  } catch (e) {
    print('\n❌ Failed to check auth state: $e');
    return;
  }

  // Test database connection (simple query)
  try {
    print('\n🗄️ Testing database connection...');
    final response = await Supabase.instance.client
        .from('instructors')
        .select('id, email, name')
        .limit(1);

    print('✅ Database connection successful');
    print('   Found ${response.length} instructor record(s)');

    if (response.isNotEmpty) {
      final instructor = response.first;
      print('   Sample record: ${instructor['email']}');
    }
  } catch (e) {
    print('❌ Database connection failed: $e');
    return;
  }

  print('\n🎉 All Supabase connections working correctly!');
  print('   - ✅ Environment variables loaded');
  print('   - ✅ Supabase client initialized');
  print('   - ✅ Auth system accessible');
  print('   - ✅ Database connection working');
}
