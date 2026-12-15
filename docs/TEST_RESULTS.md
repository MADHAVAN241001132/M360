# M360 — Test Results & Verification Log

Date: 2026-12-15

| Check | Command | Result |
| :--- | :--- | :--- |
| TypeScript Strict Check | `npm run typecheck` | **Passed** (0 errors) |
| ESLint | `npm run lint` | **Passed** (0 errors, 3 warnings) |
| Unit & Live Supabase Tests | `npm test` | **Passed** (2 test files, 8/8 tests passed) |
| Production Build + PWA SW | `npm run build` | **Passed** (built in 27.15s, Workbox SW precached 63 entries / 2901.67 KiB) |
| RLS Table Coverage | `node scripts/verify-supabase.mjs` | **Passed** (55/55 tables have RLS enabled; anon read denied on `tasks`) |
| Storage Buckets | `node scripts/setup-owner.mjs` | **Passed** (14/14 private buckets created) |

## Live Integration Test Scope (`tests/integration/supabase-live.test.ts`)

1. Verified unauthenticated `anon` client cannot read `tasks`.
2. Verified owner authentication (`madhavanraja01@gmail.com`).
3. Inserted, read back, and cleaned up an isolated test task (`__m360_live_test_task__`).
4. Verified `get_command_centre_summary()` and `get_module_ai_privacy_level('journal') === 0`.
