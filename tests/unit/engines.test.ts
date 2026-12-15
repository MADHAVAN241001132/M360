import { describe, expect, it } from 'vitest';
import { ADAPTIVE_DAY_MODES, calculateRealisticCapacity } from '@/engines/day-modes';
import {
  canAIProposeActions,
  canAIReadModule,
  canAIReadRawRecords,
  getModulePrivacyLevel,
  redactSensitiveContext,
} from '@/engines/ai-privacy';
import {
  calculateAttendanceEligibility,
  calculateFinanceSummary,
  calculateWeightedCGPA,
  computeDataCompleteness,
  rankTuitionMarks,
} from '@/engines/calculations';
import { INTEGRATIONS_67 } from '@/engines/integrations-catalog';
import { M360_MODULES } from '@/lib/module-registry';
import { SHARED_ENGINES_25 } from '@/engines/engine-registry';
import { COMMAND_CENTRE_WIDGETS_40 } from '@/pages/CommandCentrePage';

describe('M360 Core Architecture & Inventories', () => {
  it('registers all 19 modules, 25 shared engines, 15 day modes, 40 widgets, and 67 integrations', () => {
    expect(M360_MODULES).toHaveLength(19);
    expect(SHARED_ENGINES_25).toHaveLength(25);
    expect(ADAPTIVE_DAY_MODES).toHaveLength(15);
    expect(COMMAND_CENTRE_WIDGETS_40).toHaveLength(40);
    expect(INTEGRATIONS_67).toHaveLength(67);
  });
});

describe('Workload & Capacity Engine', () => {
  it('protects sleep/meals/personal time and does not enforce an 8-hour ceiling', () => {
    const holiday = ADAPTIVE_DAY_MODES.find((m) => m.slug === 'college-holiday')!;
    const cap = calculateRealisticCapacity(holiday, 300);
    expect(cap.availableFocusHours).toBeGreaterThan(8);
    expect(cap.protectedHours).toBeGreaterThanOrEqual(12);
    expect(cap.isOvercommitted).toBe(false);
  });
});

describe('AI Privacy Matrix (Levels 0-4)', () => {
  it('strictly locks Journal and Medical Vault at Level 0', () => {
    expect(getModulePrivacyLevel('journal')).toBe(0);
    expect(getModulePrivacyLevel('medical_vault')).toBe(0);
    expect(canAIReadModule('journal')).toBe(false);
    expect(canAIReadRawRecords('finance')).toBe(false);
    expect(canAIProposeActions('planner')).toBe(true);
    expect(canAIProposeActions('zentro')).toBe(false);
  });

  it('redacts sensitive secrets before AI routing', () => {
    const clean = redactSensitiveContext('my password=MaddySecret token: sk-1234567890abcdef1234');
    expect(clean).not.toContain('MaddySecret');
    expect(clean).toContain('[REDACTED_SECRET]');
  });
});

describe('Academic, Tuition, Finance & Analytics Calculations', () => {
  it('computes weighted CGPA and 75% OD attendance eligibility', () => {
    const cgpa = calculateWeightedCGPA([
      { credits: 4, grade: 'O' },
      { credits: 3, grade: 'A+' },
    ]);
    expect(cgpa.totalCredits).toBe(7);
    expect(cgpa.cgpa).toBe(9.57);

    const att = calculateAttendanceEligibility(40, 28, 2);
    expect(att.effectivePercent).toBe(75);
    expect(att.eligible).toBe(true);
  });

  it('ranks RM Tuition 70-mark tests with tie handling', () => {
    const ranked = rankTuitionMarks([
      { studentId: '1', studentName: 'A', marksObtained: 68, maxMarks: 70 },
      { studentId: '2', studentName: 'B', marksObtained: 68, maxMarks: 70 },
      { studentId: '3', studentName: 'C', marksObtained: 60, maxMarks: 70 },
    ]);
    expect(ranked[0].rank).toBe(1);
    expect(ranked[1].rank).toBe(1);
    expect(ranked[2].rank).toBe(3);
  });

  it('computes personal finance cash flow and distinguishes missing analytics data from zero', () => {
    const fin = calculateFinanceSummary([
      { tx_type: 'income', amount_inr: 10000 },
      { tx_type: 'expense', amount_inr: 4000 },
    ]);
    expect(fin.netCashFlow).toBe(6000);
    expect(fin.savingsRate).toBe(60);

    const comp = computeDataCompleteness(2, 6);
    expect(comp.percent).toBe(33);
    expect(comp.missingCount).toBe(4);
  });
});
