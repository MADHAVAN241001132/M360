# M360 — Database Schema Summary

- **Supabase Project Reference:** `dxmpzxupwmkdxhbbftfy`
- **Applied Migrations:** 7 (`0001_core_foundation.sql` through `0007_role_grants.sql`)
- **Total Public Tables:** 56 (55 domain/system tables + `_m360_migrations` tracking table)
- **Row-Level Security:** Enabled on all 55 domain/system tables (`auth.uid() = owner_id` or `auth.uid() = id`).
- **Private Storage Buckets (14, all `public: false`):**
  `m360-profile`, `m360-documents`, `m360-zentro`, `m360-tuition`, `m360-academics`, `m360-knowledge`, `m360-certificates`, `m360-achievements`, `m360-vision-boards`, `m360-health-vault`, `m360-journal-vault`, `m360-finance-docs`, `m360-reports`, `m360-backups`.

## Key RPC Functions

- `public.get_command_centre_summary()` — returns live owner-scoped counts without exposing Level 0 Journal content.
- `public.get_module_ai_privacy_level(p_module text)` — enforces Level 0 for `journal`, `jrn`, and `medical_vault`.
- `public.handle_updated_at()` — trigger updating `updated_at` and incrementing `version` for offline conflict detection.
