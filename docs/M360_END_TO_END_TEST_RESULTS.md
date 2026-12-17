# M360 — End-to-End, Contact Action & Database Migration Verification

## Automated Test Suite (`npm test`) — 6/6 Files, 13/13 Tests Passing
1. `tests/unit/engines.test.ts` (7 tests) — Day modes, capacity calculation, ranking, AI privacy levels.
2. `tests/integration/supabase-live.test.ts` (1 test) — Unauthenticated RLS blocking + owner CRUD + RPCs.
3. `tests/integration/rm-tuition-e2e.test.ts` (1 test) — Batch → Student → Attendance → Homework → Marks → Fees → Comms → Edit/Archive → PDF & Level 0 exclusion.
4. `tests/integration/experience-v2-e2e.test.ts` (1 test) — ZENTRO, EduSpark, Placement, private Storage upload + signed URL + `m360_entity_links` + `m360_automation_rules`.
5. `tests/integration/reconstruction-v2.test.ts` (2 tests) — `normalizePhoneForDial`, `normalizePhoneForWhatsApp`, `isSafeHttpUrl` (blocks `javascript:`), plus live DB persistence for `tuition_enrolments`, `tuition_attendance_sessions` (`draft` → `submitted` → edit without duplicate), `zentro_meetings` (`participant_member_ids`), and `eduspark_program_enrolments`.
6. `tests/integration/ai-live.test.ts` (1 test) — Live Gemini model discovery (`gemini-3.5-flash-lite`, excludes `gemini-2.5-flash`), Level 0 blocking (`403`), and genuine Gemini inference.

## Manual Git Deployment Commands (Owner Review First)
```bash
git status
git add -A
git commit -m "feat(m360): Experience 2.0 relational reconstruction, contact actions, and 360 profiles"
git push -u origin m360-experience-v2
```
