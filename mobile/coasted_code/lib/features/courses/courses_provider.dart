import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/auth/auth_state.dart';
import '../../shared/models/course.dart';

/// Courses state
class CoursesState {
  final List<Course> courses;
  final List<CourseWithProgress> enrolledCourses;
  final bool isLoading;
  final String? error;

  const CoursesState({
    this.courses = const [],
    this.enrolledCourses = const [],
    this.isLoading = false,
    this.error,
  });

  CoursesState copyWith({
    List<Course>? courses,
    List<CourseWithProgress>? enrolledCourses,
    bool? isLoading,
    String? error,
  }) {
    return CoursesState(
      courses: courses ?? this.courses,
      enrolledCourses: enrolledCourses ?? this.enrolledCourses,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Courses notifier
class CoursesNotifier extends StateNotifier<CoursesState> {
  final SupabaseClient _supabase;

  CoursesNotifier(this._supabase) : super(const CoursesState());

  /// Fetch all published courses
  Future<void> fetchCourses({String? ageGroup}) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final query = _supabase
          .from('courses')
          .select('*')
          .eq('status', 'active')
          .order('created_at', ascending: false);

      final response = await query;
      final List<dynamic> data = response as List<dynamic>;

      final courses = data
          .map((json) => Course.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(courses: courses, isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Fetch student's enrolled courses with progress
  Future<void> fetchEnrolledCourses(String userId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Fetch progress records for this user
      final progressResponse = await _supabase
          .from('progress')
          .select('*')
          .eq('user_id', userId)
          .order('last_accessed', ascending: false);

      final List<dynamic> progressData = progressResponse as List<dynamic>;

      // Get unique course IDs
      final courseIds = progressData
          .map((p) => p['course_id'] as String)
          .toSet()
          .toList();

      // Fetch all active courses and filter in Dart
      List<Course> allCourses = [];
      final coursesResponse = await _supabase
          .from('courses')
          .select('*')
          .eq('status', 'active')
          .order('created_at', ascending: false);

      final List<dynamic> coursesData = coursesResponse as List<dynamic>;
      allCourses = coursesData
          .map((json) => Course.fromJson(json as Map<String, dynamic>))
          .toList();

      // Filter to only enrolled courses
      final courses = allCourses.where((c) => courseIds.contains(c.id)).toList();

      // Combine courses with progress
      final enrolledCourses = progressData.map((progressJson) {
        final progress = CourseProgress.fromJson(progressJson);
        final course = courses.firstWhere(
          (c) => c.id == progress.courseId,
          orElse: () => Course(
            id: '',
            title: 'Unknown Course',
            description: '',
            modules: <dynamic>[],
            status: 'active',
            createdAt: DateTime.now(),
          ),
        );
        return CourseWithProgress(course: course, progress: progress);
      }).toList();

      state = state.copyWith(enrolledCourses: enrolledCourses, isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Search courses
  List<Course> searchCourses(String query) {
    if (query.isEmpty) return state.courses;

    final lowerQuery = query.toLowerCase();
    return state.courses.where((course) {
      return course.title.toLowerCase().contains(lowerQuery) ||
          course.description.toLowerCase().contains(lowerQuery) ||
          (course.category?.toLowerCase().contains(lowerQuery) ?? false);
    }).toList();
  }

  /// Filter courses by category
  List<Course> filterByCategory(String category) {
    if (category == 'all') return state.courses;

    return state.courses.where((course) {
      return course.category?.toLowerCase() == category.toLowerCase();
    }).toList();
  }
}

/// Courses provider
final coursesProvider =
    StateNotifierProvider<CoursesNotifier, CoursesState>((ref) {
  final supabase = Supabase.instance.client;
  return CoursesNotifier(supabase);
});

/// Current user's ID provider (for fetching enrolled courses)
final currentUserIdProvider = Provider<String?>((ref) {
  final authState = ref.watch(authStateProvider);
  return authState.userId;
});
