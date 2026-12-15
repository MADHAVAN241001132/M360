# M360 — Issue #01 AI Backend & API Correction Report

## Root Cause Identified
- Error: `Failed to execute 'json' on 'Response': Unexpected end of JSON input.`
- Cause: Vite's development server (`vite --port 5173`) does not execute Vercel Serverless Functions (`api/ai.ts`). Calls to `/api/ai` hit Vite's SPA fallback, returning an empty or non-JSON response that caused `resp.json()` to throw.

## Fixes Implemented
1. **Shared server-side AI handler (`server/ai-handler.ts`):**
   - Unified handler for `GET /api/ai/status`, `POST /api/ai`, and `POST /api/ai/test`.
   - Validates Supabase bearer tokens, enforces Level 0 exclusion (`journal`, `jrn`, `medical_vault` → `403`), redacts sensitive tokens, enforces 30s timeout, and returns consistent `application/json` for both success and error responses.
   - Never simulates AI responses when provider keys are unconfigured (returns honest `503` JSON with env var guidance).
2. **Vercel compatibility (`api/ai.ts`):** Thin serverless wrapper delegating to `server/ai-handler.ts`.
3. **Localhost Vite API Middleware (`vite.config.ts`):** Added `m360LocalApiPlugin()` loading server-only keys from `.env.local` (never exposed via `VITE_*`) and serving `/api/ai`, `/api/ai/status`, and `/api/ai/test` directly inside `npm run dev` on port `5173`.
4. **Hardened frontend parser (`src/modules/ai/AIAssistantWorkspace.tsx`):**
   - Replaced blind `resp.json()` with `safeFetchJson()` validating HTTP status, `Content-Type: application/json`, empty body detection, malformed JSON handling, and 35s request timeouts.
5. **Dedicated Provider Diagnostics Page (`/ai/providers`):** Shows live `configured` status from `/api/ai/status` and a real **Test Connection** button for Gemini, OpenAI, and Anthropic Claude without exposing any secret values.
