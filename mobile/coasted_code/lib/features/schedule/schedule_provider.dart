import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../shared/models/schedule.dart';

/// Schedule state
class ScheduleState {
  final List<ScheduledClass> classes;
  final bool isLoading;
  final String? error;

  const ScheduleState({
    this.classes = const [],
    this.isLoading = false,
    this.error,
  });

  ScheduleState copyWith({
    List<ScheduledClass>? classes,
    bool? isLoading,
    String? error,
  }) {
    return ScheduleState(
      classes: classes ?? this.classes,
      isLoading: isLoading ?? this.isLoading,
      error: error ?? this.error,
    );
  }
}

/// Schedule notifier
class ScheduleNotifier extends StateNotifier<ScheduleState> {
  final SupabaseClient _supabase;

  ScheduleNotifier(this._supabase) : super(const ScheduleState());

  /// Fetch student's schedule
  Future<void> fetchSchedule({String? ageGroup}) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      final query = _supabase
          .from('instructor_schedule')
          .select('*, instructor:instructors(*)')
          .gte('start_time', DateTime.now().toIso8601String())
          .order('start_time', ascending: true);

      // Note: Age group filtering would need to be done differently
      // The query chain doesn't support .eq() after select() in this version
      // You might need to apply filter before select or use raw SQL

      final response = await query;
      final List<dynamic> data = response as List<dynamic>;

      final classes = data
          .map((json) => ScheduledClass.fromJson(json as Map<String, dynamic>))
          .toList();

      state = state.copyWith(classes: classes, isLoading: false);
    } catch (e) {
      state = state.copyWith(
        isLoading: false,
        error: e.toString(),
      );
    }
  }

  /// Filter by time range
  List<ScheduledClass> filterByTimeRange(String range) {
    final now = DateTime.now();
    final startOfToday = DateTime(now.year, now.month, now.day);
    final endOfToday = startOfToday.add(const Duration(days: 1));
    final endOfWeek = startOfToday.add(const Duration(days: 7));

    switch (range) {
      case 'today':
        return state.classes.where((c) {
          return c.startTime.isAfter(startOfToday) &&
              c.startTime.isBefore(endOfToday);
        }).toList();
      case 'week':
        return state.classes.where((c) {
          return c.startTime.isAfter(startOfToday) &&
              c.startTime.isBefore(endOfWeek);
        }).toList();
      default:
        return state.classes;
    }
  }

  /// Get upcoming classes (next 3)
  List<ScheduledClass> getUpcomingClasses({int count = 3}) {
    final now = DateTime.now();
    final upcoming = state.classes
        .where((c) => c.startTime.isAfter(now))
        .take(count)
        .toList();
    return upcoming;
  }

  /// Get today's classes
  List<ScheduledClass> getTodayClasses() {
    return filterByTimeRange('today');
  }
}

/// Schedule provider
final scheduleProvider =
    StateNotifierProvider<ScheduleNotifier, ScheduleState>((ref) {
  final supabase = Supabase.instance.client;
  return ScheduleNotifier(supabase);
});
