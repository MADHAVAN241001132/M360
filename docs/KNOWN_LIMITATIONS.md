# M360 — Known Limitations & External Dependencies

1. **AI Provider Keys Not Yet Supplied:** `GEMINI_API_KEY`, `OPENAI_API_KEY`, and `ANTHROPIC_API_KEY` are blank in `.env.local`. Calling `/api/ai` returns an honest `503` unconfigured status until keys are configured in Vercel/server environment.
2. **Third-Party OAuth Integrations (67 catalog):** Integrations marked `authorization_required` or `configuration_required` (Google Calendar/Drive/Gmail, Outlook, Notion, GitHub, Vercel, Strava, etc.) require external OAuth app credentials or API tokens.
3. **Native Health Bridges:** Apple HealthKit and Google Health Connect are not directly accessible from a web PWA; manual XML/CSV import is provided instead.
4. **Point-in-Time Recovery (PITR):** Depends on Supabase billing plan tier. Portable JSON/Excel exports are available in `/system/data` and `/system/reports`.
5. **Design References:** All 535 original HTML design files remain preserved untouched in `design/screens/` and are excluded from the deployed Vite bundle.
6. **Chunk Size Warning:** `export-engine` (ExcelJS + jsPDF) is ~1.3 MB minified (389 KB gzipped), loaded only when exporting.
