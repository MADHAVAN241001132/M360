# M360 — Implementation Plan & Architecture

- **Application:** M360 — Your Life. In Every Dimension.
- **Owner:** Madhavan (single-owner private application)
- **Design System:** Monochrome Intelligence (`light`, `oled`, `soft-dark`, `system`)
- **Stack:** React 18, TypeScript (strict), Vite 6, Tailwind CSS, React Router 7, TanStack Query, Zustand, Recharts, Dexie.js + Workbox PWA, jsPDF, ExcelJS, Supabase (Auth, PostgreSQL + RLS, Storage, RPCs), Vercel Serverless (`/api/ai.ts`).

## 8 Executed Stages

1. **Stage 1 — Foundation:** Project scaffold, Tailwind Monochrome Intelligence tokens, PWA manifest & SVG icons, AuthProvider, ThemeProvider, AppShell (Desktop Rail + Contextual Sidebar + Global Header + Mobile Floating Dock), CommandPalette (Ctrl+K), QuickCaptureDialog, ErrorBoundary, Vercel SPA rewrites (`vercel.json`).
2. **Stage 2 — Productivity:** Daily Planner & Calendar (15 Adaptive Day Modes, realistic capacity with no 8h ceiling, protected time, Kanban), Goals & Vision Board (SMART goals, 1Y–10Y horizons, interactive vision board with undo/redo/PDF export, verified outcomes), Habits & Routine Tracker (positive/reduction habits, rest days, partial completion, minimum-effort fallback).
3. **Stage 3 — Business & Education:** ZENTRO Networks (Projects, CRM, Team records, separate Business Finance), Placement & Career Prep (DSA tracker, Applications pipeline), RM Tuition Center (11th & 12th TN State Board PCM, 70-mark Physics pattern, marks & auto rank calculator), EduSpark (Mentees, Workshops/Outreach).
4. **Stage 4 — Academics & Growth:** College & Academics (Weighted CGPA, 75% OD attendance eligibility, Exams/NPTEL/Hackathons), Personal Development, English Communication (Tamil meanings, Tanglish support, mic permission), Knowledge & Learning Hub (Markdown notes, offline cache, flashcards), Achievements & Milestones (verified STAR stories & resume bullets).
5. **Stage 5 — Personal Life:** Health & Fitness (Workouts, daily biometrics, locked Level 0 Medical Vault), Personal Finance (separate from ZENTRO, Hide Balance toggle, zero bank credentials/PINs/OTPs), Family & Relationships (protected family time, emergency contacts, no relationship scoring), Journal & Self Reflection (strict Level 0 AI isolation), Entertainment & Recreation (rest never penalized).
6. **Stage 6 — Intelligence:** AI Personal Assistant (server-side Gemini/OpenAI/Claude `/api/ai` proxy, English/Tanglish, Approval Queue, Memory manager, Level 0–4 Privacy Matrix), Life Analytics (Recharts Life Radar, missing-data-vs-zero completeness indicator, correlation disclaimer, PDF/Excel export).
7. **Stage 7 — System:** Integration Centre (all 67 integrations with honest statuses), Reports & Exports Centre (PDF, Excel, CSV, JSON), Data/Backup & Audit Centre, Offline & Sync Centre (Dexie queue & conflict resolution), Security Centre, Automation Studio, Settings & PWA.
8. **Stage 8 — Verification:** Supabase live migrations (7 files, 56 tables), 14 private storage buckets, strict RLS verification, live owner auth & CRUD integration test, unit tests, TypeScript check, ESLint, production build with Workbox SW, and localhost browser verification.
