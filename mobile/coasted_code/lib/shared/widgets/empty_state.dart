import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

/// Empty state widget for when there's no data to display
class EmptyState extends StatelessWidget {
  final String icon;
  final String title;
  final String? message;
  final String? actionLabel;
  final VoidCallback? onAction;

  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    this.message,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppTheme.primaryColor.withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: Text(
                icon,
                style: const TextStyle(fontSize: 48),
              ),
            ),
            const SizedBox(height: 20),
            Text(
              title,
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                color: AppTheme.textPrimary,
                fontWeight: FontWeight.w700,
              ),
              textAlign: TextAlign.center,
            ),
            if (message != null) ...[
              const SizedBox(height: 8),
              Text(
                message!,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppTheme.textSecondary,
                ),
                textAlign: TextAlign.center,
              ),
            ],
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: onAction,
                icon: const Icon(Icons.add, size: 18),
                label: Text(actionLabel!),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 24,
                    vertical: 12,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Empty state for no courses
class EmptyCourses extends StatelessWidget {
  final VoidCallback? onBrowse;

  const EmptyCourses({super.key, this.onBrowse});

  @override
  Widget build(BuildContext context) {
    return EmptyState(
      icon: '📚',
      title: 'No courses yet',
      message: 'Browse our catalog and enroll in courses to start learning',
      actionLabel: 'Browse Courses',
      onAction: onBrowse,
    );
  }
}

/// Empty state for no assignments
class EmptyAssignments extends StatelessWidget {
  const EmptyAssignments({super.key});

  @override
  Widget build(BuildContext context) {
    return const EmptyState(
      icon: '📝',
      title: 'No assignments',
      message: 'You\'re all caught up! New assignments will appear here.',
    );
  }
}

/// Empty state for no scheduled classes
class EmptySchedule extends StatelessWidget {
  const EmptySchedule({super.key});

  @override
  Widget build(BuildContext context) {
    return const EmptyState(
      icon: '📅',
      title: 'No upcoming classes',
      message: 'Your schedule is clear. Enjoy your free time!',
    );
  }
}

/// Empty state for search results
class EmptySearchResults extends StatelessWidget {
  final String query;
  final VoidCallback? onClear;

  const EmptySearchResults({
    super.key,
    required this.query,
    this.onClear,
  });

  @override
  Widget build(BuildContext context) {
    return EmptyState(
      icon: '🔍',
      title: 'No results found',
      message: 'We couldn\'t find anything matching "$query"',
      actionLabel: onClear != null ? 'Clear search' : null,
      onAction: onClear,
    );
  }
}

/// Empty state for network error
class EmptyError extends StatelessWidget {
  final String? error;
  final VoidCallback? onRetry;

  const EmptyError({
    super.key,
    this.error,
    this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return EmptyState(
      icon: '⚠️',
      title: 'Something went wrong',
      message: error ?? 'Failed to load data. Please try again.',
      actionLabel: onRetry != null ? 'Retry' : null,
      onAction: onRetry,
    );
  }
}
