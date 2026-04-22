import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/auth/instructor_auth.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/models/schedule.dart';
import '../../shared/widgets/app_widgets.dart';
import '../../shared/widgets/schedule_card.dart';

class InstructorScheduleScreen extends ConsumerStatefulWidget {
  const InstructorScheduleScreen({super.key});

  @override
  ConsumerState<InstructorScheduleScreen> createState() =>
      _InstructorScheduleScreenState();
}

class _InstructorScheduleScreenState
    extends ConsumerState<InstructorScheduleScreen> {
  List<ScheduledClass> _sessions = [];
  bool _loading = true;
  String? _error;
  String _filter = 'upcoming';

  @override
  void initState() {
    super.initState();
    _loadSessions();
  }

  Future<Dio> _authDio() =>
      InstructorAuth.instance.createAuthDioWithBase();

  Future<void> _loadSessions() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final dio = await _authDio();
      final response = await dio.get('/api/instructor/schedule');
      final list = response.data['schedule'] as List? ?? [];

      final sessions = list
          .map((j) => ScheduledClass.fromJson(j as Map<String, dynamic>))
          .toList();
      sessions.sort((a, b) => a.startTime.compareTo(b.startTime));

      if (mounted) setState(() {
        _sessions = sessions;
        _loading = false;
      });
    } catch (e) {
      if (mounted) setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _deleteSession(String id, String title) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppTheme.backgroundCard,
        title: const Text('Delete Session?',
            style: TextStyle(color: AppTheme.textPrimary)),
        content: Text('Delete "$title"? This cannot be undone.',
            style: const TextStyle(color: AppTheme.textSecondary)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancel',
                style: TextStyle(color: AppTheme.textSecondary)),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: TextButton.styleFrom(foregroundColor: AppTheme.accentRed),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    try {
      final dio = await _authDio();
      await dio.delete('/api/instructor/schedule', queryParameters: {'id': id});
      await _loadSessions();
      if (mounted) showSuccess(context, 'Session deleted');
    } catch (e) {
      if (mounted) showError(context, 'Failed to delete session');
    }
  }

  void _openSessionModal({ScheduledClass? editing}) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppTheme.backgroundCard,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => _SessionFormModal(
        editing: editing,
        onSaved: () {
          _loadSessions();
          if (mounted) {
            showSuccess(context,
                editing != null ? 'Session updated!' : 'Session created!');
          }
        },
      ),
    );
  }

  List<ScheduledClass> get _filteredSessions {
    final now = DateTime.now();
    switch (_filter) {
      case 'today':
        return _sessions.where((s) => s.isToday).toList();
      case 'upcoming':
        return _sessions.where((s) => s.startTime.isAfter(now)).toList();
      case 'past':
        return _sessions.where((s) => s.isPast).toList();
      default:
        return _sessions;
    }
  }

  Map<String, List<ScheduledClass>> get _grouped {
    final map = <String, List<ScheduledClass>>{};
    for (final s in _filteredSessions) {
      final key = _dateLabel(s.startTime);
      map.putIfAbsent(key, () => []).add(s);
    }
    return map;
  }

  String _dateLabel(DateTime dt) {
    final now = DateTime.now();
    if (dt.year == now.year && dt.month == now.month && dt.day == now.day) {
      return 'Today';
    }
    final tmr = now.add(const Duration(days: 1));
    if (dt.year == tmr.year && dt.month == tmr.month && dt.day == tmr.day) {
      return 'Tomorrow';
    }
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return '${months[dt.month - 1]} ${dt.day}';
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Header with action button
        Container(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  'My Schedule',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.w800,
                    color: AppTheme.textPrimary,
                  ),
                ),
              ),
              IconButton(
                icon: const Icon(Icons.refresh),
                onPressed: _loadSessions,
              ),
              IconButton.filled(
                icon: const Icon(Icons.add, size: 20),
                onPressed: () => _openSessionModal(),
                style: IconButton.styleFrom(
                  backgroundColor: AppTheme.accentPurple,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ),
        ),
        // Content
        Expanded(
          child: _loading
              ? const Center(
                  child: CircularProgressIndicator(color: AppTheme.primaryColor))
              : _error != null
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Text('❌',
                                style: TextStyle(fontSize: 48)),
                            const SizedBox(height: 12),
                            Text('Failed to load schedule',
                                style: const TextStyle(
                                    color: AppTheme.textPrimary,
                                    fontWeight: FontWeight.w700)),
                            const SizedBox(height: 8),
                            Text(_error!,
                                textAlign: TextAlign.center,
                                style: const TextStyle(
                                    color: AppTheme.textSecondary, fontSize: 12)),
                            const SizedBox(height: 16),
                            ElevatedButton(
                              onPressed: _loadSessions,
                              style: ElevatedButton.styleFrom(
                                  backgroundColor: AppTheme.accentPurple),
                              child: const Text('Retry'),
                            ),
                          ],
                        ),
                      ),
                    )
                : Column(
                    children: [
                      _buildFilters(),
                      Expanded(
                        child: _filteredSessions.isEmpty
                            ? Center(
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    const Text('📅',
                                        style: TextStyle(fontSize: 56)),
                                    const SizedBox(height: 16),
                                    Text(
                                      _filter == 'past'
                                          ? 'No past sessions'
                                          : 'No sessions scheduled',
                                      style: const TextStyle(
                                          color: AppTheme.textPrimary,
                                          fontWeight: FontWeight.w700,
                                          fontSize: 16),
                                    ),
                                    const SizedBox(height: 8),
                                    const Text(
                                      'Tap "Add Session" to schedule a class',
                                      style: TextStyle(
                                          color: AppTheme.textSecondary),
                                    ),
                                  ],
                                ),
                              )
                            : RefreshIndicator(
                                onRefresh: _loadSessions,
                                color: AppTheme.accentPurple,
                                child: ListView.builder(
                                  padding: const EdgeInsets.fromLTRB(
                                      16, 8, 16, 100),
                                  itemCount: _grouped.keys.length,
                                  itemBuilder: (context, i) {
                                    final date =
                                        _grouped.keys.elementAt(i);
                                    final items = _grouped[date]!;
                                    return Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Padding(
                                          padding: const EdgeInsets
                                              .fromLTRB(0, 16, 0, 8),
                                          child: Text(
                                            date,
                                            style: const TextStyle(
                                              color: AppTheme.textPrimary,
                                              fontSize: 15,
                                              fontWeight: FontWeight.w700,
                                            ),
                                          ),
                                        ),
                                        ...items.map((s) => Padding(
                                              padding: const EdgeInsets
                                                  .only(bottom: 10),
                                              child: _buildSessionTile(s),
                                            )),
                                      ],
                                    );
                                  },
                                ),
                              ),
                      ),
                    ],
                  ),
        ),
      ],
    );
  }

  Widget _buildFilters() {
    final filters = [
      {'key': 'upcoming', 'label': 'Upcoming'},
      {'key': 'today', 'label': 'Today'},
      {'key': 'all', 'label': 'All'},
      {'key': 'past', 'label': 'Past'},
    ];
    return Container(
      height: 50,
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 4),
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: filters.map((f) {
          final key = f['key']!;
          final isSelected = _filter == key;
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: FilterChip(
              label: Text(
                f['label']!,
                style: TextStyle(
                  color:
                      isSelected ? Colors.white : AppTheme.accentPurple,
                  fontWeight: FontWeight.w600,
                  fontSize: 12,
                ),
              ),
              selected: isSelected,
              onSelected: (_) => setState(() => _filter = key),
              backgroundColor:
                  AppTheme.accentPurple.withValues(alpha: 0.1),
              selectedColor: AppTheme.accentPurple,
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20)),
              side: BorderSide(
                  color: AppTheme.accentPurple.withValues(alpha: 0.3)),
            ),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildSessionTile(ScheduledClass session) {
    return ScheduleCard(
      title: session.title,
      description: session.description,
      startTime: session.startTime,
      endTime: session.endTime,
      meetingLink: session.meetingLink,
      ageGroup: session.ageGroup,
      onTap: () => _openSessionModal(editing: session),
      onEdit: () => _openSessionModal(editing: session),
      onDelete: () => _deleteSession(session.id, session.title),
    );
  }
}

