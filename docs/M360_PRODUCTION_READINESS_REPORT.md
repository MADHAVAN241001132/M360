# M360 — File Management, Cross-Module Integration & Production Readiness

## Universal File Manager & Security
- **Component:** `src/components/shared/UniversalFileManager.tsx` (embedded in `RecordDetailDrawer.tsx`, `Student360Page.tsx`, and `/system/documents`).
- **Storage:** Private Supabase Storage bucket `m360-private-docs` (25 MB limit, allowlisted extensions, zero public URLs, 5-minute signed URLs for preview/download, owner-scoped RLS via `0011_storage_rls_policies.sql`).
- **Preview Formats:** PDF, Images, Audio, Video, Plaintext/Markdown/Code/CSV, with safe download fallback for other binaries.

## Automated Verification Summary
- `npm run typecheck`: 0 errors
- `npm run lint`: 0 errors (3 pre-existing warnings)
- `npm test`: 5/5 files, 11/11 tests passing (including live Supabase RLS, RM Tuition 360° E2E, Experience 2.0 File/Relational E2E, and Gemini `gemini-3.5-flash-lite` inference)
- `npm run build`: Passed (`vite build` + `vite-plugin-pwa`, 81 precached entries)

## Manual Deployment Instructions
1. Review `git status` and commit on `m360-experience-v2` (or merge to `main` when ready).
2. Push to GitHub and deploy via Vercel (`vercel.json` + `api/ai.ts` already configured).
3. Ensure `GEMINI_API_KEY` (and optional `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) are set in Vercel Environment Variables.
