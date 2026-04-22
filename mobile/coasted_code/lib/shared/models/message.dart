/// Message model for student-instructor communication
class Message {
  final String id;
  final String studentEmail;
  final String instructorId;
  final String content;
  final String senderType; // 'student' | 'instructor'
  final bool isRead;
  final DateTime createdAt;

  Message({
    required this.id,
    required this.studentEmail,
    required this.instructorId,
    required this.content,
    required this.senderType,
    required this.isRead,
    required this.createdAt,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'] as String,
      studentEmail: json['student_email'] as String,
      instructorId: json['instructor_id'] as String? ?? '',
      content: json['message'] as String,
      senderType: json['sender_type'] as String? ?? 'student',
      isRead: json['read'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'student_email': studentEmail,
      'instructor_id': instructorId,
      'message': content,
      'sender_type': senderType,
      'read': isRead,
    };
  }

  bool get isFromMe => senderType == currentUserType;

  static String? currentUserId;
  static String currentUserType = 'instructor'; // 'instructor' or 'student'
}

/// Conversation model for message threads
class Conversation {
  final String id;
  final String otherUserId; // studentEmail for instructor view
  final String otherUserName;
  final String? otherUserAvatar;
  final Message? lastMessage;
  final int unreadCount;
  final DateTime lastActivity;

  Conversation({
    required this.id,
    required this.otherUserId,
    required this.otherUserName,
    this.otherUserAvatar,
    this.lastMessage,
    required this.unreadCount,
    required this.lastActivity,
  });

  String get lastMessagePreview {
    if (lastMessage == null) return 'No messages yet';
    final text = lastMessage!.content;
    if (text.length > 35) {
      return '${text.substring(0, 35)}...';
    }
    return text;
  }

  String get formattedTime {
    final now = DateTime.now();
    final difference = now.difference(lastActivity);

    if (difference.inMinutes < 1) {
      return 'now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h';
    } else {
      return '${lastActivity.day}/${lastActivity.month}';
    }
  }
}
