# M360 — AI Privacy Matrix (Levels 0–4)

| Level | Policy | Modules |
| :--- | :--- | :--- |
| **Level 0** | No AI reads, embeddings, retrieval, or indirect leakage | Journal & Self Reflection (`jrn`), HFT Medical Vault (`medical_vault`) |
| **Level 1** | Approved aggregate summaries only (no raw sensitive records) | RM Tuition Center (`rmt`), Health & Fitness (`hft`), Personal Finance (`fin`), Family & Relationships (`fam`) |
| **Level 2** | Authorized read-only context | ZENTRO Networks (`zen`), EduSpark (`edu`), College & Academics (`col`), Personal Development (`pdv`), Knowledge & Learning Hub (`knw`), Achievements (`ach`), Recreation (`rec`), AI Assistant (`aia`), Life Analytics (`ana`) |
| **Level 3** | Approval-based actions (routed via `ai_approval_queue`) | Daily Planner (`pln`), Goals & Vision Board (`gvb`), Habits & Routine Tracker (`hab`), Placement & Career Prep (`plc`), English Communication (`eng`) |
| **Level 4** | Autonomous execution | **None enabled by default** |

Server-side enforcement lives in `/api/ai.ts` and PostgreSQL RPC `get_module_ai_privacy_level`.
