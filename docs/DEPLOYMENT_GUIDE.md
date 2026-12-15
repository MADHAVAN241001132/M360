# M360 — Vercel Deployment Guide

## Build Settings

- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Rewrites:** Configured in `vercel.json` (`/api/*` routed to Serverless Functions; all other non-asset routes rewritten to `/index.html`).

## Required Vercel Environment Variables

### Frontend (exposed in Vite bundle)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_APP_NAME=M360`
- `VITE_APP_OWNER=Madhavan`

### Server-only (Vercel Functions — NEVER prefix with `VITE_`)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY` (optional, enables Gemini in `/api/ai`)
- `OPENAI_API_KEY` (optional, enables OpenAI in `/api/ai`)
- `ANTHROPIC_API_KEY` (optional, enables Claude in `/api/ai`)

## Supabase Auth Redirects

Add your deployed Vercel domain (`https://<your-project>.vercel.app/login`) and `http://localhost:5173/login` in Supabase Auth → URL Configuration → Redirect URLs.
