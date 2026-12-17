# M360 — Strict Reconstruction Audit & Relational Architecture

- **Branch:** `m360-experience-v2` (branched from `main`, not pushed or deployed)
- **Verified Localhost URL:** `http://localhost:5173/`

## Root Causes Addressed
1. **Disconnected Entity Records:** Prior workspaces relied on text fields and isolated CRUD views without batch enrolments, attendance session drafts, or clickable 360° profiles.
2. **Missing Actionable Contact Controls:** Phone numbers, WhatsApp, emails, GitHub repos, deployment URLs, and meeting links were rendered as plain text.
3. **Storage Bucket RLS:** `m360-private-docs` required explicit owner-scoped `storage.objects` policies (`0011_storage_rls_policies.sql`) for authenticated uploads and signed URLs.

## Implemented Reconstruction Architecture
- **Migrations Applied (`0001`–`0012`):** **88 public tables** + **15 private Storage buckets**.
  - `0012_reconstruction_relational_v2.sql`: Added `tuition_enrolments`, `tuition_attendance_sessions` (`draft` → `submitted` workflow), `tuition_classes`, `eduspark_program_enrolments`, student/parent contact fields, and ZENTRO team/client/meeting relational fields.
- **Universal Components:**
  - `src/components/shared/ContactActions.tsx`: Validated `tel:`, `wa.me`, `mailto:`, safe `http(s):` links (`ActionableLink` for GitHub, Deployment, Website, Meeting), and clipboard copy.
  - `src/components/shared/EntitySelector.tsx`: Searchable single/multi-select entity picker with archived filtering.
  - `src/components/shared/UniversalFileManager.tsx`: Private upload (25 MB limit, allowlisted extensions), 5-minute signed URLs, and inline preview.
- **RM Tuition Reconstruction:** `BatchDetailsPage.tsx` (roster, enrol existing student, transfer out, attendance/tests/homework tabs), `AttendanceRosterView` (Draft → Submit → Edit with unmarked guard & counters), `Student360Page.tsx`, `TuitionWorkspace.tsx` (Classes, Subjects, Bulk Marks).
- **ZENTRO Reconstruction:** `ZentroProfiles.tsx` (`ZentroProject360Page`, `ZentroTeam360Page`, `ZentroClient360Page`), `ZentroMeetingsWorkspace` (team/client selectors, `ActionableLink`, PDF minutes, follow-up tasks -> Universal Planner).
- **EduSpark Reconstruction:** `EduSparkProfiles.tsx` (`Mentee360Page`, `Institution360Page`, `ProgramDetailsPage` with enrolment roster, attendance & certificate issuance).
- **Global Systems:** `CommandCentrePage.tsx` (Bento Hero, SVG progress ring, 6-tile Life in Numbers, 9 presets), `AutomationStudio.tsx`, `ActivityTimelinePage.tsx`, `CommandPalette.tsx` (live DB search).
