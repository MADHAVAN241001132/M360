# M360 — Issue #02 Module Architecture Expansion Report

## Previous vs. Updated Architecture
- **Previous:** Single-page module views with basic tab switches over a subset of tables.
- **Updated:** Multi-level contextual navigation (`Global Rail → Module → Dedicated Submodule Route → Workspace`) with:
  - Contextual submodule sidebar (`src/lib/submodule-registry.ts`) on desktop (`xl+`)
  - Scrollable horizontal submodule pill bar on tablet/mobile
  - Dedicated nested URL routes supporting direct navigation and browser refresh

## Expanded Priority Modules
1. **ZENTRO Networks (`ZEN-01`..`ZEN-13`):** 12 dedicated routes covering CEO Command Centre (live financial bar chart & KPIs), Projects, Products, Team Management (non-auth records), Business Tasks (linked to Universal `tasks` table), Clients, CRM & Sales Pipeline, Proposals & Quotations, Business Finance (isolated from Personal Finance), Meetings & Minutes, Strategy & Risks, and Business Analytics.
2. **RM Tuition Center (`RMT-01`..`RMT-17`):** 13 dedicated routes covering Tuition Command Centre, Students, Batches, Attendance, Syllabus (PCM hierarchy), Homework, Question Bank, Question Paper Studio (interactive TN State Board 70-mark Physics builder + PDF export + answer key toggle), Tests, Marks & Auto Ranks, Fees & Accounts, Parent Communication, and Study Materials.
3. **EduSpark (`EDU-01`..`EDU-16`):** 7 dedicated routes covering Founder Command Centre (verified impact KPIs), Mentees, Mentorship Sessions, Educational Programs, Institutions & Outreach Pipeline, Events & Seminars, and Volunteers.
4. **Placement & Career Preparation (`PLC-01`..`PLC-20`):** 6 dedicated routes covering Placement Command Centre, DSA & Skill Roadmap (DSA/CS/System Design/Aptitude/Reasoning/Verbal), Coding Problem Tracker, Mock Interview Studio, Job Applications, and Resume Studio.
5. **AI Personal Assistant (`AIA-01`..`AIA-07`):** 5 dedicated routes covering Conversation Studio, Approval Queue (L3), Memory Manager, Privacy Matrix (L0–L4), and Provider Configuration & Diagnostics.

## Database Expansion (Non-Destructive)
- Applied migration: `supabase/migrations/0008_module_expansion.sql`
- **20 new relational tables added** (total public tables increased from **56 → 76**), all with UUID PKs, owner foreign keys, RLS policies, and `authenticated` role grants.
- Zero existing owner data deleted; zero tables dropped.
