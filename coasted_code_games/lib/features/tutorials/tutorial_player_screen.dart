import 'package:flutter/material.dart';
import 'package:youtube_player_flutter/youtube_player_flutter.dart';
import '../../core/theme/app_theme.dart';
import '../../shared/models/tutorial.dart';

class TutorialPlayerScreen extends StatefulWidget {
  final Tutorial tutorial;
  const TutorialPlayerScreen({super.key, required this.tutorial});

  @override
  State<TutorialPlayerScreen> createState() => _TutorialPlayerScreenState();
}

class _TutorialPlayerScreenState extends State<TutorialPlayerScreen> {
  YoutubePlayerController? _controller;
  String? _error;

  @override
  void initState() {
    super.initState();
    final id = Tutorial.extractVideoId(widget.tutorial.youtubeUrl);
    if (id == null) {
      _error = 'Invalid YouTube URL';
    } else {
      _controller = YoutubePlayerController(
        initialVideoId: id,
        flags: const YoutubePlayerFlags(
          autoPlay: false,
          mute: false,
        ),
      );
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.tutorial.title)),
      body: _error != null
          ? Center(
              child: Text(_error!,
                  style: const TextStyle(color: AppTheme.error)),
            )
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                YoutubePlayer(
                  controller: _controller!,
                  showVideoProgressIndicator: true,
                ),
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.tutorial.title,
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                      const SizedBox(height: 8),
                      if (widget.tutorial.description != null)
                        Text(
                          widget.tutorial.description!,
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        children: [
                          if (widget.tutorial.category != null)
                            Chip(label: Text(widget.tutorial.category!)),
                          Chip(
                            label: Text(
                                'Ages ${widget.tutorial.ageMin}–${widget.tutorial.ageMax}'),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
    );
  }
}
