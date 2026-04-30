import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/models/tutorial.dart';
import 'tutorial_player_screen.dart';

final _tutorialsProvider = FutureProvider.autoDispose<List<Tutorial>>((ref) async {
  final rows = await Supabase.instance.client
      .from('tutorials')
      .select()
      .order('created_at', ascending: false);
  return (rows as List)
      .map((r) => Tutorial.fromMap(Map<String, dynamic>.from(r as Map)))
      .toList();
});

class TutorialsBrowseScreen extends ConsumerWidget {
  const TutorialsBrowseScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(_tutorialsProvider);
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: RefreshIndicator(
            onRefresh: () async => ref.invalidate(_tutorialsProvider),
            child: async.when(
              loading: () =>
                  const Center(child: CircularProgressIndicator()),
              error: (e, _) => ListView(children: [
                Padding(
                  padding: const EdgeInsets.all(24),
                  child: Text('Error: $e',
                      style: const TextStyle(color: AppTheme.error)),
                ),
              ]),
              data: (list) {
                if (list.isEmpty) {
                  return ListView(children: const [
                    SizedBox(height: 200),
                    Center(child: Text('No tutorials yet')),
                  ]);
                }
                return ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: list.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, i) {
                    final t = list[i];
                    final videoId = Tutorial.extractVideoId(t.youtubeUrl);
                    final thumb = videoId != null
                        ? 'https://img.youtube.com/vi/$videoId/hqdefault.jpg'
                        : null;
                    return Card(
                      child: InkWell(
                        onTap: () => Navigator.of(context).push(
                          MaterialPageRoute(
                            builder: (_) =>
                                TutorialPlayerScreen(tutorial: t),
                          ),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(12),
                          child: Row(
                            children: [
                              if (thumb != null)
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.network(thumb,
                                      width: 100,
                                      height: 70,
                                      fit: BoxFit.cover,
                                      errorBuilder: (_, __, ___) =>
                                          Container(
                                            width: 100,
                                            height: 70,
                                            color: AppTheme.backgroundLight,
                                            child: const Icon(
                                                Icons.play_circle_fill),
                                          )),
                                ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment:
                                      CrossAxisAlignment.start,
                                  children: [
                                    Text(t.title,
                                        style: Theme.of(context)
                                            .textTheme
                                            .titleMedium),
                                    const SizedBox(height: 4),
                                    if (t.description != null)
                                      Text(
                                        t.description!,
                                        maxLines: 2,
                                        overflow: TextOverflow.ellipsis,
                                        style: Theme.of(context)
                                            .textTheme
                                            .bodySmall,
                                      ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}
