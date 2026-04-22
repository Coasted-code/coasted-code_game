import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/utils/code_relay_puzzles.dart';
import '../../../shared/widgets/app_widgets.dart';

enum _Screen { home, lobby, countdown, playing, roundResult, finalResult }

typedef _Team = String; // 'A' | 'B'

class CodeRelayScreen extends StatefulWidget {
  const CodeRelayScreen({super.key});

  @override
  State<CodeRelayScreen> createState() => _CodeRelayScreenState();
}

class _CodeRelayScreenState extends State<CodeRelayScreen> {
  _Screen _screen = _Screen.home;
  String _myTeam = 'A';
  bool _isHost = false;
  String _roomCode = '';
  final _nameCtrl = TextEditingController();
  final _codeCtrl = TextEditingController();

  // Game state
  int _currentRound = 0;
  late List<int> _puzzleIndices;
  late RelayPuzzle _currentPuzzle;
  late List<String> _shuffledSteps;
  List<int> _playerOrder = []; // indices of steps in player order
  int _timeLeft = kRoundTime;
  Timer? _timer;
  int _scoreA = 0, _scoreB = 0;
  bool _submitted = false;
  String? _roundWinner; // 'A' | 'B' | 'draw'
  final List<_RoundSummary> _roundHistory = [];

  @override
  void dispose() {
    _nameCtrl.dispose();
    _codeCtrl.dispose();
    _timer?.cancel();
    super.dispose();
  }

  void _createRoom() {
    final code = genRoomCode();
    final seed = code.codeUnits.reduce((a, b) => a + b);
    setState(() {
      _roomCode = code;
      _isHost = true;
      _myTeam = 'A';
      _puzzleIndices = pickPuzzleIndices(seed);
      _screen = _Screen.lobby;
    });
  }

  void _joinRoom() {
    final code = _codeCtrl.text.trim().toUpperCase();
    if (code.length != 6) {
      showError(context, 'Enter a valid 6-character room code');
      return;
    }
    final seed = code.codeUnits.reduce((a, b) => a + b);
    setState(() {
      _roomCode = code;
      _isHost = false;
      _myTeam = 'B';
      _puzzleIndices = pickPuzzleIndices(seed);
      _screen = _Screen.lobby;
    });
  }

  void _startGame() {
    setState(() {
      _currentRound = 0;
      _scoreA = 0;
      _scoreB = 0;
      _roundHistory.clear();
      _screen = _Screen.countdown;
    });
    _startCountdown();
  }