// ─────────────────────────────────────────────
// Session form modal (create / edit)
// ─────────────────────────────────────────────

class _SessionFormModal extends StatefulWidget {
  final ScheduledClass? editing;
  final VoidCallback onSaved;

  const _SessionFormModal({
    this.editing,
    required this.onSaved,
  });

  @override
  State<_SessionFormModal> createState() => _SessionFormModalState();
}

class _SessionFormModalState extends State<_SessionFormModal> {
  final _formKey = GlobalKey<FormState>();

  late final TextEditingController _titleCtrl;
  late final TextEditingController _descCtrl;
  late final TextEditingController _linkCtrl;
  late final TextEditingController _maxCtrl;

  late DateTime _startTime;
  late DateTime _endTime;
  String _eventType = 'class';
  String? _ageGroup;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    final e = widget.editing;
    _titleCtrl = TextEditingController(text: e?.title ?? '');
    _descCtrl = TextEditingController(text: e?.description ?? '');
    _linkCtrl = TextEditingController(text: e?.meetingLink ?? '');
    _maxCtrl =
        TextEditingController(text: e?.maxStudents?.toString() ?? '');
    final now = DateTime.now();
    _startTime =
        e?.startTime ?? DateTime(now.year, now.month, now.day, now.hour + 1, 0);
    _endTime =
        e?.endTime ?? DateTime(now.year, now.month, now.day, now.hour + 2, 0);
    _eventType = e?.eventType ?? 'class';
    _ageGroup = e?.ageGroup;
  }

  @override
  void dispose() {
    _titleCtrl.dispose();
    _descCtrl.dispose();
    _linkCtrl.dispose();
    _maxCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickDateTime({required bool isStart}) async {
    final initial = isStart ? _startTime : _endTime;
    final date = await showDatePicker(
      context: context,
      initialDate:
          initial.isBefore(DateTime.now()) ? DateTime.now() : initial,
      firstDate: DateTime.now().subtract(const Duration(days: 1)),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (date == null || !mounted) return;

    final time = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.fromDateTime(initial),
    );
    if (time == null || !mounted) return;

    final dt = DateTime(
        date.year, date.month, date.day, time.hour, time.minute);
    setState(() {
      if (isStart) {
        _startTime = dt;
        if (_endTime.isBefore(_startTime)) {
          _endTime = _startTime.add(const Duration(hours: 1));
        }
      } else {
        _endTime = dt;
      }
    });
  }

  String _formatDt(DateTime dt) {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    final h = dt.hour.toString().padLeft(2, '0');
    final m = dt.minute.toString().padLeft(2, '0');
    return '${months[dt.month - 1]} ${dt.day}, $h:$m';
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    if (_endTime.isBefore(_startTime)) {
      showError(context, 'End time must be after start time');
      return;
    }

    setState(() => _saving = true);

    try {
      final dio = await InstructorAuth.instance.createAuthDioWithBase();
      final payload = <String, dynamic>{
        'title': _titleCtrl.text.trim(),
        'description': _descCtrl.text.trim().isEmpty
            ? null
            : _descCtrl.text.trim(),
        'start_time': _startTime.toIso8601String(),
        'end_time': _endTime.toIso8601String(),
        'event_type': _eventType,
        'age_group': _ageGroup,
        'max_students': _maxCtrl.text.isEmpty
            ? null
            : int.tryParse(_maxCtrl.text),
        'meeting_link': _linkCtrl.text.trim().isEmpty
            ? null
            : _linkCtrl.text.trim(),
        'is_recurring': false,
      };

      if (widget.editing != null) {
        await dio.put('/api/instructor/schedule', data: {
          ...payload,
          'id': widget.editing!.id,
        });
      } else {
        await dio.post('/api/instructor/schedule', data: payload);
      }

      widget.onSaved();
      if (mounted) Navigator.pop(context);
    } catch (e) {
      if (mounted) {
        setState(() => _saving = false);
        showError(context, 'Failed to save: $e');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isEditing = widget.editing != null;

    return Padding(
      padding: EdgeInsets.only(
        left: 20,
        right: 20,
        top: 20,
        bottom: MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: Form(
        key: _formKey,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Handle
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: AppTheme.textTertiary,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),

              Text(
                isEditing ? 'Edit Session' : 'Add Session',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w800,
                    color: AppTheme.textPrimary),
              ),
              const SizedBox(height: 20),

              // Title
              TextFormField(
                controller: _titleCtrl,
                decoration: const InputDecoration(
                  labelText: 'Title *',
                  prefixIcon: Icon(Icons.title),
                ),
                validator: (v) =>
                    (v == null || v.trim().isEmpty) ? 'Title is required' : null,
              ),
              const SizedBox(height: 14),

              // Description
              TextFormField(
                controller: _descCtrl,
                decoration: const InputDecoration(
                  labelText: 'Description',
                  prefixIcon: Icon(Icons.notes),
                ),
                maxLines: 2,
              ),
              const SizedBox(height: 14),

              // Start / End time pickers
              Row(
                children: [
                  Expanded(
                    child: _DateTimeButton(
                      label: 'Start',
                      value: _formatDt(_startTime),
                      onTap: () => _pickDateTime(isStart: true),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _DateTimeButton(
                      label: 'End',
                      value: _formatDt(_endTime),
                      onTap: () => _pickDateTime(isStart: false),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),

              // Event type
              DropdownButtonFormField<String>(
                value: _eventType,
                decoration: const InputDecoration(
                  labelText: 'Type',
                  prefixIcon: Icon(Icons.category),
                ),
                items: const [
                  DropdownMenuItem(value: 'class', child: Text('Class')),
                  DropdownMenuItem(
                      value: 'meeting', child: Text('Meeting')),
                  DropdownMenuItem(
                      value: 'workshop', child: Text('Workshop')),
                  DropdownMenuItem(
                      value: 'office_hours',
                      child: Text('Office Hours')),
                ],
                onChanged: (v) => setState(() => _eventType = v!),
              ),
              const SizedBox(height: 14),

              // Age group
              DropdownButtonFormField<String?>(
                value: _ageGroup,
                decoration: const InputDecoration(
                  labelText: 'Age Group',
                  prefixIcon: Icon(Icons.people),
                ),
                items: const [
                  DropdownMenuItem(
                      value: null, child: Text('All Ages')),
                  DropdownMenuItem(
                      value: '6-9', child: Text('6–9 Years')),
                  DropdownMenuItem(
                      value: '10-13', child: Text('10–13 Years')),
                  DropdownMenuItem(
                      value: '14-17', child: Text('14–17 Years')),
                ],
                onChanged: (v) => setState(() => _ageGroup = v),
              ),
              const SizedBox(height: 14),

              // Meeting link (REQUIRED)
              TextFormField(
                controller: _linkCtrl,
                keyboardType: TextInputType.url,
                decoration: const InputDecoration(
                  labelText: 'Meeting Link *',
                  prefixIcon: Icon(Icons.videocam),
                  hintText: 'https://meet.google.com/...',
                  helperText: 'Required for all virtual classes',
                  helperStyle: TextStyle(color: AppTheme.accentPurple, fontSize: 11),
                ),
                validator: (v) {
                  if (v == null || v.trim().isEmpty) {
                    return 'Meeting link is required';
                  }
                  if (!v.startsWith('http')) {
                    return 'Must be a valid URL (https://...)';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 28),

              // Save button
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _saving ? null : _save,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppTheme.accentPurple,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  child: _saving
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.white),
                        )
                      : Text(
                          isEditing ? 'Update Session' : 'Create Session',
                          style: const TextStyle(
                              color: Colors.white,
                              fontWeight: FontWeight.w700,
                              fontSize: 16),
                        ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DateTimeButton extends StatelessWidget {
  final String label;
  final String value;
  final VoidCallback onTap;

  const _DateTimeButton({
    required this.label,
    required this.value,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
        decoration: BoxDecoration(
          color: AppTheme.backgroundCard,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
              color: AppTheme.accentPurple.withValues(alpha: 0.4)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: const TextStyle(
                  color: AppTheme.textSecondary, fontSize: 11),
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                const Icon(Icons.schedule,
                    size: 13, color: AppTheme.accentPurple),
                const SizedBox(width: 4),
                Flexible(
                  child: Text(
                    value,
                    style: const TextStyle(
                        color: AppTheme.textPrimary,
                        fontWeight: FontWeight.w600,
                        fontSize: 12),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
