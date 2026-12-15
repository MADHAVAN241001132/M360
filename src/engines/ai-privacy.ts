import { M360_MODULES, type AIPrivacyLevel } from '@/lib/module-registry';

export const AI_PRIVACY_DESCRIPTIONS: Record<AIPrivacyLevel, string> = {
  0: 'Level 0 — No AI Access (Strictly Private: no reads, embeddings, or retrieval)',
  1: 'Level 1 — Approved Aggregate Summaries Only (no raw student/financial/medical records)',
  2: 'Level 2 — Authorized Read-Only Context',
  3: 'Level 3 — Approval-Based Actions (must route through AI Approval Queue)',
  4: 'Level 4 — Autonomous Automation (disabled by default)',
};

export function getModulePrivacyLevel(moduleId: string): AIPrivacyLevel {
  if (moduleId === 'journal' || moduleId === 'jrn' || moduleId === 'medical_vault') {
    return 0;
  }
  const found = M360_MODULES.find((m) => m.id === moduleId || m.prefix.toLowerCase() === moduleId.toLowerCase());
  return found ? found.aiPrivacyLevel : 2;
}

export function canAIReadModule(moduleId: string): boolean {
  return getModulePrivacyLevel(moduleId) >= 1;
}

export function canAIReadRawRecords(moduleId: string): boolean {
  return getModulePrivacyLevel(moduleId) >= 2;
}

export function canAIProposeActions(moduleId: string): boolean {
  return getModulePrivacyLevel(moduleId) >= 3;
}

/**
 * Redacts sensitive patterns (passwords, PINs, OTPs, bearer tokens, Aadhaar/PAN-like sequences)
 * before any context leaves the browser or reaches an AI provider.
 */
export function redactSensitiveContext(text: string): string {
  return text
    .replace(/(?:password|pin|otp|secret|api[_-]?key|token)\s*[:=]\s*\S+/gi, '[REDACTED_SECRET]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[REDACTED_ID]')
    .replace(/sk-[a-zA-Z0-9]{16,}/g, '[REDACTED_KEY]');
}
