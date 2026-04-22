import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/instructor_auth.dart';
import '../../shared/models/message.dart';

// ---------------------------------------------------------------------------
// Unauthenticated Dio pointed at the web API (messages endpoint is open)
// ---------------------------------------------------------------------------
Dio _apiDio() {
  final base = dotenv.env['INSTRUCTOR_API_URL'] ?? 'http://localhost:3000';
  return Dio(BaseOptions(baseUrl: base));
}

/// Messages state
class MessagesState {
  final List<Conversation> conversations;
  final bool isLoading;
  final String? error;

  const MessagesState({
    this.conversations = const [],
    this.isLoading = false,
    this.error,
  });

  MessagesState copyWith({
    List<Conversation>? conversations,
    bool? isLoading,
    String? error,
  }) {
    return MessagesState(
      conversations: conversations ?? this.conversations,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Messages notifier
class MessagesNotifier extends StateNotifier<MessagesState> {
  MessagesNotifier() : super(const MessagesState());

  /// Fetch all conversations for current instructor via API
  Future<void> fetchConversations(String instructorId) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final email = await InstructorAuth.instance.getInstructorEmail();
      if (email == null || email.isEmpty) {
        throw Exception('Instructor email not found — please log in again');
      }

      final dio = _apiDio();
      final response = await dio.get(
        '/api/messages',
        queryParameters: {
          'user_email': email,
          'user_type': 'instructor',
        },
      );

      final rawConversations =
          response.data['conversations'] as List? ?? [];

      final conversations = rawConversations.map((conv) {
        final studentEmail = conv['studentEmail'] as String? ?? '';
        final messages = (conv['messages'] as List? ?? [])
            .map((m) => Message.fromJson(m as Map<String, dynamic>))
            .toList();
        final lastMsg = messages.isNotEmpty ? messages.last : null;
        final unreadCount = conv['unreadCount'] as int? ?? 0;

        return Conversation(
          id: studentEmail,
          otherUserId: studentEmail,
          otherUserName: studentEmail.split('@').first,
          lastMessage: lastMsg,
          unreadCount: unreadCount,
          lastActivity: lastMsg?.createdAt ?? DateTime.now(),
        );
      }).toList();

      conversations.sort((a, b) => b.lastActivity.compareTo(a.lastActivity));
      state = state.copyWith(conversations: conversations, isLoading: false);
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  /// Fetch messages for a specific student conversation via API
  Future<List<Message>> getMessages(String studentEmail) async {
    try {
      final instructorEmail =
          await InstructorAuth.instance.getInstructorEmail() ?? '';

      final dio = _apiDio();
      final response = await dio.get(
        '/api/messages',
        queryParameters: {
          'user_email': instructorEmail,
          'user_type': 'instructor',
          'student_email': studentEmail,
        },
      );

      // The API returns conversations; find the one for this student
      final rawConversations =
          response.data['conversations'] as List? ?? [];

      for (final conv in rawConversations) {
        if ((conv['studentEmail'] as String?) == studentEmail) {
          return (conv['messages'] as List? ?? [])
              .map((m) => Message.fromJson(m as Map<String, dynamic>))
              .toList();
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Send a message via API
  Future<void> sendMessage({
    required String studentEmail,
    required String content,
    String senderType = 'instructor',
  }) async {
    try {
      final instructorId = Message.currentUserId ?? '';
      final dio = _apiDio();

      await dio.post('/api/messages', data: {
        'student_email': studentEmail,
        'instructor_id': instructorId,
        'message': content,
        'sender_type': senderType,
      });
    } catch (e) {
      state = state.copyWith(error: e.toString());
      rethrow;
    }
  }

  /// Mark messages from a student as read via API
  Future<void> markAsRead(String studentEmail) async {
    try {
      final instructorId = Message.currentUserId ?? '';
      final dio = _apiDio();

      await dio.patch('/api/messages', data: {
        'student_email': studentEmail,
        'instructor_id': instructorId,
        'sender_type': 'student',
      });
    } catch (e) {
      // Silent fail — not critical
    }
  }

  @override
  void dispose() {
    super.dispose();
  }
}

/// Messages provider
final messagesProvider =
    StateNotifierProvider<MessagesNotifier, MessagesState>((ref) {
  return MessagesNotifier();
});

/// Chat messages provider for a specific student conversation
class ChatMessagesNotifier extends StateNotifier<List<Message>> {
  Timer? _pollingTimer;
  final String _studentEmail;

  ChatMessagesNotifier(this._studentEmail) : super([]) {
    _loadMessages();
  }

  Future<void> _loadMessages() async {
    try {
      final instructorEmail =
          await InstructorAuth.instance.getInstructorEmail() ?? '';

      final dio = _apiDio();
      final response = await dio.get(
        '/api/messages',
        queryParameters: {
          'user_email': instructorEmail,
          'user_type': 'instructor',
        },
      );

      final rawConversations =
          response.data['conversations'] as List? ?? [];

      for (final conv in rawConversations) {
        if ((conv['studentEmail'] as String?) == _studentEmail) {
          final messages = (conv['messages'] as List? ?? [])
              .map((m) => Message.fromJson(m as Map<String, dynamic>))
              .toList();
          // Sort ascending for chat display
          messages.sort((a, b) => a.createdAt.compareTo(b.createdAt));
          state = messages;
          return;
        }
      }
      state = [];
    } catch (e) {
      state = [];
    }
  }

  Future<void> refresh() => _loadMessages();

  @override
  void dispose() {
    _pollingTimer?.cancel();
    super.dispose();
  }
}

/// Create chat messages provider (keyed by studentEmail)
final chatMessagesProvider =
    StateNotifierProvider.family<ChatMessagesNotifier, List<Message>, String>(
        (ref, studentEmail) {
  return ChatMessagesNotifier(studentEmail);
});
