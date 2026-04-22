import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/providers/instructor_provider.dart';
import '../../shared/widgets/app_widgets.dart';

class InstructorReportsScreen extends ConsumerStatefulWidget {
  const InstructorReportsScreen({super.key});

  @override
  ConsumerState<InstructorReportsScreen> createState() => _InstructorReportsScreenState();
}

class _InstructorReportsScreenState extends ConsumerState<InstructorReportsScreen> {
  Map<String, dynamic> _analyticsData = {};
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _fetchAnalytics();
  }

  Future<void> _fetchAnalytics() async {
    setState(() {
      _isLoading = true;
    });

    try {
      final instructorId = ref.read(authStateProvider).userId ?? '';
      if (instructorId.isEmpty) {
        setState(() {
          _isLoading = false;
        });
        return;
      }

      final supabase = Supabase.instance.client;

      // Fetch average score from assignment submissions
      final avgScoreResponse = await supabase
          .from('assignment_submissions')
          .select('score')
          .eq('graded_by', instructorId)
          .not('score', 'is', null);

      final submissions = avgScoreResponse as List;
      int totalScore = 0;
      int gradedCount = 0;
      for (final submission in submissions) {
        final score = submission['score'] as int?;
        if (score != null) {
          totalScore += score;
          gradedCount++;
        }
      }
      final avgScore = gradedCount > 0 ? (totalScore / gradedCount).toStringAsFixed(1) : '0.0';

      // Fetch game sessions count
      final gamesResponse = await supabase
          .from('game_sessions')
          .select('id')
          .eq('hosted_by', instructorId);

      final gamesList = gamesResponse as List;
      final gameSessionsCount = gamesList.length;

      // Fetch course completion rates
      final coursesResponse = await supabase
          .from('courses')
          .select('id, title')
          .eq('instructor_id', instructorId);

      final courses = coursesResponse as List;
      List<Map<String, dynamic>> courseAnalytics = [];

      for (final course in courses) {
        final courseId = course['id'] as String;
        final courseTitle = course['title'] as String;

        // Get total enrollments
        final enrollmentsResponse = await supabase
            .from('enrollments')
            .select('id')
            .eq('course_enrolled', courseTitle);

        final enrollmentsList = enrollmentsResponse as List;
        final totalEnrollments = enrollmentsList.length;

        // Get completed (for simplicity, using progress table)
        final completedResponse = await supabase
            .from('progress')
            .select('id')
            .eq('course_id', courseId)
            .gte('completion_percentage', 80);

        final completedList = completedResponse as List;
        final completedCountValue = completedList.length;
        final completionRate = totalEnrollments > 0
            ? ((completedCountValue / totalEnrollments) * 100).toStringAsFixed(0)
            : '0';

        courseAnalytics.add({
          'title': courseTitle,
          'total': totalEnrollments,
          'completed': completedCountValue,
          'completionRate': completionRate,
        });
      }

      // Fetch total students
      final studentsResponse = await supabase
          .from('enrollments')
          .select('id');

      final studentsList = studentsResponse as List;
      final totalStudents = studentsList.length;

      setState(() {
        _analyticsData = {
          'avgScore': avgScore,
          'gameSessions': gameSessionsCount,
          'totalStudents': totalStudents,
          'courseAnalytics': courseAnalytics,
        };
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Header
        Container(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Reports & Analytics',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.w800,
                  color: AppTheme.textPrimary,
                ),
              ),
              IconButton(
                icon: const Icon(Icons.refresh),
                onPressed: _fetchAnalytics,
                tooltip: 'Refresh',
              ),
            ],
          ),
        ),
        // Content
        Expanded(
          child: Container(
            decoration: BoxDecoration(
              color: AppTheme.backgroundCard.withValues(alpha: 0.3),
            ),
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : ListView(
                    padding: const EdgeInsets.fromLTRB(20, 8, 20, 100),
                    children: [
                      // Overview cards
                      Row(
                        children: [
                          Expanded(
                            child: _buildStatCard(
                              icon: Icons.people,
                              title: 'Students',
                              value: '${_analyticsData['totalStudents'] ?? 0}',
                              color: AppTheme.accentBlue,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: _buildStatCard(
                              icon: Icons.quiz,
                              title: 'Game Sessions',
                              value: '${_analyticsData['gameSessions'] ?? 0}',
                              color: AppTheme.accentYellow,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),

                      // Student Performance Card
                      _buildAnalyticsCard(
                        icon: Icons.trending_up,
                        title: 'Student Performance',
                        subtitle: 'Average assignment score',
                        value: '${_analyticsData['avgScore'] ?? '0.0'}%',
                        color: AppTheme.accentGreen,
                        onTap: () => _showPerformanceDetails(context),
                      ),
                      const SizedBox(height: 12),

                      // Course Analytics Section
                      const Text(
                        'Course Analytics',
                        style: TextStyle(
                          color: AppTheme.textPrimary,
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Course completion list
                      ...(_analyticsData['courseAnalytics'] as List? ?? [])
                          .map((course) => _buildCourseCompletionCard(course as Map<String, dynamic>)),
                    ],
                  ),
          ),
        ),
      ],
    );
  }

  Widget _buildStatCard({
    required IconData icon,
    required String title,
    required String value,
    required Color color,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 28),
          const SizedBox(height: 12),
          Text(
            value,
            style: TextStyle(
              color: color,
              fontSize: 24,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            title,
            style: const TextStyle(
              color: AppTheme.textSecondary,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAnalyticsCard({
    required IconData icon,
    required String title,
    required String subtitle,
    required String value,
    required Color color,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: color.withValues(alpha: 0.3),
          ),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 24),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      color: AppTheme.textSecondary,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            Text(
              value,
              style: TextStyle(
                color: color,
                fontSize: 28,
                fontWeight: FontWeight.w800,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCourseCompletionCard(Map<String, dynamic> course) {
    final completionRate = double.parse(course['completionRate'] as String);
    final color = completionRate >= 70
        ? AppTheme.accentGreen
        : completionRate >= 40
            ? AppTheme.accentYellow
            : AppTheme.accentRed;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: AppTheme.textTertiary.withValues(alpha: 0.1),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  course['title'] as String,
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  '${course['completionRate']}% complete',
                  style: TextStyle(
                    color: color,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildProgressBar(
                  progress: completionRate / 100,
                  color: color,
                ),
              ),
              const SizedBox(width: 12),
              Text(
                '${course['completed']}/${course['total']} students',
                style: const TextStyle(
                  color: AppTheme.textSecondary,
                  fontSize: 12,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildProgressBar({required double progress, required Color color}) {
    return Container(
      height: 8,
      decoration: BoxDecoration(
        color: AppTheme.textTertiary.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: FractionallySizedBox(
        alignment: Alignment.centerLeft,
        widthFactor: progress,
        child: Container(
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(4),
          ),
        ),
      ),
    );
  }

  void _showPerformanceDetails(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Handle
            Center(
              child: Container(
                margin: const EdgeInsets.only(bottom: 20, top: 12),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: AppTheme.textTertiary.withValues(alpha: 0.3),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            Text(
              'Performance Details',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.w800,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Average score across all graded assignments: ${_analyticsData['avgScore'] ?? '0.0'}%',
              style: const TextStyle(
                fontSize: 14,
                color: AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'Track individual student performance, assignment completion rates, and more detailed analytics coming soon!',
              style: TextStyle(
                fontSize: 13,
                color: AppTheme.textSecondary,
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Close'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
