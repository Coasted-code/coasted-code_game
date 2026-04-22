import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/auth/instructor_auth.dart';

// ---------------------------------------------------------------------------
// Helper: get an authenticated Dio with the correct base URL
// ---------------------------------------------------------------------------
Future<Dio> _authDio() => InstructorAuth.instance.createAuthDioWithBase();

/// Assignment model
class Assignment {
  final String id;
  final String title;
  final String description;
  final String instructions;
  final String ageGroup;
  final DateTime dueDate;
  final int points;
  final String difficultyLevel;
  final String status;
  final DateTime createdAt;

  Assignment({
    required this.id,
    required this.title,
    required this.description,
    required this.instructions,
    required this.ageGroup,
    required this.dueDate,
    required this.points,
    required this.difficultyLevel,
    this.status = 'active',
    required this.createdAt,
  });

  factory Assignment.fromJson(Map<String, dynamic> json) {
    return Assignment(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      description: json['description'] as String? ?? '',
      instructions: json['instructions'] as String? ?? '',
      ageGroup: json['age_group'] as String? ?? '',
      dueDate: DateTime.parse(json['due_date'] as String? ?? DateTime.now().toIso8601String()),
      points: json['points'] as int? ?? 0,
      difficultyLevel: json['difficulty_level'] as String? ?? '',
      status: json['status'] as String? ?? 'active',
      createdAt: DateTime.parse(json['created_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Assignment submission model
class AssignmentSubmission {
  final String id;
  final String assignmentId;
  final String studentEmail;
  final String? studentName;
  final String? content;
  final String? fileUrl;
  final int? score;
  final String? feedback;
  final String status;
  final DateTime? gradedAt;
  final DateTime submittedAt;

  AssignmentSubmission({
    required this.id,
    required this.assignmentId,
    required this.studentEmail,
    this.studentName,
    this.content,
    this.fileUrl,
    this.score,
    this.feedback,
    this.status = 'submitted',
    this.gradedAt,
    required this.submittedAt,
  });

  factory AssignmentSubmission.fromJson(Map<String, dynamic> json) {
    return AssignmentSubmission(
      id: json['id'] as String? ?? '',
      assignmentId: json['assignment_id'] as String? ?? '',
      studentEmail: json['student_email'] as String? ?? '',
      studentName: json['student_name'] as String?,
      content: json['content'] as String?,
      fileUrl: json['file_url'] as String?,
      score: json['score'] as int?,
      feedback: json['feedback'] as String?,
      status: json['status'] as String? ?? 'submitted',
      gradedAt: json['graded_at'] != null
          ? DateTime.parse(json['graded_at'] as String)
          : null,
      submittedAt: DateTime.parse(json['submitted_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Instructor assignments state
class InstructorAssignmentsState {
  final List<Assignment> assignments;
  final Map<String, List<AssignmentSubmission>> submissions;
  final bool isLoading;
  final String? error;

  const InstructorAssignmentsState({
    this.assignments = const [],
    this.submissions = const {},
    this.isLoading = false,
    this.error,
  });

  InstructorAssignmentsState copyWith({
    List<Assignment>? assignments,
    Map<String, List<AssignmentSubmission>>? submissions,
    bool? isLoading,
    String? error,
  }) {
    return InstructorAssignmentsState(
      assignments: assignments ?? this.assignments,
      submissions: submissions ?? this.submissions,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Instructor assignments notifier
class InstructorAssignmentsNotifier extends StateNotifier<InstructorAssignmentsState> {
  InstructorAssignmentsNotifier() : super(const InstructorAssignmentsState());

  /// Fetch assignments for instructor via API
  Future<void> fetchAssignments(String instructorId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      final response = await dio.get('/api/instructor/assignments');
      final list = response.data['assignments'] as List? ?? [];

      final assignments = list
          .map((json) => Assignment.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(assignments: assignments, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Create assignment via API
  Future<void> createAssignment(Map<String, dynamic> data) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.post('/api/instructor/assignments', data: data);
      // Refresh — instructorId not needed, API uses token
      await fetchAssignments('');
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Fetch submissions for an assignment via API
  Future<List<AssignmentSubmission>> fetchSubmissions(String assignmentId) async {
    try {
      final dio = await _authDio();
      final response = await dio.get(
        '/api/instructor/assignments/submissions',
        queryParameters: {'assignment_id': assignmentId},
      );
      final list = response.data['submissions'] as List? ?? [];

      final submissions = list
          .map((json) => AssignmentSubmission.fromJson(json as Map<String, dynamic>))
          .toList();

      final newSubmissions = Map<String, List<AssignmentSubmission>>.from(state.submissions);
      newSubmissions[assignmentId] = submissions;
      state = state.copyWith(submissions: newSubmissions);

      return submissions;
    } catch (e) {
      return [];
    }
  }

  /// Grade submission via API (no auth required by endpoint)
  Future<void> gradeSubmission(String submissionId, int score, String feedback) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.post('/api/instructor/assignments/grade', data: {
        'submission_id': submissionId,
        'grade': score,
        'feedback': feedback,
      });
      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Refresh assignments
  Future<void> refresh() async {
    await fetchAssignments('');
  }
}

/// Instructor assignments provider
final instructorAssignmentsProvider =
    StateNotifierProvider<InstructorAssignmentsNotifier, InstructorAssignmentsState>((ref) {
  return InstructorAssignmentsNotifier();
});

/// Project model
class Project {
  final String id;
  final String title;
  final String description;
  final String instructions;
  final String ageGroup;
  final DateTime dueDate;
  final int maxScore;
  final String status;
  final DateTime createdAt;

  Project({
    required this.id,
    required this.title,
    required this.description,
    required this.instructions,
    required this.ageGroup,
    required this.dueDate,
    required this.maxScore,
    this.status = 'active',
    required this.createdAt,
  });

  factory Project.fromJson(Map<String, dynamic> json) {
    return Project(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      description: json['description'] as String? ?? '',
      instructions: json['instructions'] as String? ?? '',
      ageGroup: json['age_group'] as String? ?? '',
      dueDate: DateTime.parse(json['due_date'] as String? ?? DateTime.now().toIso8601String()),
      maxScore: json['max_score'] as int? ?? 100,
      status: json['status'] as String? ?? 'active',
      createdAt: DateTime.parse(json['created_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Project submission model
class ProjectSubmission {
  final String id;
  final String projectId;
  final String studentEmail;
  final String? studentName;
  final String? repoUrl;
  final String? liveUrl;
  final int? score;
  final String? feedback;
  final String status;
  final DateTime? gradedAt;
  final DateTime submittedAt;

  ProjectSubmission({
    required this.id,
    required this.projectId,
    required this.studentEmail,
    this.studentName,
    this.repoUrl,
    this.liveUrl,
    this.score,
    this.feedback,
    this.status = 'submitted',
    this.gradedAt,
    required this.submittedAt,
  });

  factory ProjectSubmission.fromJson(Map<String, dynamic> json) {
    return ProjectSubmission(
      id: json['id'] as String? ?? '',
      projectId: json['project_id'] as String? ?? '',
      studentEmail: json['student_email'] as String? ?? '',
      studentName: json['student_name'] as String?,
      repoUrl: json['repo_url'] as String?,
      liveUrl: json['live_url'] as String?,
      score: json['score'] as int?,
      feedback: json['feedback'] as String?,
      status: json['status'] as String? ?? 'submitted',
      gradedAt: json['graded_at'] != null
          ? DateTime.parse(json['graded_at'] as String)
          : null,
      submittedAt: DateTime.parse(json['submitted_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Instructor projects state
class InstructorProjectsState {
  final List<Project> projects;
  final Map<String, List<ProjectSubmission>> submissions;
  final bool isLoading;
  final String? error;

  const InstructorProjectsState({
    this.projects = const [],
    this.submissions = const {},
    this.isLoading = false,
    this.error,
  });

  InstructorProjectsState copyWith({
    List<Project>? projects,
    Map<String, List<ProjectSubmission>>? submissions,
    bool? isLoading,
    String? error,
  }) {
    return InstructorProjectsState(
      projects: projects ?? this.projects,
      submissions: submissions ?? this.submissions,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Instructor projects notifier
class InstructorProjectsNotifier extends StateNotifier<InstructorProjectsState> {
  InstructorProjectsNotifier() : super(const InstructorProjectsState());

  /// Fetch projects for instructor via API
  Future<void> fetchProjects(String instructorId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      final response = await dio.get('/api/instructor/projects');
      final list = response.data['projects'] as List? ?? [];

      final projects = list
          .map((json) => Project.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(projects: projects, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Create project via API
  Future<void> createProject(Map<String, dynamic> data) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.post('/api/instructor/projects', data: data);
      await fetchProjects('');
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Fetch submissions for a project via API
  Future<List<ProjectSubmission>> fetchSubmissions(String projectId) async {
    try {
      final dio = await _authDio();
      final response = await dio.get(
        '/api/instructor/projects/submissions',
        queryParameters: {'project_id': projectId},
      );
      final list = response.data['submissions'] as List? ?? [];

      final submissions = list
          .map((json) => ProjectSubmission.fromJson(json as Map<String, dynamic>))
          .toList();

      final newSubmissions = Map<String, List<ProjectSubmission>>.from(state.submissions);
      newSubmissions[projectId] = submissions;
      state = state.copyWith(submissions: newSubmissions);

      return submissions;
    } catch (e) {
      return [];
    }
  }

  /// Grade submission via API
  Future<void> gradeSubmission(String submissionId, int score, String feedback) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.post('/api/instructor/projects/grade', data: {
        'submission_id': submissionId,
        'grade': score,
        'feedback': feedback,
      });
      state = state.copyWith(isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Refresh projects
  Future<void> refresh() async {
    await fetchProjects('');
  }
}

/// Instructor projects provider
final instructorProjectsProvider =
    StateNotifierProvider<InstructorProjectsNotifier, InstructorProjectsState>((ref) {
  return InstructorProjectsNotifier();
});

/// Announcement model
class Announcement {
  final String id;
  final String title;
  final String content;
  final String targetAudience;
  final bool isPinned;
  final String authorId;
  final DateTime createdAt;

  Announcement({
    required this.id,
    required this.title,
    required this.content,
    required this.targetAudience,
    this.isPinned = false,
    required this.authorId,
    required this.createdAt,
  });

  factory Announcement.fromJson(Map<String, dynamic> json) {
    return Announcement(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      content: json['content'] as String? ?? '',
      targetAudience: json['target_audience'] as String? ?? 'everyone',
      isPinned: json['is_pinned'] as bool? ?? false,
      authorId: json['author_id'] as String? ?? '',
      createdAt: DateTime.parse(json['created_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Instructor announcements state
class InstructorAnnouncementsState {
  final List<Announcement> announcements;
  final bool isLoading;
  final String? error;

  const InstructorAnnouncementsState({
    this.announcements = const [],
    this.isLoading = false,
    this.error,
  });

  InstructorAnnouncementsState copyWith({
    List<Announcement>? announcements,
    bool? isLoading,
    String? error,
  }) {
    return InstructorAnnouncementsState(
      announcements: announcements ?? this.announcements,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }

  List<Announcement> get pinnedAnnouncements {
    return announcements.where((a) => a.isPinned).toList()
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  List<Announcement> get regularAnnouncements {
    return announcements.where((a) => !a.isPinned).toList()
      ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }
}

/// Instructor announcements notifier
class InstructorAnnouncementsNotifier extends StateNotifier<InstructorAnnouncementsState> {
  final SupabaseClient _supabase;
  String? _instructorId;

  InstructorAnnouncementsNotifier(this._supabase) : super(const InstructorAnnouncementsState());

  /// Fetch announcements
  Future<void> fetchAnnouncements() async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final response = await _supabase
          .from('announcements')
          .select('*')
          .order('is_pinned', ascending: false)
          .order('created_at', ascending: false);

      final announcements = (response as List)
          .map((json) => Announcement.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(announcements: announcements, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Create announcement
  Future<void> createAnnouncement({
    required String title,
    required String content,
    required String targetAudience,
    bool isPinned = false,
    String? instructorId,
  }) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final authorId = instructorId ?? _instructorId ?? '';

      await _supabase.from('announcements').insert({
        'title': title,
        'content': content,
        'target_audience': targetAudience,
        'is_pinned': isPinned,
        'author_id': authorId,
      });

      await fetchAnnouncements();
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Set instructor ID
  void setInstructorId(String instructorId) {
    _instructorId = instructorId;
  }

  /// Refresh announcements
  Future<void> refresh() async {
    await fetchAnnouncements();
  }
}

/// Instructor announcements provider
final instructorAnnouncementsProvider =
    StateNotifierProvider<InstructorAnnouncementsNotifier, InstructorAnnouncementsState>((ref) {
  final supabase = Supabase.instance.client;
  return InstructorAnnouncementsNotifier(supabase);
});

/// Course model
class CourseItem {
  final String id;
  final String title;
  final String description;
  final String status;
  final String category;
  final String level;
  final String ageGroup;
  final int enrollmentCount;
  final String? imageUrl;

  CourseItem({
    required this.id,
    required this.title,
    required this.description,
    required this.status,
    required this.category,
    required this.level,
    required this.ageGroup,
    this.enrollmentCount = 0,
    this.imageUrl,
  });

  factory CourseItem.fromJson(Map<String, dynamic> json) {
    return CourseItem(
      id: json['id'] as String? ?? '',
      title: json['title'] as String? ?? '',
      description: json['description'] as String? ?? '',
      status: json['status'] as String? ?? 'draft',
      category: json['category'] as String? ?? '',
      level: json['level'] as String? ?? '',
      ageGroup: json['age_group'] as String? ?? '',
      enrollmentCount: json['enrollment_count'] as int? ?? 0,
      imageUrl: json['image_url'] as String?,
    );
  }
}

/// Instructor courses state
class InstructorCoursesState {
  final List<CourseItem> courses;
  final bool isLoading;
  final String? error;
  final String searchQuery;

  const InstructorCoursesState({
    this.courses = const [],
    this.isLoading = false,
    this.error,
    this.searchQuery = '',
  });

  InstructorCoursesState copyWith({
    List<CourseItem>? courses,
    bool? isLoading,
    String? error,
    String? searchQuery,
  }) {
    return InstructorCoursesState(
      courses: courses ?? this.courses,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      searchQuery: searchQuery ?? this.searchQuery,
    );
  }

  List<CourseItem> get filteredCourses {
    if (searchQuery.isEmpty) return courses;
    final query = searchQuery.toLowerCase();
    return courses.where((c) =>
      c.title.toLowerCase().contains(query) ||
      c.description.toLowerCase().contains(query)
    ).toList();
  }
}

/// Instructor courses notifier
class InstructorCoursesNotifier extends StateNotifier<InstructorCoursesState> {
  InstructorCoursesNotifier() : super(const InstructorCoursesState());

  /// Fetch courses via authenticated API
  Future<void> fetchCourses() async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      final response = await dio.get('/api/instructor/courses');

      final courses = (response.data['courses'] as List? ?? [])
          .map((json) => CourseItem.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(courses: courses, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Create course
  Future<void> createCourse(Map<String, dynamic> data) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.post('/api/instructor/courses', data: data);
      await fetchCourses();
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Update course
  Future<void> updateCourse(String id, Map<String, dynamic> data) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      await dio.put('/api/instructor/courses/$id', data: data);
      await fetchCourses();
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
      rethrow;
    }
  }

  /// Search courses
  void searchCourses(String query) {
    state = state.copyWith(searchQuery: query);
  }

  /// Refresh courses
  Future<void> refresh() async {
    await fetchCourses();
  }
}

/// Instructor courses provider
final instructorCoursesProvider =
    StateNotifierProvider<InstructorCoursesNotifier, InstructorCoursesState>((ref) {
  return InstructorCoursesNotifier();
});

/// Student model for enrollments
class EnrollmentStudent {
  final String id;
  final String childName;
  final String parentName;
  final String email;
  final String parentEmail;
  final String ageBand;
  final String courseEnrolled;
  final DateTime createdAt;

  EnrollmentStudent({
    required this.id,
    required this.childName,
    required this.parentName,
    required this.email,
    required this.parentEmail,
    required this.ageBand,
    required this.courseEnrolled,
    required this.createdAt,
  });

  factory EnrollmentStudent.fromJson(Map<String, dynamic> json) {
    return EnrollmentStudent(
      id: json['id'] as String,
      childName: json['child_name'] as String? ?? '',
      parentName: json['parent_name'] as String? ?? '',
      email: json['email'] as String? ?? '',
      parentEmail: json['parent_email'] as String? ?? '',
      ageBand: json['age_band'] as String? ?? '',
      courseEnrolled: json['course_enrolled'] as String? ?? '',
      createdAt: DateTime.parse(json['created_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }

  /// Parse from API response (fields differ from DB columns)
  factory EnrollmentStudent.fromApiJson(Map<String, dynamic> json) {
    return EnrollmentStudent(
      id: json['id'] as String? ?? '',
      childName: json['name'] as String? ?? '',
      parentName: '',
      email: json['email'] as String? ?? '',
      parentEmail: '',
      ageBand: json['age_band'] as String? ?? '',
      courseEnrolled: json['course_enrolled'] as String? ?? '',
      createdAt: DateTime.parse(json['joined_at'] as String? ?? DateTime.now().toIso8601String()),
    );
  }
}

/// Instructor students state
class InstructorStudentsState {
  final List<EnrollmentStudent> students;
  final bool isLoading;
  final String? error;
  final String searchQuery;

  const InstructorStudentsState({
    this.students = const [],
    this.isLoading = false,
    this.error,
    this.searchQuery = '',
  });

  InstructorStudentsState copyWith({
    List<EnrollmentStudent>? students,
    bool? isLoading,
    String? error,
    String? searchQuery,
  }) {
    return InstructorStudentsState(
      students: students ?? this.students,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
      searchQuery: searchQuery ?? this.searchQuery,
    );
  }

  List<EnrollmentStudent> get filteredStudents {
    if (searchQuery.isEmpty) return students;
    final query = searchQuery.toLowerCase();
    return students.where((s) =>
      s.childName.toLowerCase().contains(query) ||
      s.email.toLowerCase().contains(query)
    ).toList();
  }
}

/// Instructor students notifier
class InstructorStudentsNotifier extends StateNotifier<InstructorStudentsState> {
  InstructorStudentsNotifier() : super(const InstructorStudentsState());

  /// Fetch all students via API
  Future<void> fetchStudents() async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();
      final response = await dio.get('/api/instructor/students');
      final list = response.data['students'] as List? ?? [];

      final students = list
          .map((json) => EnrollmentStudent.fromApiJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(students: students, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Search students
  void searchStudents(String query) {
    state = state.copyWith(searchQuery: query);
  }

  /// Refresh students
  Future<void> refresh() async {
    await fetchStudents();
  }
}

/// Instructor students provider
final instructorStudentsProvider =
    StateNotifierProvider<InstructorStudentsNotifier, InstructorStudentsState>((ref) {
  return InstructorStudentsNotifier();
});

/// Instructor stats state
class InstructorStatsState {
  final int studentsCount;
  final int coursesCount;
  final int assignmentsCount;
  final int scheduleCount;
  final bool isLoading;
  final String? error;

  const InstructorStatsState({
    this.studentsCount = 0,
    this.coursesCount = 0,
    this.assignmentsCount = 0,
    this.scheduleCount = 0,
    this.isLoading = false,
    this.error,
  });

  InstructorStatsState copyWith({
    int? studentsCount,
    int? coursesCount,
    int? assignmentsCount,
    int? scheduleCount,
    bool? isLoading,
    String? error,
  }) {
    return InstructorStatsState(
      studentsCount: studentsCount ?? this.studentsCount,
      coursesCount: coursesCount ?? this.coursesCount,
      assignmentsCount: assignmentsCount ?? this.assignmentsCount,
      scheduleCount: scheduleCount ?? this.scheduleCount,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Instructor stats notifier
class InstructorStatsNotifier extends StateNotifier<InstructorStatsState> {
  InstructorStatsNotifier() : super(const InstructorStatsState());

  /// Fetch dashboard stats via API endpoints in parallel
  Future<void> fetchStats(String instructorId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final dio = await _authDio();

      final results = await Future.wait([
        _count(dio, '/api/instructor/students', 'students'),
        _count(dio, '/api/instructor/courses', 'courses'),
        _count(dio, '/api/instructor/assignments', 'assignments'),
        _countUpcomingSchedule(dio),
      ]);

      state = InstructorStatsState(
        studentsCount: results[0],
        coursesCount: results[1],
        assignmentsCount: results[2],
        scheduleCount: results[3],
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<int> _count(Dio dio, String path, String key) async {
    try {
      final response = await dio.get(path);
      final list = response.data[key] as List? ?? [];
      return list.length;
    } catch (_) {
      return 0;
    }
  }

  Future<int> _countUpcomingSchedule(Dio dio) async {
    try {
      final response = await dio.get('/api/instructor/schedule');
      final list = response.data['schedule'] as List? ?? [];
      final now = DateTime.now();
      return list.where((s) {
        final start = DateTime.tryParse(s['start_time'] as String? ?? '');
        return start != null && start.isAfter(now);
      }).length;
    } catch (_) {
      return 0;
    }
  }

  /// Refresh stats
  Future<void> refresh() async {
    await fetchStats('');
  }
}

/// Instructor stats provider
final instructorStatsProvider =
    StateNotifierProvider<InstructorStatsNotifier, InstructorStatsState>((ref) {
  return InstructorStatsNotifier();
});
