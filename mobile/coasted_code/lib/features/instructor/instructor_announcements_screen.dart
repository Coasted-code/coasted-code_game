import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:pull_to_refresh/pull_to_refresh.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/providers/instructor_provider.dart';
import '../../shared/providers/messages_provider.dart';
import '../../shared/widgets/empty_state.dart';
import '../../shared/widgets/app_widgets.dart';

class InstructorAnnouncementsScreen extends ConsumerStatefulWidget {
  const InstructorAnnouncementsScreen({super.key});

  @override
  ConsumerState<InstructorAnnouncementsScreen> createState() =>
      _InstructorAnnouncementsScreenState();
}

class _InstructorAnnouncementsScreenState
    extends ConsumerState<InstructorAnnouncementsScreen> {
  final RefreshController _refreshController = RefreshController();

  @override
  void initState() {
    super.initState();
    final instructorId = ref.read(authStateProvider).userId ?? '';
    ref.read(instructorAnnouncementsProvider.notifier).setInstructorId(instructorId);
    Future.microtask(() {
      ref.read(instructorAnnouncementsProvider.notifier).fetchAnnouncements();
    });
  }

  @override
  void dispose() {
    _refreshController.dispose();
    super.dispose();
  }

  void _onRefresh() async {
    await ref.read(instructorAnnouncementsProvider.notifier).refresh();
    _refreshController.refreshCompleted();
  }

  void _showCreateAnnouncementModal() {
    final titleController = TextEditingController();
    final contentController = TextEditingController();
    String targetAudience = 'everyone';
    bool isPinned = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => StatefulBuilder(
        builder: (context, setModalState) => Container(
          height: MediaQuery.of(context).size.height * 0.85,
          decoration: BoxDecoration(
            color: AppTheme.backgroundCard,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: Column(
            children: [
              // Handle
              Container(
                margin: const EdgeInsets.only(top: 12),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: AppTheme.textTertiary.withValues(alpha: 0.3),
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              // Header
              Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'New Announcement',
                      style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.pop(context),
                    ),
                  ],
                ),
              ),
              // Form
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  children: [
                    TextField(
                      controller: titleController,
                      decoration: const InputDecoration(
                        labelText: 'Title',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: contentController,
                      maxLines: 8,
                      decoration: const InputDecoration(
                        labelText: 'Content',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    DropdownButtonFormField<String>(
                      value: targetAudience,
                      decoration: const InputDecoration(
                        labelText: 'Target Audience',
                        border: OutlineInputBorder(),
                      ),
                      items: const [
                        DropdownMenuItem(value: 'everyone', child: Text('Everyone')),
                        DropdownMenuItem(value: 'students', child: Text('Students Only')),
                        DropdownMenuItem(value: 'instructors', child: Text('Instructors Only')),
                      ],
                      onChanged: (value) {
                        setModalState(() {
                          targetAudience = value ?? 'everyone';
                        });
                      },
                    ),
                    const SizedBox(height: 16),
                    SwitchListTile(
                      title: const Text('Pin Announcement'),
                      subtitle: const Text('Pinned announcements appear first'),
                      value: isPinned,
                      onChanged: (value) {
                        setModalState(() {
                          isPinned = value;
                        });
                      },
                    ),
                  ],
                ),
              ),
              // Create button
              Padding(
                padding: const EdgeInsets.all(20),
                child: SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: () async {
                      if (titleController.text.trim().isEmpty) {
                        showError(context, 'Please enter a title');
                        return;
                      }

                      if (contentController.text.trim().isEmpty) {
                        showError(context, 'Please enter content');
                        return;
                      }

                      try {
                        final instructorId = ref.read(authStateProvider).userId ?? '';
                        await ref.read(instructorAnnouncementsProvider.notifier).createAnnouncement(
                          title: titleController.text.trim(),
                          content: contentController.text.trim(),
                          targetAudience: targetAudience,
                          isPinned: isPinned,
                          instructorId: instructorId,
                        );

                        if (context.mounted) {
                          Navigator.pop(context);
                          showSuccess(context, 'Announcement posted successfully!');
                        }
                      } catch (e) {
                        if (context.mounted) {
                          showError(context, e.toString());
                        }
                      }
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.primaryColor,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: const Text('Post Announcement', style: TextStyle(fontSize: 16)),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final announcementsState = ref.watch(instructorAnnouncementsProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'Announcements',
          style: TextStyle(fontSize: 18),
        ),
        backgroundColor: AppTheme.primaryColor,
      ),
      body: Container(
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard.withValues(alpha: 0.3),
        ),
        child: SmartRefresher(
          controller: _refreshController,
          onRefresh: _onRefresh,
          child: CustomScrollView(
            slivers: [
              // Announcements list
              if (announcementsState.isLoading)
                const SliverFillRemaining(
                  child: Center(child: CircularProgressIndicator()),
                )
              else if (announcementsState.announcements.isEmpty)
                SliverFillRemaining(
                  child: Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(
                          Icons.campaign,
                          size: 64,
                          color: AppTheme.textTertiary,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'No announcements yet',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AppTheme.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Create announcements to share updates',
                          style: TextStyle(
                            fontSize: 13,
                            color: AppTheme.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              else
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 16, 20, 100),
                  sliver: SliverList(
                    delegate: SliverChildListDelegate([
                      // Pinned announcements
                      if (announcementsState.pinnedAnnouncements.isNotEmpty) ...[
                        const Padding(
                          padding: EdgeInsets.only(bottom: 12),
                          child: Row(
                            children: [
                              Icon(Icons.push_pin, size: 16, color: AppTheme.accentRed),
                              SizedBox(width: 8),
                              Text(
                                'Pinned',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: AppTheme.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        ...announcementsState.pinnedAnnouncements.map((announcement) => _buildAnnouncementCard(announcement, true)),
                        const SizedBox(height: 20),
                      ],

                      // Regular announcements
                      if (announcementsState.regularAnnouncements.isNotEmpty) ...[
                        if (announcementsState.pinnedAnnouncements.isNotEmpty)
                          const Padding(
                            padding: EdgeInsets.only(bottom: 12),
                            child: Text(
                              'Recent',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: AppTheme.textSecondary,
                              ),
                            ),
                          ),
                        ...announcementsState.regularAnnouncements.map((announcement) => _buildAnnouncementCard(announcement, false)),
                      ],
                    ]),
                  ),
                ),
            ],
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showCreateAnnouncementModal,
        backgroundColor: AppTheme.primaryColor,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }

  Widget _buildAnnouncementCard(Announcement announcement, bool isPinned) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.backgroundCard,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isPinned
              ? AppTheme.accentRed.withValues(alpha: 0.3)
              : AppTheme.textTertiary.withValues(alpha: 0.1),
          width: isPinned ? 2 : 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              if (isPinned)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: Icon(
                    Icons.push_pin,
                    size: 16,
                    color: AppTheme.accentRed,
                  ),
                ),
              Expanded(
                child: Text(
                  announcement.title,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppTheme.textPrimary,
                  ),
                ),
              ),
              _buildAudienceBadge(announcement.targetAudience),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            announcement.content,
            style: const TextStyle(
              fontSize: 15,
              color: AppTheme.textPrimary,
              height: 1.5,
            ),
          ),
          const SizedBox(height: 16),
          Text(
            _formatDate(announcement.createdAt),
            style: const TextStyle(
              fontSize: 12,
              color: AppTheme.textTertiary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAudienceBadge(String targetAudience) {
    String label;
    Color color;

    switch (targetAudience) {
      case 'students':
        label = 'Students';
        color = AppTheme.accentBlue;
        break;
      case 'instructors':
        label = 'Instructors';
        color = AppTheme.accentPurple;
        break;
      default:
        label = 'Everyone';
        color = AppTheme.primaryColor;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);

    if (difference.inMinutes < 1) {
      return 'Just now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h ago';
    } else if (difference.inDays < 7) {
      return '${difference.inDays}d ago';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }
}
