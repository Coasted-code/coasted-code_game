import 'package:supabase_flutter/supabase_flutter.dart';

/// Course model
class Course {
  final String id;
  final String title;
  final String description;
  final String? instructor;
  final String? category;
  final String? level;
  final String? duration;
  final List<dynamic> modules;
  final String? imageUrl;
  final int? price;
  final String status;
  final DateTime createdAt;

  Course({
    required this.id,
    required this.title,
    required this.description,
    this.instructor,
    this.category,
    this.level,
    this.duration,
    required this.modules,
    this.imageUrl,
    this.price,
    required this.status,
    required this.createdAt,
  });

  factory Course.fromJson(Map<String, dynamic> json) {
    return Course(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String? ?? '',
      instructor: json['instructor'] as String?,
      category: json['category'] as String?,
      level: json['level'] as String?,
      duration: json['duration'] as String?,
      modules: json['modules'] as List<dynamic>? ?? [],
      imageUrl: json['image_url'] as String?,
      price: json['price'] as int?,
      status: json['status'] as String? ?? 'active',
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'instructor': instructor,
      'category': category,
      'level': level,
      'duration': duration,
      'modules': modules,
      'image_url': imageUrl,
      'price': price,
      'status': status,
      'created_at': createdAt.toIso8601String(),
    };
  }
}

/// Course progress model
class CourseProgress {
  final String id;
  final String userId;
  final String courseId;
  final int completionPercentage;
  final DateTime lastAccessed;
  final List<dynamic> completedLessons;
  final Map<String, dynamic> quizScores;

  CourseProgress({
    required this.id,
    required this.userId,
    required this.courseId,
    required this.completionPercentage,
    required this.lastAccessed,
    required this.completedLessons,
    required this.quizScores,
  });

  factory CourseProgress.fromJson(Map<String, dynamic> json) {
    return CourseProgress(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      courseId: json['course_id'] as String,
      completionPercentage: json['completion_percentage'] as int? ?? 0,
      lastAccessed: DateTime.parse(json['last_accessed'] as String),
      completedLessons: json['completed_lessons'] as List<dynamic>? ?? [],
      quizScores: json['quiz_scores'] as Map<String, dynamic>? ?? {},
    );
  }
}

/// Course with progress combined
class CourseWithProgress {
  final Course course;
  final CourseProgress? progress;

  CourseWithProgress({
    required this.course,
    this.progress,
  });

  double get progressPercent {
    return progress?.completionPercentage.toDouble() ?? 0.0;
  }

  bool get isEnrolled => progress != null;
}
