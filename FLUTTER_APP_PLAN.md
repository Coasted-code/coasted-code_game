# Coasted Code — Flutter Mobile App Implementation Plan

## Context

The Coasted Code platform is a Next.js web app with 6 educational games. The goal is to build a Flutter mobile app that:
- Shares the same Supabase backend (students log in once, works on web + app)
- Supports both students and instructors
- Allows cross-platform sessions (instructor hosts on web, students join on mobile, or vice versa)
- Covers all 6 games: Coasted Quiz, Tug of Code, Code Quest, CodeLingo, Maths Challenge, Code Relay

---

## Backend Summary (from web app exploration)

### Auth
| Role | Mechanism | Storage |
|------|-----------|---------|
| Student | Supabase Auth (email/password) | Supabase SDK (auto) |
| Instructor | Custom JWT via `/api/instructor/simple-auth` | `localStorage.instructorToken` → Flutter: secure storage |

### Env vars needed in Flutter
- `SUPABASE_URL` = value of `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY` = value of `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Game Backend Complexity

| Game | Backend | Realtime | API Routes |
|------|---------|----------|------------|
| Tug of Code | Supabase tables + realtime channels | Yes (3 channels) | None |
| Coasted Quiz | Supabase tables | Polling (1s) | `/api/quiz/session` |
| Math Challenge | Client-side only | No | `/api/math-challenge/leads` (optional) |
| Code Quest | Client-side only | No | None |
| CodeLingo | Client-side only | No | None |
| Code Relay | Client-side only | No | None |

### Key Supabase Tables
- `users` — student profiles
- `instructors` — instructor profiles (separate from Supabase Auth)
- `tow_games`, `tow_teams`, `tow_players`, `tow_questions`, `tow_rounds` — Tug of Code
- `game_sessions`, `session_players`, `quiz_questions`, `session_answers` — Coasted Quiz
- `math_challenge_leads` — Math Challenge email capture
- `cq_players`, `cq_levels`, `cq_sessions` — Code Quest (DB-backed progress)

---

## Flutter App Architecture

### Tech Stack
| Concern | Package |
|---------|---------|
| Supabase | `supabase_flutter` |
| State management | `flutter_riverpod` |
| Navigation | `go_router` |
| Secure storage | `flutter_secure_storage` |
| Local persistence | `shared_preferences` |
| HTTP client | `dio` |
| Animations | `flutter_animate` |
| UI kit | Material 3 (custom theme matching web) |

### Project Structure
```
app/                         ← new folder (Flutter project root)
  lib/
    core/
      supabase/
        client.dart          # Supabase.initialize() + singleton getter
      auth/
        student_auth.dart    # Supabase email/password auth
        instructor_auth.dart # Custom JWT login, secure storage
        auth_state.dart      # Riverpod providers for current user/role
      router/
        router.dart          # go_router config with role-based guards
      theme/
        app_theme.dart       # Colors, typography matching web
    features/
      auth/
        login_screen.dart    # Role selector → student or instructor
        student_login/
        instructor_login/
      dashboard/
        student_dashboard.dart   # Game selection + progress
        instructor_dashboard.dart # Host games + manage quizzes
      games/
        coasted_quiz/
          join/              # Student: enter PIN
          play/              # Student: answer questions (polling)
          host/              # Instructor: create session, advance questions
          results/
        tug_of_code/
          create/            # Instructor: configure game
          lobby/             # Instructor host + student lobby
          play/              # Realtime buzzer + question display
          results/
        maths_challenge/
          age_select/
          play/              # Algorithmic question generation
          results/
        code_quest/
          world_map/
          level/             # Grid puzzle + block drag
          success/
        codelingo/
          home/              # Level list
          lesson/            # Code editor + run
          success/
        code_relay/
          lobby/
          play/              # Algorithm sequencing
          results/
    shared/
      widgets/               # GameCard, TimerBar, BuzzButton, ScoreBoard etc.
      models/                # Dart data classes for all Supabase tables
      utils/                 # Math question generator, puzzle picker
```

---

## Implementation Phases

### Phase 1 — Foundation
1. Create folder `app/` at `C:\Users\User2\Desktop\coasted\app`
2. Run `flutter create coasted_code` inside it
3. Add dependencies to `pubspec.yaml`:
   - `supabase_flutter`, `flutter_riverpod`, `go_router`, `flutter_secure_storage`, `shared_preferences`, `dio`, `flutter_animate`
4. Create `lib/core/supabase/client.dart` — initialize Supabase with URL + anon key
5. Create `lib/core/auth/student_auth.dart` — wraps `supabase.auth.signInWithPassword()`
6. Create `lib/core/auth/instructor_auth.dart`:
   - POST to `https://<web-domain>/api/instructor/simple-auth` with `{email, password}`
   - Store returned JWT in `flutter_secure_storage`
   - Attach `Authorization: Bearer <token>` to all subsequent instructor API calls
7. Create `lib/core/auth/auth_state.dart` — Riverpod `StateNotifierProvider` tracking role + session
8. Create `lib/core/router/router.dart` — go_router with guards:
   - `/` → role selector
   - `/student/*` → requires Supabase session
   - `/instructor/*` → requires instructor JWT

### Phase 2 — Solo Games (no backend needed)
Build these first as they are fully client-side:

#### Maths Challenge
- Port `generateQuestion(ageBand, difficulty)` logic from `app/math-challenge/page.tsx`
- Adaptive difficulty: `nextDifficulty(history, current, ageBand)`
- Badge logic: 100%=Perfect Mind, 80%=Maths Star, etc.
- Optional: POST score to `/api/math-challenge/leads` on completion

