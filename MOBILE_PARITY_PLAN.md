# Mobile App — Full Web Parity Plan

## Context
The mobile app (Flutter/Riverpod) mirrors the web instructor portal (Next.js) but most instructor screens are UI stubs with hardcoded "0" values and "coming soon" toasts. The goal is to bring the mobile app to full feature parity with the web, covering every tab and action an instructor can perform on the web. Instructors authenticate via a custom JWT API (`/api/instructor/simple-auth`); their `instructor_id` is stored in `authStateProvider`. The working schedule screen (full Supabase CRUD) is the reference pattern for all other screens.

---

## Key Files

| File | Role |
|------|------|
| `lib/core/auth/auth_state.dart` | Source of `userId` for all queries |
| `lib/core/auth/instructor_auth.dart` | Dio instance with Bearer token for API calls |
| `lib/features/instructor/instructor_schedule_screen.dart` | **Reference pattern** — full CRUD with modals |
| `lib/features/instructor/instructor_shell.dart` | Bottom nav — no changes needed |
| `lib/features/dashboard/instructor_dashboard.dart` | Stats stub — wire to real DB |
| `lib/features/instructor/instructor_students_screen.dart` | Stub |
| `lib/features/instructor/instructor_courses_screen.dart` | Stub |
| `lib/features/instructor/instructor_assignments_screen.dart` | Stub |
| `lib/features/instructor/instructor_reports_screen.dart` | Stub |
| `lib/features/instructor/instructor_profile_screen.dart` | Partial |
| `lib/features/messages/student_messages_screen.dart` | Partial |
| `lib/features/messages/chat_screen.dart` | Stub |
| `lib/shared/providers/messages_provider.dart` | Implemented |
| `lib/shared/models/message.dart` | Implemented |
| `supabase/migrations/create-messages-table.sql` | DB schema reference |

New files to create:
- `lib/features/instructor/instructor_announcements_screen.dart`
- `lib/features/instructor/instructor_projects_screen.dart`
- `lib/shared/providers/instructor_provider.dart` (students, courses, assignments, announcements, projects, stats)

---

## Navigation

**Bottom nav stays as-is:** Dashboard | Students | Courses | Schedule | Messages | Profile

Projects, Announcements, and Reports move to the **Profile screen → "More" section**:
- Update `instructor_profile_screen.dart` to add a "More" section with list tiles for:
  - Projects → `/instructor/projects`
  - Announcements → `/instructor/announcements`
  - Reports → `/instructor/reports`

---

## Phase 1 — Data Fixes & Copy Corrections

### 1a. Messages copy fix
**File:** `student_messages_screen.dart`

The empty state shows "Start a conversation with your instructor" regardless of role. Check `authStateProvider` role; for instructors show "No student conversations yet" and hide "Find Your Instructor" button.

### 1b. Dashboard live stats
**File:** `instructor_dashboard.dart`
**New provider:** `InstructorStatsNotifier` in `instructor_provider.dart`

Wire up 4 Supabase count queries:
- Students: `enrollments.count()`
- Courses: `courses.count()` filtered by instructor
- Assignments: `assignments.count().eq('created_by', userId)`
- Schedule: `instructor_schedule.count().eq('instructor_id', userId).gte('start_time', now)`

---

## Phase 2 — Students Screen
**File:** `instructor_students_screen.dart`
**DB table:** `enrollments` (id, child_name, parent_name, email, parent_email, age_band, course_enrolled, created_at)

1. Create `InstructorStudentsNotifier` in `instructor_provider.dart`:
   - `fetchStudents()`: `supabase.from('enrollments').select('*').order('created_at', ascending: false)`
   - State: list, loading, error, search query
   - `searchStudents(query)`: filter by child_name or email in-memory

2. Update screen:
   - Live stat counts (total, active)
   - `ListView.builder` of student cards: avatar (initials), child_name, parent_email, age_band, course_enrolled, join date
   - Tap card → bottom sheet with full details + "Message" button → navigates to `/instructor/messages/chat/{studentEmail}`
   - Age group filter chips: All / 6-9 / 10-13 / 14-17
   - Search by name/email

---

## Phase 3 — Courses Screen
**File:** `instructor_courses_screen.dart`
**API:** `GET /api/instructor/courses` via authenticated Dio (courses table uses instructor name text field, not UUID FK)

1. Create `InstructorCoursesNotifier` in `instructor_provider.dart`:
   - Fetch via `GET /api/instructor/courses` using Dio with Bearer token
   - State: courses list, loading, error
   - CourseItem model: id, title, description, status, category, level, ageGroup, enrollmentCount, imageUrl

2. Update screen:
   - `GridView` of course cards (thumbnail, title, status badge, age group, level)
   - "Create Course" bottom sheet form → POST `/api/instructor/courses`
   - Tap course → detail bottom sheet + Edit button → PUT `/api/instructor/courses/{id}`
   - Filter chips: All / Active / Draft
   - Search by title

---

## Phase 4 — Assignments Screen (Instructor View)
**File:** `instructor_assignments_screen.dart`
**DB tables:** `assignments`, `assignment_submissions`

1. Create `InstructorAssignmentsNotifier` in `instructor_provider.dart`:
   - `fetchAssignments()`: `supabase.from('assignments').select('*').eq('created_by', instructorId).order('due_date')`
   - `createAssignment(data)`: insert
   - `fetchSubmissions(assignmentId)`: `supabase.from('assignment_submissions').select('*').eq('assignment_id', assignmentId)`
   - `gradeSubmission(id, score, feedback)`: update status='graded', score, feedback, graded_by

