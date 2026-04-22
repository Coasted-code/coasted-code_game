import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/schedule_card.dart';
import '../../shared/widgets/loading_shimmer.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/app_widgets.dart';
import '../schedule/schedule_provider.dart';

class ScheduleListScreen extends ConsumerStatefulWidget {
  const ScheduleListScreen({super.key});

  @override
  ConsumerState<ScheduleListScreen> createState() =>
      _ScheduleListScreenState();
}

class _ScheduleListScreenState extends ConsumerState<ScheduleListScreen> {
  final RefreshController _refreshController = RefreshController();
  String _selectedFilter = 'all';

  @override
  void initState() {
    super.initState();
    Future.microtask(() {
      ref.read(scheduleProvider.notifier).fetchSchedule();
    });
  }

  @override
  void dispose() {
    _refreshController.dispose();
    super.dispose();
  }

  void _onRefresh() async {
    await ref.read(scheduleProvider.notifier).fetchSchedule();
    _refreshController.refreshCompleted();
  }

  @override
  Widget build(BuildContext context) {
    final scheduleState = ref.watch(scheduleProvider);

    // Filter classes
    List<dynamic> displayedClasses = scheduleState.classes;

    if (_selectedFilter != 'all') {
      displayedClasses =
          ref.read(scheduleProvider.notifier).filterByTimeRange(_selectedFilter);
    }

    // Group by date
    final groupedClasses = _groupClassesByDate(displayedClasses);

    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withValues(alpha: 0.3),
        ),
        child: Column(
          children: [
            // Filter chips
            _buildFilterChips(),

            // Schedule list
            Expanded(
              child: scheduleState.isLoading
                  ? _buildLoadingList()
                  : scheduleState.error != null
                      ? _buildError(scheduleState.error!)
                      : displayedClasses.isEmpty
                          ? _buildEmpty()
                          : _buildScheduleList(groupedClasses),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChips() {
    final filters = [
      {'key': 'all', 'label': 'All'},
      {'key': 'today', 'label': 'Today'},
      {'key': 'week', 'label': 'This Week'},
    ];

    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
      height: 50,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: filters.length,
        itemBuilder: (context, index) {
          final filter = filters[index] as Map<String, dynamic>;
          final key = filter['key'] as String;
          final label = filter['label'] as String;
          final isSelected = _selectedFilter == key;

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: FilterChip(
              label: Text(
                label,
                style: TextStyle(
                  color: isSelected ? Colors.white : AppTheme.primaryColor,
                  fontWeight: FontWeight.w600,
                  fontSize: 12,
                ),
              ),
              selected: isSelected,
              onSelected: (selected) {
                setState(() => _selectedFilter = key);
              },
              backgroundColor: AppTheme.primaryColor.withValues(alpha: 0.1),
              selectedColor: AppTheme.primaryColor,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              side: BorderSide(
                  color: AppTheme.primaryColor.withValues(alpha: 0.3)),
            ),
          );
        },
      ),
    );
  }

  Widget _buildScheduleList(Map<String, List<dynamic>> groupedClasses) {
    return SmartRefresher(
      controller: _refreshController,
      onRefresh: _onRefresh,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: groupedClasses.keys.length,
        itemBuilder: (context, index) {
          final date = groupedClasses.keys.elementAt(index);
          final classes = groupedClasses[date]!;

          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Date header
              if (groupedClasses.keys.length > 1)
                Padding(
                  padding: const EdgeInsets.fromLTRB(0, 12, 0, 8),
                  child: Text(
                    date,
                    style: TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),

              // Classes for this date
              ...classes.map((classItem) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: ScheduleCard(
                    title: classItem.title,
                    description: classItem.description,
                    startTime: classItem.startTime,
                    endTime: classItem.endTime,
                    instructorName: classItem.instructor?.name,
                    meetingLink: classItem.meetingLink,
                    ageGroup: classItem.ageGroup,
                    onTap: () {
                      // TODO: Show class detail modal
                      showSuccess(context, 'Class details coming soon!');
                    },
                  ),
                );
              }).toList(),
            ],
          );
        },
      ),
    );
  }

  Widget _buildLoadingList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: 5,
      itemBuilder: (context, index) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: ScheduleCardShimmer(),
        );
      },
    );
  }

  Widget _buildEmpty() {
    return const EmptySchedule();
  }

  Widget _buildError(String error) {
    return EmptyError(
      error: error,
      onRetry: () => ref.read(scheduleProvider.notifier).fetchSchedule(),
    );
  }

  Map<String, List<dynamic>> _groupClassesByDate(List<dynamic> classes) {
    final grouped = <String, List<dynamic>>{};

    for (final classItem in classes) {
      final date = _formatDate(classItem.startTime);
      if (!grouped.containsKey(date)) {
        grouped[date] = [];
      }
      grouped[date]!.add(classItem);
    }

    return grouped;
  }

  String _formatDate(DateTime dateTime) {
    final now = DateTime.now();
    const today = 'Today';
    const tomorrow = 'Tomorrow';

    if (dateTime.year == now.year &&
        dateTime.month == now.month &&
        dateTime.day == now.day) {
      return today;
    }

    final tomorrowDate = now.add(const Duration(days: 1));
    if (dateTime.year == tomorrowDate.year &&
        dateTime.month == tomorrowDate.month &&
        dateTime.day == tomorrowDate.day) {
      return tomorrow;
    }

    return dateTime.day.toString().padLeft(2, '0');
  }
}
