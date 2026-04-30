import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';

/// Instructor authentication service
///
/// Handles custom JWT authentication via the Next.js API endpoint
class InstructorAuth {
  InstructorAuth._();
  static InstructorAuth? _instance;
  static InstructorAuth get instance => _instance ??= InstructorAuth._();

  final _storage = const FlutterSecureStorage();
  final _dio = Dio();

  // Storage keys
  static const String _tokenKey = 'instructor_token';
  static const String _instructorIdKey = 'instructor_id';
  static const String _instructorNameKey = 'instructor_name';
  static const String _instructorEmailKey = 'instructor_email';

  /// Sign in with email and password
  ///
  /// Makes POST request to /api/instructor/simple-auth
  /// Returns instructor data on success, throws [DioException] on failure
  Future<InstructorData> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      final apiUrl = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
      final response = await _dio.post(
        '$apiUrl/api/instructor/simple-auth',
        data: {
          'email': email,
          'password': password,
        },
        options: Options(
          validateStatus: (status) => status != null && status < 500,
        ),
      );

      if (response.statusCode == 200) {
        final token = response.data['token'] as String?;
        final instructorId = response.data['instructor']['id'] as String?;
        final instructorName = response.data['instructor']['name'] as String?;

        if (token == null || instructorId == null || instructorName == null) {
          throw Exception('Invalid response format from server');
        }

        // Store credentials securely
        await _storage.write(key: _tokenKey, value: token);
        await _storage.write(key: _instructorIdKey, value: instructorId);
        await _storage.write(key: _instructorNameKey, value: instructorName);
        await _storage.write(key: _instructorEmailKey, value: email);

        return InstructorData(
          id: instructorId,
          name: instructorName,
          email: email,
          token: token,
        );
      } else {
        final errorMessage = response.data['error'] ?? 'Authentication failed';
        throw Exception(errorMessage);
      }
    } on DioException catch (e) {
      if (e.type == DioExceptionType.connectionError ||
          e.type == DioExceptionType.connectionTimeout) {
        throw Exception('Connection failed. Please check your internet connection.');
      }
      throw Exception(e.message ?? 'Authentication failed');
    }
  }

  /// Sign out current instructor
  Future<void> signOut() async {
    await _storage.delete(key: _tokenKey);
    await _storage.delete(key: _instructorIdKey);
    await _storage.delete(key: _instructorNameKey);
    await _storage.delete(key: _instructorEmailKey);
  }

  /// Get stored instructor token
  Future<String?> getToken() async {
    return await _storage.read(key: _tokenKey);
  }

  /// Get stored instructor ID
  Future<String?> getInstructorId() async {
    return await _storage.read(key: _instructorIdKey);
  }

  /// Get stored instructor name
  Future<String?> getInstructorName() async {
    return await _storage.read(key: _instructorNameKey);
  }

  /// Get stored instructor email
  Future<String?> getInstructorEmail() async {
    return await _storage.read(key: _instructorEmailKey);
  }

  /// Check if instructor is signed in
  Future<bool> isSignedIn() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }

  /// Get instructor data if signed in
  Future<InstructorData?> getCurrentInstructor() async {
    final token = await getToken();
    final id = await getInstructorId();
    final name = await getInstructorName();
    final email = await getInstructorEmail();

    if (token == null || id == null || name == null) {
      return null;
    }

    return InstructorData(
      id: id,
      name: name,
      email: email ?? '',
      token: token,
    );
  }

  /// Create Dio instance with auth headers
  ///
  /// Use this for authenticated API calls
  Future<Dio> createAuthDio() async {
    final token = await getToken();
    if (token == null) {
      throw Exception('Not authenticated');
    }

    final authDio = Dio();
    authDio.options.headers['Authorization'] = 'Bearer $token';
    return authDio;
  }

  /// Create Dio instance with auth headers and base URL from env
  ///
  /// Use this for all instructor API calls that need the base URL
  Future<Dio> createAuthDioWithBase() async {
    final token = await getToken();
    if (token == null) {
      throw Exception('Not authenticated');
    }

    final apiUrl = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
    final authDio = Dio(BaseOptions(baseUrl: apiUrl));
    authDio.options.headers['Authorization'] = 'Bearer $token';
    return authDio;
  }
}

/// Instructor data model
class InstructorData {
  final String id;
  final String name;
  final String email;
  final String token;

  InstructorData({
    required this.id,
    required this.name,
    required this.email,
    required this.token,
  });

  @override
  String toString() => 'InstructorData(id: $id, name: $name, email: $email)';
}