2. Update screen:
   - List: title, due date, age group, points, status badge
   - "Create Assignment" button → modal (title, description, instructions, age_group, due_date, points, difficulty_level)
   - "Submissions" button per assignment → bottom sheet listing submissions with grade form (score 0-100, feedback)
   - Filter: All / Active / Draft / Archived

---

## Phase 5 — Chat Screen (Full Implementation)
**File:** `chat_screen.dart`
**Provider:** `chatMessagesProvider` (already implemented, keyed by studentEmail)

1. Replace `_buildPlaceholderChat()` with real message list:
   - Watch `chatMessagesProvider(widget.otherUserId)` (otherUserId = studentEmail)
   - `ListView.builder` with message bubbles:
     - Instructor messages: right-aligned, primary color background
     - Student messages: left-aligned, card background
     - Timestamp below each message
   - Auto-scroll to bottom on load and new message
   - Set `Message.currentUserId` from auth on `initState`

2. After `sendMessage` succeeds → invalidate `chatMessagesProvider(studentEmail)` to reload

3. Poll for new messages every 5 seconds via `Timer.periodic` in `initState`, cancelled in `dispose`

4. Fix AppBar title: show student email instead of hardcoded "Instructor"

---

## Phase 6 — Projects Screen (New Feature)
**File to create:** `lib/features/instructor/instructor_projects_screen.dart`
**DB tables:** `projects`, `project_submissions`

1. Add `InstructorProjectsNotifier` to `instructor_provider.dart`:
   - `fetchProjects()`: `supabase.from('projects').select('*').eq('created_by', instructorId)`
   - `createProject(data)`: insert
   - `fetchSubmissions(projectId)`: `supabase.from('project_submissions').select('*').eq('project_id', projectId)`
   - `gradeSubmission(id, score, feedback)`: update

2. Create screen (same pattern as assignments):
   - Project cards: title, description, due date, max_score, status
   - "Create Project" → modal (title, description, instructions, age_group, due_date, max_score)
   - "Submissions" → bottom sheet with repo_url, live_url links + grade form

3. Add route `/instructor/projects` to `router.dart`
4. Accessible from Profile screen → "More" section

---

## Phase 7 — Announcements Screen (New Feature)
**File to create:** `lib/features/instructor/instructor_announcements_screen.dart`
**DB table:** `announcements` (id, title, content, target_audience, is_pinned, author_id, created_at)

1. Add `InstructorAnnouncementsNotifier` to `instructor_provider.dart`:
   - `fetchAnnouncements()`: `supabase.from('announcements').select('*').order('is_pinned', ascending: false).order('created_at', ascending: false)`
   - `createAnnouncement(title, content, targetAudience, isPinned)`: insert with `author_id = instructorId`

2. Create screen:
   - Feed-style list: pinned first (with pin icon), title, content preview, audience badge, timestamp
   - FAB "New Post" → modal (title, content, target_audience dropdown: Everyone/Students Only/Instructors Only, pin toggle)

3. Add route `/instructor/announcements` to `router.dart`
4. Accessible from Profile screen → "More" section

---

## Phase 8 — Profile Edit
**File:** `instructor_profile_screen.dart`

1. Wire auth data: replace hardcoded `instructor@coastedcode.com` with actual email from `authStateProvider`
2. "Edit Profile" → bottom sheet form (name, email, phone, bio, specialization) → PUT `/api/instructor/profile`
3. "Change Password" → form (current + new password) → POST `/api/instructor/settings/security`
4. "Theme" toggle → persist to SharedPreferences
5. Add "More" section with tiles for Projects, Announcements, Reports

---

## Phase 9 — Reports/Analytics (Real Data)
**File:** `instructor_reports_screen.dart`

Wire up the 4 cards with aggregated data:
- **Student Performance**: avg score from `assignment_submissions` graded by this instructor
- **Game Results**: count of `game_sessions` hosted by this instructor
- **Course Analytics**: completion rates from `progress` table
- **Export Data**: CSV of students/scores via `share_plus` (if available), else show "coming soon"

Replace chart placeholder containers with stat tiles or `fl_chart` if already in pubspec.

---

## Shared Provider File
**New file:** `lib/shared/providers/instructor_provider.dart`

Contains all instructor notifiers:
- `instructorStatsProvider` — dashboard counts
- `instructorStudentsProvider` — students list
- `instructorCoursesProvider` — courses (via Dio API)
- `instructorAssignmentsProvider` — assignments + grading
- `instructorProjectsProvider` — projects + grading
- `instructorAnnouncementsProvider` — announcements

---

## Execution Order
1. Phase 1 — copy fix + dashboard stats (unblocks visible issues immediately)
2. Phase 5 — chat screen (completes already-wired messages)
3. Phase 2 — students (highest usage)
4. Phase 3 — courses
5. Phase 4 — assignments
6. Phase 6 — projects (new screen)
7. Phase 7 — announcements (new screen)
8. Phase 8 — profile edit
9. Phase 9 — reports (lowest priority)

---

## Verification Checklist
- [ ] `flutter analyze` — no errors
- [ ] Dashboard shows real non-zero counts
- [ ] Students tab: search, tap student, tap Message → correct chat
- [ ] Courses tab: create draft course, appears in list
- [ ] Assignments tab: create assignment, grade a submission
- [ ] Chat: send message, appears right-aligned, auto-scrolls
- [ ] Projects tab: create project, grade submission
- [ ] Announcements tab: create pinned post, appears first
- [ ] Profile: edit name, header updates
- [ ] Profile "More" → Projects, Announcements, Reports all navigate correctly