  void _startCountdown() {
    int count = 3;
    Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) { t.cancel(); return; }
      count--;
      if (count <= 0) {
        t.cancel();
        _startRound();
      }
    });
  }

  void _startRound() {
    final puzzle = kPuzzles[_puzzleIndices[_currentRound]];
    final steps = List<String>.from(puzzle.steps)..shuffle();
    setState(() {
      _currentPuzzle = puzzle;
      _shuffledSteps = steps;
      _playerOrder = List.generate(steps.length, (i) => i);
      _timeLeft = kRoundTime;
      _submitted = false;
      _roundWinner = null;
      _screen = _Screen.playing;
    });
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (_timeLeft <= 1) {
        _timer?.cancel();
        _autoSubmit();
      } else {
        setState(() => _timeLeft--);
      }
    });
  }

  void _autoSubmit() {
    if (_submitted) return;
    setState(() => _submitted = true);
    _timer?.cancel();
    _evaluateRound(myTimeMs: kRoundTime * 1000);
  }

  void _submitAnswer() {
    if (_submitted) return;
    _timer?.cancel();
    setState(() => _submitted = true);
    final elapsed = (kRoundTime - _timeLeft) * 1000;
    _evaluateRound(myTimeMs: elapsed);
  }

  void _evaluateRound({required int myTimeMs}) {
    // Check if order matches correct order
    final correctOrder = List.generate(_currentPuzzle.steps.length, (i) => i);
    final playerAnswer = _playerOrder.map((i) => _shuffledSteps[i]).toList();
    final isCorrect = playerAnswer.join('|') == _currentPuzzle.steps.join('|');

    String winner = 'draw';
    if (isCorrect && _myTeam == 'A') {
      winner = 'A';
      _scoreA++;
    } else if (isCorrect && _myTeam == 'B') {
      winner = 'B';
      _scoreB++;
    }

    _roundHistory.add(_RoundSummary(
      round: _currentRound + 1,
      puzzleTitle: _currentPuzzle.title,
      winner: winner,
      teamACorrect: winner == 'A',
      teamBCorrect: winner == 'B',
    ));

    setState(() => _roundWinner = winner);
    Future.delayed(const Duration(seconds: 2), () {
      if (!mounted) return;
      if (_currentRound + 1 >= kRounds) {
        setState(() => _screen = _Screen.finalResult);
      } else {
        setState(() => _currentRound++);
        _startRound();
      }
    });
  }

  void _reorderStep(int oldIdx, int newIdx) {
    setState(() {
      final item = _playerOrder.removeAt(oldIdx);
      _playerOrder.insert(newIdx, item);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: switch (_screen) {
            _Screen.home => _buildHome(),
            _Screen.lobby => _buildLobby(),
            _Screen.countdown => _buildCountdown(),
            _Screen.playing => _buildPlaying(),
            _Screen.roundResult => _buildRoundResult(),
            _Screen.finalResult => _buildFinalResult(),
          },
        ),
      ),
    );
  }

  // ── Home ──────────────────────────────────────────────────────────────────

  Widget _buildHome() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GestureDetector(
            onTap: () => context.pop(),
            child: const Icon(Icons.arrow_back_ios, color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 28),
          const Text('🏃', style: TextStyle(fontSize: 52)),
          const SizedBox(height: 16),
          Text('Code Relay',
              style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          const Text(
            'Two teams race to sequence algorithms correctly',
            style: TextStyle(color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 36),

          TextFormField(
            controller: _nameCtrl,
            decoration: const InputDecoration(
              labelText: 'Your Name',
              prefixIcon: Icon(Icons.person_outline),
            ),
          ),
          const SizedBox(height: 24),

          AppButton(
            label: '🎮 Create Room (Team A)',
            onPressed: () {
              if (_nameCtrl.text.trim().isEmpty) {
                showError(context, 'Enter your name first');
                return;
              }
              _createRoom();
            },
            color: AppTheme.accentBlue,
          ),
          const SizedBox(height: 14),

          const Center(
            child: Text('— or join with a code —',
                style: TextStyle(color: AppTheme.textTertiary, fontSize: 12)),
          ),
          const SizedBox(height: 14),

          TextField(
            controller: _codeCtrl,
            textCapitalization: TextCapitalization.characters,
            textAlign: TextAlign.center,
            style: const TextStyle(
                fontSize: 22, fontWeight: FontWeight.w800, letterSpacing: 6),
            decoration: const InputDecoration(
              hintText: 'ROOM CODE',
              hintStyle: TextStyle(color: AppTheme.textTertiary, letterSpacing: 6),
              counterText: '',
            ),
            maxLength: 6,
          ),
          const SizedBox(height: 14),
          AppButton(
            label: 'Join Room (Team B)',
            onPressed: () {
              if (_nameCtrl.text.trim().isEmpty) {
                showError(context, 'Enter your name first');
                return;
              }
              _joinRoom();
            },
            color: AppTheme.accentOrange,
          ),
        ],
      ),
    );
  }

  // ── Lobby ─────────────────────────────────────────────────────────────────

  Widget _buildLobby() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          GestureDetector(
            onTap: () => setState(() => _screen = _Screen.home),
            child: const Icon(Icons.arrow_back_ios, color: AppTheme.textSecondary),
          ),
          const SizedBox(height: 28),
          const SectionHeader(title: 'Room Ready'),
          const SizedBox(height: 24),

          // Room code
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppTheme.backgroundCard.withOpacity(0.7),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                  color: AppTheme.primaryColor.withOpacity(0.4)),
            ),
            child: Column(
              children: [
                const Text('Room Code',
                    style: TextStyle(color: AppTheme.textSecondary)),
                const SizedBox(height: 8),
                Text(
                  _roomCode,
                  style: const TextStyle(
                    color: AppTheme.textPrimary,
                    fontSize: 36,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 8,
                  ),
                ),
                const SizedBox(height: 8),
                GestureDetector(
                  onTap: () => Clipboard.setData(ClipboardData(text: _roomCode)),
                  child: const Text('Tap to copy',
                      style: TextStyle(
                          color: AppTheme.primaryLight, fontSize: 12)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),

          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: (_myTeam == 'A' ? AppTheme.accentBlue : AppTheme.accentOrange)
                  .withOpacity(0.15),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Text(
                  _myTeam == 'A' ? '🔵' : '🟠',
                  style: const TextStyle(fontSize: 24),
                ),
                const SizedBox(width: 12),
                Text(
                  'You are Team $_myTeam',
                  style: const TextStyle(
                      color: AppTheme.textPrimary,
                      fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Share the room code with your opponent. Once both teams are ready, the host can start.',
            style: TextStyle(color: AppTheme.textSecondary, fontSize: 13),
          ),

          const Spacer(),

          if (_isHost)
            AppButton(
                label: 'Start Game', onPressed: _startGame)
          else
            const Center(
              child: Text(
                'Waiting for host to start...',
                style: TextStyle(color: AppTheme.textSecondary),
              ),
            ),
        ],
      ),
    );
  }

  // ── Countdown ─────────────────────────────────────────────────────────────

  Widget _buildCountdown() {
    return const Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text('⚔️', style: TextStyle(fontSize: 72)),
          SizedBox(height: 20),
          Text('Get Ready!',
              style: TextStyle(
                  color: AppTheme.textPrimary,
                  fontSize: 32,
                  fontWeight: FontWeight.w900)),
          SizedBox(height: 8),
          Text('Sequence the algorithm steps to win',
              style: TextStyle(color: AppTheme.textSecondary)),
        ],
      ),
    );
  }

  // ── Playing ───────────────────────────────────────────────────────────────

  Widget _buildPlaying() {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Round ${_currentRound + 1}/$kRounds',
                      style: const TextStyle(
                          color: AppTheme.textSecondary,
                          fontWeight: FontWeight.w600)),
                  Row(
                    children: [
                      Text('🔵 $_scoreA',
                          style: const TextStyle(
                              color: AppTheme.accentBlue,
                              fontWeight: FontWeight.w800)),
                      const Text('  vs  ',
                          style: TextStyle(color: AppTheme.textTertiary)),
                      Text('🟠 $_scoreB',
                          style: const TextStyle(
                              color: AppTheme.accentOrange,
                              fontWeight: FontWeight.w800)),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 10),
              TimerBar(secondsLeft: _timeLeft, totalSeconds: kRoundTime),
            ],
          ),
        ),

        Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(_currentPuzzle.title,
                  style: Theme.of(context)
                      .textTheme
                      .titleLarge
                      ?.copyWith(fontWeight: FontWeight.w800)),
              Text(_currentPuzzle.concept,
                  style: const TextStyle(
                      color: AppTheme.textSecondary, fontSize: 12)),
            ],
          ),
        ),

        const Padding(
          padding: EdgeInsets.symmetric(horizontal: 20),
          child: Text(
            'Drag the steps into the correct order:',
            style: TextStyle(color: AppTheme.textTertiary, fontSize: 12),
          ),
        ),
        const SizedBox(height: 8),

        Expanded(
          child: ReorderableListView(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            onReorder: _reorderStep,
            children: _playerOrder.asMap().entries.map((e) {
              return Container(
                key: ValueKey(e.key),
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppTheme.backgroundCard.withOpacity(0.7),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: Colors.white.withOpacity(0.1)),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 28,
                      height: 28,
                      decoration: BoxDecoration(
                        color: AppTheme.primaryColor.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Center(
                        child: Text('${e.key + 1}',
                            style: const TextStyle(
                                color: AppTheme.primaryLight,
                                fontWeight: FontWeight.w800,
                                fontSize: 12)),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        _shuffledSteps[e.value],
                        style: const TextStyle(
                            color: AppTheme.textPrimary, fontSize: 13),
                      ),
                    ),
                    const Icon(Icons.drag_handle, color: AppTheme.textTertiary),
                  ],
                ),
              );
            }).toList(),
          ),
        ),

        Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
          child: AppButton(
            label: _submitted ? 'Submitted!' : 'Submit Answer',
            onPressed: _submitted ? null : _submitAnswer,
            color: _submitted ? AppTheme.accentGreen : AppTheme.primaryColor,
          ),
        ),
      ],
    );
  }

  // ── Round Result ──────────────────────────────────────────────────────────

  Widget _buildRoundResult() => const SizedBox.shrink();

  // ── Final Result ──────────────────────────────────────────────────────────

  Widget _buildFinalResult() {
    String winner;
    if (_scoreA > _scoreB) {
      winner = '🔵 Team A Wins!';
    } else if (_scoreB > _scoreA) {
      winner = '🟠 Team B Wins!';
    } else {
      winner = "🤝 It's a Draw!";
    }

    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('🏆', style: TextStyle(fontSize: 72)),
          const SizedBox(height: 16),
          Text(winner,
              textAlign: TextAlign.center,
              style: Theme.of(context)
                  .textTheme
                  .headlineMedium
                  ?.copyWith(fontWeight: FontWeight.w900)),
          const SizedBox(height: 32),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              ScoreBadge(
                  score: _scoreA,
                  label: 'Team A',
                  color: AppTheme.accentBlue),
              ScoreBadge(
                  score: _scoreB,
                  label: 'Team B',
                  color: AppTheme.accentOrange),
            ],
          ),
          const SizedBox(height: 40),
          AppButton(
            label: 'Play Again',
            onPressed: () => setState(() {
              _screen = _Screen.home;
              _roomCode = '';
            }),
          ),
          const SizedBox(height: 12),
          AppButton(
            label: 'Back to Dashboard',
            onPressed: () => context.pop(),
            color: AppTheme.backgroundCard,
          ),
        ],
      ),
    );
  }
}

class _RoundSummary {
  final int round;
  final String puzzleTitle;
  final String winner;
  final bool teamACorrect;
  final bool teamBCorrect;

  _RoundSummary({
    required this.round,
    required this.puzzleTitle,
    required this.winner,
    required this.teamACorrect,
    required this.teamBCorrect,
  });
}
