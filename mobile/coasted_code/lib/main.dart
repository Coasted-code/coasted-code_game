import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:go_router/go_router.dart';

import 'core/router/router.dart';
import 'core/theme/app_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Load environment variables
  await dotenv.load(fileName: ".env");

  // Initialize Supabase with deep link handling
  await Supabase.initialize(
    url: dotenv.env['SUPABASE_URL'] ?? '',
    anonKey: dotenv.env['SUPABASE_ANON_KEY'] ?? '',
    debug: true,
  );

  runApp(
    const ProviderScope(
      child: CoastedCodeApp(),
    ),
  );
}

class CoastedCodeApp extends ConsumerStatefulWidget {
  const CoastedCodeApp({super.key});

  @override
  ConsumerState<CoastedCodeApp> createState() => _CoastedCodeAppState();
}

class _CoastedCodeAppState extends ConsumerState<CoastedCodeApp> {
  @override
  void initState() {
    super.initState();
    _setupAuthListener();
  }

  void _setupAuthListener() {
    // Listen for auth state changes (including password reset flow)
    Supabase.instance.client.auth.onAuthStateChange.listen((data) {
      final event = data.event;

      // When user clicks password reset link in email
      if (event == AuthChangeEvent.passwordRecovery) {
        // Navigate to update password screen
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted) {
            context.go('/student/auth/update-password');
          }
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final router = ref.watch(routerProvider);

    return MaterialApp.router(
      title: 'Coasted Code',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.dark, // Default to dark theme like web app
      routerConfig: router,
    );
  }
}