#### CodeLingo
- Port all 15 levels from `app/student/games/codelingo/page.tsx`
- Code editor widget (TextFormField with monospace font)
- Validate user code with Dart regex (port JS regex patterns exactly)
- Streak tracking via `shared_preferences`

#### Code Quest
- Port level data from `lib/code-quest/levels.ts` (grid arrays, block types)
- Build grid renderer widget (GridView)
- Drag-and-drop block tray (Draggable + DragTarget)
- Step-by-step execution animation with player movement
- Save `completedLevels` to `shared_preferences`

### Phase 3 — Multiplayer Games

#### Code Relay (client-side team game)
- Port PUZZLES array from `app/student/games/team-challenge/page.tsx`
- Port seeded LCG shuffle `pickPuzzleIndices(seed)` to Dart
- Game room via `shared_preferences` + simple code sharing
- 5-round scoring logic

#### Coasted Quiz
- **Student join:** Enter 6-digit PIN → POST `/api/quiz/session` `{action:'join', pin, nickname}`
- **Polling:** `Timer.periodic(1s)` → `supabase.from('game_sessions').select().eq('id', sessionId).single()`
- When `current_question_index` changes, fetch question from `quiz_questions`
- Submit answer: POST `/api/quiz/session` `{action:'submit_answer', ...}`
- **Instructor host:** POST to create session, receive PIN, advance index button

#### Tug of Code
- **Student join:** Enter room code → insert into `tow_players` with `user_id`
- **Team selection:** Update `tow_players.team_id`
- **Realtime subscriptions:**
  - `tow-lobby-{code}` — listen for `game-start` broadcast
  - `tow-game-{code}` — listen for `question-show`, `buzz-in`, `buzz-winner`, `answer-result`, `game-end`
- **BuzzButton:** Tap → broadcast `buzz-in` event with player + timestamp
- **Instructor host:**
  - Create game → insert `tow_games`, 2x `tow_teams`
  - Start game → broadcast `game-start` on `tow-lobby-{code}`
  - Load question → broadcast `question-show` on `tow-game-{code}`
  - Process buzz → broadcast `buzz-winner`
  - Accept/reject answer → broadcast `answer-result`, update `tow_teams.score`
  - End game → update `tow_games.status = 'finished'`, insert `tow_rounds`

### Phase 4 — Instructor Features
- Quiz creation UI: create `quizzes` + `quiz_questions` rows via Supabase
- Dashboard: list active games, past results
- Tug of Code config: subject, age range, difficulty, enable steal/streaks

---

## Shared Models (Dart)

```dart
// lib/shared/models/
tow_game.dart        // TowGame, TowTeam, TowPlayer, TowQuestion, TowRound
quiz_session.dart    // GameSession, SessionPlayer, QuizQuestion, SessionAnswer
user.dart            // AppUser (student), Instructor
code_quest.dart      // Level, GridCell, CommandType, GameSession
codelingo.dart       // Level, Badge
```

---

## Realtime Channel Architecture (Tug of Code)

```
Instructor                          Students
    |                                   |
    |-- supabase.channel('tow-lobby-{code}')
    |   .send(type:'broadcast',         |
    |          event:'game-start') -----→ students receive, navigate to play
    |                                   |
    |-- supabase.channel('tow-game-{code}')
    |   .send(event:'question-show') ---→ students see question + timer
    |                                   |
    |                              students .send(event:'buzz-in')
    |   ←-- receive buzz-in ------------|
    |   process first buzz              |
    |   .send(event:'buzz-winner') -----→ highlighted player answers
    |   .send(event:'answer-result') ---→ score updated, rope animates
    |                                   |
    |-- .send(event:'game-end') --------→ all navigate to results
```

---

## Critical File References (Web App)

| What | Web Path |
|------|----------|
| Student auth | `lib/auth.ts`, `lib/supabase/auth.tsx` |
| Instructor auth | `lib/instructor-auth.ts`, `app/api/instructor/simple-auth/route.ts` |
| Supabase client | `lib/supabase.js` |
| Tug of Code play | `app/tug-of-war/play/page.tsx` |
| Tug of Code host | `app/tug-of-war/host/page.tsx` |
| Coasted Quiz play | `app/play/[pin]/page.tsx` |
| Math Challenge | `app/math-challenge/page.tsx` |
| Code Quest | `app/student/games/code-quest/` |
| CodeLingo | `app/student/games/codelingo/page.tsx` |
| Code Relay | `app/student/games/team-challenge/page.tsx` |
| DB schema | `supabase/migrations/001_initial_schema.sql`, `003_tow_tables.sql`, `code_quest_schema.sql` |

---

## Verification Checklist

- [ ] Student logs in on web → same email/password works in Flutter app
- [ ] Instructor creates Tug of Code game on web → student joins on mobile
- [ ] Instructor creates Tug of Code game on mobile → student joins on web
- [ ] Coasted Quiz PIN generated on web → student enters PIN on mobile, sees questions advance in sync
- [ ] Math Challenge: all 3 age bands generate questions, difficulty adapts after 3 answers
- [ ] Code Quest: complete level 1 → star saved, level 2 unlocked on next app launch
- [ ] CodeLingo: complete a level → badge shown, streak increments
- [ ] Code Relay: 2 players in same room → both see same 5 puzzles in same order
