class Tutorial {
  final String id;
  final String instructorId;
  final String title;
  final String? description;
  final String youtubeUrl;
  final String? category;
  final int ageMin;
  final int ageMax;
  final DateTime createdAt;

  const Tutorial({
    required this.id,
    required this.instructorId,
    required this.title,
    this.description,
    required this.youtubeUrl,
    this.category,
    this.ageMin = 6,
    this.ageMax = 17,
    required this.createdAt,
  });

  factory Tutorial.fromMap(Map<String, dynamic> m) => Tutorial(
        id: m['id'] as String,
        instructorId: m['instructor_id'] as String,
        title: m['title'] as String,
        description: m['description'] as String?,
        youtubeUrl: m['youtube_url'] as String,
        category: m['category'] as String?,
        ageMin: (m['age_min'] as int?) ?? 6,
        ageMax: (m['age_max'] as int?) ?? 17,
        createdAt: DateTime.parse(m['created_at'] as String),
      );

  Map<String, dynamic> toInsert() => {
        'instructor_id': instructorId,
        'title': title,
        'description': description,
        'youtube_url': youtubeUrl,
        'category': category,
        'age_min': ageMin,
        'age_max': ageMax,
      };

  /// Extract YouTube video ID from common URL formats.
  static String? extractVideoId(String url) {
    final regex = RegExp(
      r'(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})',
    );
    final match = regex.firstMatch(url);
    return match?.group(1);
  }
}
