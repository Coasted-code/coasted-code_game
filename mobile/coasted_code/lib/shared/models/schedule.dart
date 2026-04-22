/// Scheduled class model
class ScheduledClass {
  final String id;
  final String title;
  final String? description;
  final DateTime startTime;
  final DateTime endTime;
  final String eventType;
  final String? ageGroup;
  final int? maxStudents;
  final String? meetingLink;
  final bool isRecurring;
  final InstructorInfo? instructor;

  ScheduledClass({
    required this.id,
    required this.title,
    this.description,
    required this.startTime,
    required this.endTime,
    required this.eventType,
    this.ageGroup,
    this.maxStudents,
    this.meetingLink,
    required this.isRecurring,
    this.instructor,
  });

  factory ScheduledClass.fromJson(Map<String, dynamic> json) {
    return ScheduledClass(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String?,
      startTime: DateTime.parse(json['start_time'] as String),
      endTime: DateTime.parse(json['end_time'] as String),
      eventType: json['event_type'] as String? ?? 'class',
      ageGroup: json['age_group'] as String?,
      maxStudents: json['max_students'] as int?,
      meetingLink: json['meeting_link'] as String?,
      isRecurring: json['is_recurring'] as bool? ?? false,
      instructor: json['instructor'] != null
          ? InstructorInfo.fromJson(json['instructor'] as Map<String, dynamic>)
          : null,
    );
  }

  String get duration {
    final minutes = endTime.difference(startTime).inMinutes;
    if (minutes >= 60) {
      final hours = minutes ~/ 60;
      final mins = minutes % 60;
      return mins > 0 ? '${hours}h ${mins}m' : '${hours}h';
    }
    return '${minutes}m';
  }

  bool get isPast => endTime.isBefore(DateTime.now());
  bool get isToday {
    final now = DateTime.now();
    return startTime.year == now.year &&
        startTime.month == now.month &&
        startTime.day == now.day;
  }
}

/// Instructor info model
class InstructorInfo {
  final String name;
  final String? bio;
  final List<String>? specialization;

  InstructorInfo({
    required this.name,
    this.bio,
    this.specialization,
  });

  factory InstructorInfo.fromJson(Map<String, dynamic> json) {
    return InstructorInfo(
      name: json['name'] as String? ?? 'Instructor',
      bio: json['bio'] as String?,
      specialization: json['specialization'] as List<String>?,
    );
  }
}
