import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/theme/app_theme.dart';
import '../../../shared/models/app_models.dart';
import '../../../shared/widgets/app_widgets.dart';

/// Student lobby — shows teams, waits for instructor to broadcast game-start
class TugLobbyScreen extends StatefulWidget {
  final String gameId;
  final String playerId;
  final String roomCode;
  final String displayName;

  const TugLobbyScreen({
    super.key,
    required this.gameId,
    required this.playerId,
    required this.roomCode,
    required this.displayName,
  });

  @override
  State<TugLobbyScreen> createState() => _TugLobbyScreenState();
}

class _TugLobbyScreenState extends State<TugLobbyScreen> {
  final _supabase = Supabase.instance.client;
  List<TowTeam> _teams = [];
  List<TowPlayer> _players = [];
  String? _myTeamId;
  RealtimeChannel? _lobbyChannel;

  @override
  void initState() {
    super.initState();
    _loadTeams();
    _subscribeToLobby();
  }

  @override
  void dispose() {
    _lobbyChannel?.unsubscribe();
    super.dispose();
  }

  Future<void> _loadTeams() async {
    try {
      final teamsData = await _supabase
          .from('tow_teams')
          .select()
          .eq('game_id', widget.gameId);
      final playersData = await _supabase
          .from('tow_players')
          .select()
          .eq('game_id', widget.gameId);
      if (mounted) {
        setState(() {
          _teams = (teamsData as List).map((t) => TowTeam.fromJson(t)).toList();
          _players =
              (playersData as List).map((p) => TowPlayer.fromJson(p)).toList();
          // Find my current team
          final me = _players.where((p) => p.id == widget.playerId).toList();
          if (me.isNotEmpty) _myTeamId = me.first.teamId;
        });
      }
    } catch (_) {}
  }

  void _subscribeToLobby() {
    _lobbyChannel = _supabase
        .channel('tow-lobby-${widget.roomCode}')
        .onBroadcast(
          event: 'game-start',
          callback: (payload) {
            if (mounted) {
              context.pushReplacement(
                '/student/games/tug-of-code/play',
                extra: {
                  'gameId': widget.gameId,
                  'playerId': widget.playerId,
                  'teamId': _myTeamId,
                  'roomCode': widget.roomCode,
                  'displayName': widget.displayName,
                },
              );
            }
          },
        )
        .onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: 'tow_players',
          filter: PostgresChangeFilter(
              type: PostgresChangeFilterType.eq,
              column: 'game_id',
              value: widget.gameId),
          callback: (_) => _loadTeams(),
        )
        .subscribe();
  }

  Future<void> _joinTeam(String teamId) async {
    try {
      await _supabase
          .from('tow_players')
          .update({'team_id': teamId}).eq('id', widget.playerId);
      setState(() => _myTeamId = teamId);
    } catch (e) {
      if (mounted) showError(context, 'Failed to join team');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: AppTheme.primaryGradientDecoration,
        child: SafeArea(
          child: Column(
            children: [
              // Header
              Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    GestureDetector(
                      onTap: () => context.pop(),
                      child: const Icon(Icons.arrow_back_ios,
                          color: AppTheme.textSecondary),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Tug of Code',
                              style:
                                  Theme.of(context).textTheme.titleLarge),
                          Text('Room: ${widget.roomCode}',
                              style: const TextStyle(
                                  color: AppTheme.textSecondary,
                                  fontSize: 12)),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppTheme.accentGreen.withOpacity(0.2),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: const Text(
                        'LOBBY',
                        style: TextStyle(
                            color: AppTheme.accentGreen,
                            fontWeight: FontWeight.w700,
                            fontSize: 11),
                      ),
                    ),
                  ],
                ),
              ),

              const Padding(
                padding: EdgeInsets.symmetric(horizontal: 20),
                child: Text(
                  'Choose your team below. Game starts when the instructor begins.',
                  style: TextStyle(
                      color: AppTheme.textSecondary, fontSize: 13, height: 1.5),
                ),
              ),
              const SizedBox(height: 24),

              // Teams
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: _teams.map((team) {
                    final isMyTeam = _myTeamId == team.id;
                    final teamPlayers =
                        _players.where((p) => p.teamId == team.id).toList();
                    final color = team.color == 'red'
                        ? AppTheme.accentRed
                        : AppTheme.accentBlue;

                    return Expanded(
                      child: GestureDetector(
                        onTap: () => _joinTeam(team.id),
                        child: Container(
                          margin: EdgeInsets.only(
                              right: team == _teams.first ? 8 : 0,
                              left: team == _teams.last ? 8 : 0),
                          padding: const EdgeInsets.all(16),
                          decoration: BoxDecoration(
                            color: isMyTeam
                                ? color.withOpacity(0.2)
                                : AppTheme.backgroundCard.withOpacity(0.6),
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: isMyTeam
                                  ? color
                                  : Colors.white.withOpacity(0.1),
                              width: isMyTeam ? 2 : 1,
                            ),
                          ),
                          child: Column(
                            children: [
                              Text(
                                team.side == 'left' ? '🔵' : '🔴',
                                style: const TextStyle(fontSize: 32),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                team.name,
                                style: TextStyle(
                                  color: isMyTeam
                                      ? color
                                      : AppTheme.textPrimary,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                '${teamPlayers.length} player${teamPlayers.length != 1 ? "s" : ""}',
                                style: const TextStyle(
                                    color: AppTheme.textSecondary,
                                    fontSize: 12),
                              ),
                              if (isMyTeam) ...[
                                const SizedBox(height: 6),
                                const Text('✓ You',
                                    style: TextStyle(
                                        color: AppTheme.accentGreen,
                                        fontSize: 11,
                                        fontWeight: FontWeight.w700)),
                              ],
                            ],
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),

              const SizedBox(height: 24),

              // Players list
              Expanded(
                child: ListView.separated(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  itemCount: _players.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (_, i) {
                    final p = _players[i];
                    final isMe = p.id == widget.playerId;
                    final team = _teams
                        .where((t) => t.id == p.teamId)
                        .toList();
                    final teamName = team.isNotEmpty ? team.first.name : 'No team';
                    return Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: isMe
                            ? AppTheme.primaryColor.withOpacity(0.1)
                            : AppTheme.backgroundCard.withOpacity(0.5),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 14,
                            backgroundColor:
                                AppTheme.primaryColor.withOpacity(0.3),
                            child: Text(
                              p.displayName[0].toUpperCase(),
                              style: const TextStyle(
                                  color: AppTheme.primaryLight,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              p.displayName + (isMe ? ' (You)' : ''),
                              style: TextStyle(
                                color: isMe
                                    ? AppTheme.primaryLight
                                    : AppTheme.textPrimary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          Text(teamName,
                              style: const TextStyle(
                                  color: AppTheme.textTertiary, fontSize: 12)),
                        ],
                      ),
                    );
                  },
                ),
              ),

              // Waiting indicator
              const Padding(
                padding: EdgeInsets.all(20),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    SizedBox(
                      width: 16,
                      height: 16,
                      child: CircularProgressIndicator(
                        color: AppTheme.primaryColor,
                        strokeWidth: 2,
                      ),
                    ),
                    SizedBox(width: 10),
                    Text(
                      'Waiting for instructor to start...',
                      style: TextStyle(color: AppTheme.textSecondary),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
