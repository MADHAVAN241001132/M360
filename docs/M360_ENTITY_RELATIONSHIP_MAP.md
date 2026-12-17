# M360 — Entity Relationship Map & Database Migration Report

- **Migrations Applied:** `0001` through `0011` (`node scripts/run-migrations.mjs`)
- **Total Public Tables:** `84`
- **Private Storage Buckets:** `15` (including `m360-private-docs` with owner-scoped `storage.objects` RLS policies in `0011_storage_rls_policies.sql`)

## Core Relational Links
- **Universal Links (`m360_entity_links`):** `(owner_id, source_type, source_id, target_type, target_id, relationship_type)` connects any entity to `m360_documents`, `tasks`, `calendar_events`, `goals`, or sibling records without duplication.
- **RM Tuition:** `tuition_academic_years`, `tuition_subjects`, `tuition_batches` → `tuition_students` (canonical UUID) → `tuition_attendance`, `tuition_homework_submissions`, `tuition_tests`, `tuition_marks`, `tuition_fees`, `tuition_parent_comms`, and `m360_documents`.
- **ZENTRO Networks:** `zentro_clients` & `zentro_team_members` → `zentro_projects` → `zentro_meetings` & `tasks`.
- **EduSpark:** `eduspark_institutions` & `eduspark_mentees` → `eduspark_programs` & `eduspark_sessions`.
- **Automation & Audit:** `m360_automation_rules` → `m360_automation_logs` and `m360_activity_logs` (secret-redacted).
