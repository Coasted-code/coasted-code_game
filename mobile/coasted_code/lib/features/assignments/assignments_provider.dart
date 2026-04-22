import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/auth/auth_state.dart';
import '../../shared/models/assignment.dart';

/// Assignments state
class AssignmentsState {
  final List<AssignmentWithStatus> assignments;
  final bool isLoading;
  final String? error;

  const AssignmentsState({
    this.assignments = const [],
    this.isLoading = false,
    this.error,
  });

  AssignmentsState copyWith({
    List<AssignmentWithStatus>? assignments,
    bool? isLoading,
    String? error,
  }) {
    return AssignmentsState(
      assignments: assignments ?? this.assignments,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Assignments notifier
class AssignmentsNotifier extends StateNotifier<AssignmentsState> {
  final SupabaseClient _supabase;

  AssignmentsNotifier(this._supabase) : super(const AssignmentsState());

  /// Fetch student's assignments
  Future<void> fetchAssignments(String studentEmail, {String? ageGroup}) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      // Fetch assignments - age group filtering done after fetch if needed
      final response = await _supabase
          .from('assignments')
          .select('*')
          .order('due_date', ascending: true);
      final List<dynamic> data = response as List<dynamic>;

      // Fetch student's submissions
      final submissionsResponse = await _supabase
          .from('assignment_submissions')
          .select('*')
          .eq('student_email', studentEmail);

      final List<dynamic> submissionsData = submissionsResponse as List<dynamic>;

      // Combine assignments with submissions
      final assignments = data.map((json) {
        final assignment = Assignment.fromJson(json as Map<String, dynamic>);
        final submission = submissionsData.firstWhere(
          (s) => s['assignment_id'] == assignment.id,
          orElse: () => null,
        );

        return AssignmentWithStatus(
          assignment: assignment,
          submission: submission != null
              ? AssignmentSubmission.fromJson(submission)
              : null,
        );
      }).toList();

      state = state.copyWith(assignments: assignments, isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Submit assignment
  Future<void> submitAssignment({
    required String assignmentId,
    required String studentEmail,
    required String text,
    List<String>? files,
  }) async {
    try {
      await _supabase.from('assignment_submissions').insert({
        'assignment_id': assignmentId,
        'student_email': studentEmail,
        'text': text,
        'files': files ?? [],
        'status': 'submitted',
        'submitted_date': DateTime.now().toIso8601String(),
      });

      // Refresh assignments after submission
      final currentState = state;
      if (currentState.assignments.isNotEmpty) {
        // Get age group from first assignment
        final ageGroup = currentState.assignments.first.assignment.ageGroup;
        await fetchAssignments(studentEmail, ageGroup: ageGroup);
      }
    } catch (e) {
      state = state.copyWith(error: e.toString());
      rethrow;
    }
  }

  /// Filter assignments by status
  List<AssignmentWithStatus> filterByStatus(String status) {
    if (status == 'all') return state.assignments;

    return state.assignments.where((a) => a.status == status).toList();
  }

  /// Search assignments
  List<AssignmentWithStatus> searchAssignments(String query) {
    if (query.isEmpty) return state.assignments;

    final lowerQuery = query.toLowerCase();
    return state.assignments.where((a) {
      return a.assignment.title.toLowerCase().contains(lowerQuery) ||
          a.assignment.courseId.toLowerCase().contains(lowerQuery);
    }).toList();
  }

  /// Get assignment counts by status
  Map<String, int> getStatusCounts() {
    final counts = <String, int>{
      'all': state.assignments.length,
      'pending': 0,
      'submitted': 0,
      'graded': 0,
      'overdue': 0,
    };

    for (final a in state.assignments) {
      counts[a.status] = (counts[a.status] ?? 0) + 1;
    }

    return counts;
  }
}

/// Assignments provider
final assignmentsProvider =
    StateNotifierProvider<AssignmentsNotifier, AssignmentsState>((ref) {
  final supabase = Supabase.instance.client;
  return AssignmentsNotifier(supabase);
});

/// Student email provider
final studentEmailProvider = Provider<String?>((ref) {
  final authState = ref.watch(authStateProvider);
  // Note: You'll need to store email in auth state or fetch from user profile
  // For now, return null
  return null; // TODO: Get from auth state or user profile
});
