import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/widgets/course_card.dart';
import '../../shared/widgets/loading_shimmer.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/app_widgets.dart';
import 'courses_provider.dart';

class CoursesListScreen extends ConsumerStatefulWidget {
  const CoursesListScreen({super.key});

  @override
  ConsumerState<CoursesListScreen> createState() => _CoursesListScreenState();
}

class _CoursesListScreenState extends ConsumerState<CoursesListScreen> {
  final RefreshController _refreshController = RefreshController();
  String _selectedCategory = 'all';
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    // Fetch courses on init
    Future.microtask(() {
      ref.read(coursesProvider.notifier).fetchCourses();
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    _refreshController.dispose();
    super.dispose();
  }

  void _onRefresh() async {
    await ref.read(coursesProvider.notifier).fetchCourses();
    _refreshController.refreshCompleted();
  }

  @override
  Widget build(BuildContext context) {
    final coursesState = ref.watch(coursesProvider);

    // Filter courses
    List<dynamic> displayedCourses = coursesState.courses;

    if (_selectedCategory != 'all') {
      displayedCourses = ref
          .read(coursesProvider.notifier)
          .filterByCategory(_selectedCategory);
    }

    if (_searchQuery.isNotEmpty) {
      displayedCourses =
          ref.read(coursesProvider.notifier).searchCourses(_searchQuery);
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

            // Category filters
            _buildCategoryFilters(),

            // Course list
            Expanded(
              child: coursesState.isLoading
                  ? _buildLoadingGrid()
                  : coursesState.error != null
                      ? _buildError(coursesState.error!)
                      : displayedCourses.isEmpty
                          ? _buildEmpty()
                          : _buildCourseGrid(displayedCourses),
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
          hintText: 'Search courses...',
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

  Widget _buildCategoryFilters() {
    final categories = ['all', 'coding', 'ai', 'robotics', 'general'];

    return Container(
      padding: const EdgeInsets.symmetric(vertical: 8),
      height: 50,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12),
        itemCount: categories.length,
        itemBuilder: (context, index) {
          final category = categories[index];
          final isSelected = _selectedCategory == category;
          final color = _getCategoryColor(category);

          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4),
            child: FilterChip(
              label: Text(
                category == 'all' ? 'All' : category.toUpperCase(),
                style: TextStyle(
                  color: isSelected ? Colors.white : color,
                  fontWeight: FontWeight.w600,
                  fontSize: 12,
                ),
              ),
              selected: isSelected,
              onSelected: (selected) {
                setState(() => _selectedCategory = category);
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

  Widget _buildCourseGrid(List<dynamic> courses) {
    return SmartRefresher(
      controller: _refreshController,
      onRefresh: _onRefresh,
      child: GridView.builder(
        padding: const EdgeInsets.all(16),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          mainAxisSpacing: 14,
          crossAxisSpacing: 14,
          childAspectRatio: 0.72,
        ),
        itemCount: courses.length,
        itemBuilder: (context, index) {
          final course = courses[index];
          return CourseCard(
            title: course.title,
            description: course.description,
            instructor: course.instructor ?? 'Coasted Code',
            category: course.category ?? 'general',
            level: course.level ?? 'beginner',
            imageUrl: course.imageUrl,
            onTap: () {
              // TODO: Navigate to course detail
              showSuccess(context, 'Course details coming soon!');
            },
          );
        },
      ),
    );
  }

  Widget _buildLoadingGrid() {
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14,
        crossAxisSpacing: 14,
        childAspectRatio: 0.72,
      ),
      itemCount: 6,
      itemBuilder: (context, index) => const CourseCardShimmer(),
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
    return const EmptyCourses();
  }

  Widget _buildError(String error) {
    return EmptyError(
      error: error,
      onRetry: () => ref.read(coursesProvider.notifier).fetchCourses(),
    );
  }

  Color _getCategoryColor(String category) {
    switch (category.toLowerCase()) {
      case 'coding':
        return AppTheme.accentBlue;
      case 'ai':
        return AppTheme.accentPurple;
      case 'robotics':
        return AppTheme.accentOrange;
      case 'general':
        return AppTheme.accentGreen;
      default:
        return AppTheme.primaryColor;
    }
  }
}
