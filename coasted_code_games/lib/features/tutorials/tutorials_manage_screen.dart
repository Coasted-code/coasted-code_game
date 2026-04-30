import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../core/auth/auth_state.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/models/tutorial.dart';

final _myTutorialsProvider =
    FutureProvider.autoDispose<List<Tutorial>>((ref) async {
  final uid = ref.watch(currentUserIdProvider);
  if (uid == null) return [];
  final rows = await Supabase.instance.client
      .from('tutorials')
      .select()
      .eq('instructor_id', uid)
      .order('created_at', ascending: false);
  return (rows as List)
      .map((r) => Tutorial.fromMap(Map<String, dynamic>.from(r as Map)))
      .toList();
});

class TutorialsManageScreen extends ConsumerWidget {
  const TutorialsManageScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(_myTutorialsProvider);
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: async.when(
            loading: () =>
                const Center(child: CircularProgressIndicator()),
            error: (e, _) => Padding(
              padding: const EdgeInsets.all(24),
              child: Text('Error: $e',
                  style: const TextStyle(color: AppTheme.error)),
            ),
            data: (list) {
              return RefreshIndicator(
                onRefresh: () async => ref.invalidate(_myTutorialsProvider),
                child: ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: list.length + 1,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (context, i) {
                    if (i == 0) {
                      return ElevatedButton.icon(
                        onPressed: () async {
                          final created = await showDialog<bool>(
                            context: context,
                            builder: (_) => const _AddTutorialDialog(),
                          );
                          if (created == true) {
                            ref.invalidate(_myTutorialsProvider);
                          }
                        },
                        icon: const Icon(Icons.add),
                        label: const Text('Add tutorial'),
                      );
                    }
                    final t = list[i - 1];
                    return Card(
                      child: ListTile(
                        title: Text(t.title),
                        subtitle: Text(
                            '${t.category ?? "—"} • Ages ${t.ageMin}–${t.ageMax}'),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline),
                          onPressed: () async {
                            await Supabase.instance.client
                                .from('tutorials')
                                .delete()
                                .eq('id', t.id);
                            ref.invalidate(_myTutorialsProvider);
                          },
                        ),
                      ),
                    );
                  },
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

class _AddTutorialDialog extends ConsumerStatefulWidget {
  const _AddTutorialDialog();

  @override
  ConsumerState<_AddTutorialDialog> createState() =>
      _AddTutorialDialogState();
}

class _AddTutorialDialogState extends ConsumerState<_AddTutorialDialog> {
  final _title = TextEditingController();
  final _desc = TextEditingController();
  final _url = TextEditingController();
  final _category = TextEditingController();
  int _ageMin = 6;
  int _ageMax = 17;
  bool _busy = false;
  String? _err;

  @override
  void dispose() {
    _title.dispose();
    _desc.dispose();
    _url.dispose();
    _category.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final url = _url.text.trim();
    if (Tutorial.extractVideoId(url) == null) {
      setState(() => _err = 'Invalid YouTube URL');
      return;
    }
    final uid = ref.read(currentUserIdProvider);
    if (uid == null) {
      setState(() => _err = 'Not signed in');
      return;
    }
    setState(() {
      _busy = true;
      _err = null;
    });
    try {
      await Supabase.instance.client.from('tutorials').insert({
        'instructor_id': uid,
        'title': _title.text.trim(),
        'description':
            _desc.text.trim().isEmpty ? null : _desc.text.trim(),
        'youtube_url': url,
        'category': _category.text.trim().isEmpty
            ? null
            : _category.text.trim(),
        'age_min': _ageMin,
        'age_max': _ageMax,
      });
      if (mounted) Navigator.of(context).pop(true);
    } catch (e) {
      setState(() => _err = e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('New tutorial'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: _title,
              decoration: const InputDecoration(labelText: 'Title'),
            ),
            TextField(
              controller: _desc,
              maxLines: 2,
              decoration:
                  const InputDecoration(labelText: 'Description'),
            ),
            TextField(
              controller: _url,
              decoration: const InputDecoration(
                  labelText: 'YouTube URL (unlisted/public)'),
            ),
            TextField(
              controller: _category,
              decoration: const InputDecoration(
                  labelText: 'Category (e.g. python, scratch)'),
            ),
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<int>(
                    initialValue: _ageMin,
                    decoration:
                        const InputDecoration(labelText: 'Age min'),
                    items: List.generate(12, (i) => i + 6)
                        .map((v) => DropdownMenuItem(
                            value: v, child: Text('$v')))
                        .toList(),
                    onChanged: (v) =>
                        setState(() => _ageMin = v ?? _ageMin),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: DropdownButtonFormField<int>(
                    initialValue: _ageMax,
                    decoration:
                        const InputDecoration(labelText: 'Age max'),
                    items: List.generate(12, (i) => i + 6)
                        .map((v) => DropdownMenuItem(
                            value: v, child: Text('$v')))
                        .toList(),
                    onChanged: (v) =>
                        setState(() => _ageMax = v ?? _ageMax),
                  ),
                ),
              ],
            ),
            if (_err != null) ...[
              const SizedBox(height: 8),
              Text(_err!,
                  style: const TextStyle(color: AppTheme.error)),
            ],
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _busy ? null : () => Navigator.of(context).pop(false),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: _busy ? null : _submit,
          child: _busy
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(strokeWidth: 2))
              : const Text('Save'),
        ),
      ],
    );
  }
}
