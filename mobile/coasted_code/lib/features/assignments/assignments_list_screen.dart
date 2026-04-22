import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/assignment_card.dart';
import '../../shared/widgets/loading_shimmer.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/app_widgets.dart';
import '../assignments/assignments_provider.dart';

class AssignmentsListScreen extends ConsumerStatefulWidget {
  const AssignmentsListScreen({super.key});

  @override
  ConsumerState<AssignmentsListScreen> createState() =>
      _AssignmentsListScreenState();
}

class _AssignmentsListScreenState
    extends ConsumerState<AssignmentsListScreen> {
  final RefreshController _refreshController = RefreshController();
  String _selectedStatus = 'all';
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    // Note: We need student email from auth state
    // For now, using a placeholder
    Future.microtask(() {
      final email = 'demo@example.com'; // TODO: Get from auth
      ref.read(assignmentsProvider.notifier).fetchAssignments(email);
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    _refreshController.dispose();
    super.dispose();
  }

  void _onRefresh() async {
    final email = 'demo@example.com'; // TODO: Get from auth
    await ref.read(assignmentsProvider.notifier).fetchAssignments(email);
    _refreshController.refreshCompleted();
  }

  @override
  Widget build(BuildContext context) {
    final assignmentsState = ref.watch(assignmentsProvider);
    final counts = assignmentsState.assignments.isEmpty
        ? {'all': 0, 'pending': 0, 'submitted': 0, 'graded': 0, 'overdue': 0}
        : ref.read(assignmentsProvider.notifier).getStatusCounts();

    // Filter assignments
    List<dynamic> displayedAssignments = assignmentsState.assignments;

    if (_selectedStatus != 'all') {
      displayedAssignments =
          ref.read(assignmentsProvider.notifier).filterByStatus(_selectedStatus);
    }

    if (_searchQuery.isNotEmpty) {
      displayedAssignments =
          ref.read(assignmentsProvider.notifier).searchAssignments(_searchQuery);
    }

    return Scaffold(
      body: Container(
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withValues(alpha: 0.3),
        ),
        child: Column(
          children: [
            // Search bar
            _buildSearchBar(),

            // Status filter chips
            _buildStatusFilters(counts),

            // Assignments list
            Expanded(
              child: assignmentsState.isLoading
                  ? _buildLoadingList()
                  : assignmentsState.error != null
                      ? _buildError(assignmentsState.error!)
                      : displayedAssignments.isEmpty
                          ? _buildEmpty()
                          : _buildAssignmentsList(displayedAssignments),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSearchBar() {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
      child: TextField(
        controller: _searchController,
        decoration: InputDecoration(
          hintText: 'Search assignments...',
          prefixIcon: const Icon(Icons.search),
          suffixIcon: _searchQuery.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.clear),
                  onPressed: () {
                    _searchController.clear();
                    setState(() => _searchQuery = '');
                  },
                )
              : null,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          filled: true,
          fillColor: AppTheme.backgroundCard,
        ),
        onChanged: (value) {
          setState(() => _searchQuery = value);
        },
      ),
    );
  }

  Widget _buildStatusFilters(Map<String, int> counts) {
    final statuses = [
      {'key': 'all', 'label': 'All', 'color': AppTheme.textSecondary},
      {'key': 'pending', 'label': 'Pending', 'color': AppTheme.accentYellow},
      {'key': 'submitted', 'label': 'Submitted', 'color': AppTheme.accentBlue},
      {'key': 'graded', 'label': 'Graded', 'color': AppTheme.accentGreen},
      {'key': 'overdue', 'label': 'Overdue', 'color': AppTheme.error},
    ];

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 8),
      height: 50,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        itemCount: statuses.length,
        itemBuilder: (context, index) {
          final status = statuses[index] as Map<String, dynamic>;
          final key = status['key'] as String;
          final label = status['label'] as String;
          final color = status['color'] as Color;
          final isSelected = _selectedStatus == key;
          final count = counts[key] as int? ?? 0;

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: FilterChip(
              label: Text(
                count > 0 ? '$label ($count)' : label,
                style: TextStyle(
                  color: isSelected ? Colors.white : color,
                  fontWeight: FontWeight.w600,
                  fontSize: 12,
                ),
              ),
              selected: isSelected,
              onSelected: (selected) {
                setState(() => _selectedStatus = key);
              },
              backgroundColor: color.withValues(alpha: 0.1),
              selectedColor: color,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
              ),
              side: BorderSide(color: color.withValues(alpha: 0.3)),
            ),
          );
        },
      ),
    );
  }

  Widget _buildAssignmentsList(List<dynamic> assignments) {
    return SmartRefresher(
      controller: _refreshController,
      onRefresh: _onRefresh,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: assignments.length,
        itemBuilder: (context, index) {
          final item = assignments[index];
          return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: AssignmentCard(
              title: item.assignment.title,
              module: item.assignment.courseId,
              dueDate: item.assignment.dueDate,
              status: item.status,
              points: item.assignment.points,
              earnedPoints: item.earnedPoints,
              onTap: () {
                // TODO: Navigate to assignment detail
                showSuccess(context, 'Assignment details coming soon!');
              },
            ),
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
          child: AssignmentCardShimmer(),
        );
      },
    );
  }

  Widget _buildEmpty() {
    if (_searchQuery.isNotEmpty) {
      return EmptySearchResults(
        query: _searchQuery,
        onClear: () {
          _searchController.clear();
          setState(() => _searchQuery = '');
        },
      );
    }
    return const EmptyAssignments();
  }

  Widget _buildError(String error) {
    return EmptyError(
      error: error,
      onRetry: () {
        final email = 'demo@example.com'; // TODO: Get from auth
        ref.read(assignmentsProvider.notifier).fetchAssignments(email);
      },
    );
  }
}
