/// Assignment model
class Assignment {
  final String id;
  final String title;
  final String description;
  final String? instructions;
  final String courseId;
  final DateTime dueDate;
  final int points;
  final String? ageGroup;
  final List<dynamic> attachments;
  final DateTime createdAt;

  Assignment({
    required this.id,
    required this.title,
    required this.description,
    this.instructions,
    required this.courseId,
    required this.dueDate,
    required this.points,
    this.ageGroup,
    required this.attachments,
    required this.createdAt,
  });

  factory Assignment.fromJson(Map<String, dynamic> json) {
    return Assignment(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String? ?? '',
      instructions: json['instructions'] as String?,
      courseId: json['course_id'] as String? ?? 'General',
      dueDate: DateTime.parse(json['due_date'] as String),
      points: json['points'] as int? ?? 100,
      ageGroup: json['age_group'] as String?,
      attachments: json['attachments'] as List<dynamic>? ?? [],
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }
}

/// Assignment submission model
class AssignmentSubmission {
  final String id;
  final String assignmentId;
  final String studentEmail;
  final String? text;
  final List<dynamic>? files;
  final String status; // pending, submitted, graded
  final int? earnedPoints;
  final String? feedback;
  final DateTime? submittedDate;
  final DateTime? gradedDate;

  AssignmentSubmission({
    required this.id,
    required this.assignmentId,
    required this.studentEmail,
    this.text,
    this.files,
    required this.status,
    this.earnedPoints,
    this.feedback,
    this.submittedDate,
    this.gradedDate,
  });

  factory AssignmentSubmission.fromJson(Map<String, dynamic> json) {
    return AssignmentSubmission(
      id: json['id'] as String,
      assignmentId: json['assignment_id'] as String,
      studentEmail: json['student_email'] as String,
      text: json['text'] as String?,
      files: json['files'] as List<dynamic>?,
      status: json['status'] as String? ?? 'pending',
      earnedPoints: json['earned_points'] as int?,
      feedback: json['feedback'] as String?,
      submittedDate: json['submitted_date'] != null
          ? DateTime.parse(json['submitted_date'] as String)
          : null,
      gradedDate: json['graded_date'] != null
          ? DateTime.parse(json['graded_date'] as String)
          : null,
    );
  }
}

/// Assignment with submission status combined
class AssignmentWithStatus {
  final Assignment assignment;
  final AssignmentSubmission? submission;
  final String? instructorName;

  AssignmentWithStatus({
    required this.assignment,
    this.submission,
    this.instructorName,
  });

  String get status {
    if (submission != null) {
      if (submission!.earnedPoints != null) return 'graded';
      return 'submitted';
    }
    if (DateTime.now().isAfter(assignment.dueDate)) return 'overdue';
    return 'pending';
  }

  int? get earnedPoints => submission?.earnedPoints;
}
