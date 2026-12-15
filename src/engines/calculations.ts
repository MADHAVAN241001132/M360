// Shared Calculation Engines: Academic CGPA, TN State Board 70-Mark Ranks, Finance, Habits, Analytics

export interface SubjectGradeInput {
  credits: number;
  grade: string;
}

const GRADE_POINTS: Record<string, number> = {
  O: 10,
  'A+': 9,
  A: 8,
  'B+': 7,
  B: 6,
  C: 5,
  U: 0,
  AB: 0,
};

export function calculateWeightedCGPA(subjects: SubjectGradeInput[]): {
  cgpa: number | null;
  totalCredits: number;
} {
  const valid = subjects.filter((s) => s.credits > 0 && s.grade in GRADE_POINTS);
  if (valid.length === 0) return { cgpa: null, totalCredits: 0 };
  const totalCredits = valid.reduce((acc, s) => acc + s.credits, 0);
  const weightedSum = valid.reduce((acc, s) => acc + s.credits * GRADE_POINTS[s.grade], 0);
  return {
    cgpa: Number((weightedSum / totalCredits).toFixed(2)),
    totalCredits,
  };
}

export function calculateAttendanceEligibility(held: number, attended: number, odCount = 0): {
  percent: number | null;
  effectivePercent: number | null;
  eligible: boolean | null;
} {
  if (held <= 0) return { percent: null, effectivePercent: null, eligible: null };
  const percent = Number(((attended / held) * 100).toFixed(1));
  const effectivePercent = Number((Math.min(held, attended + odCount) / held * 100).toFixed(1));
  return {
    percent,
    effectivePercent,
    eligible: effectivePercent >= 75,
  };
}

export interface TuitionMarkEntry {
  studentId: string;
  studentName: string;
  marksObtained: number;
  maxMarks: number;
}

export function rankTuitionMarks(entries: TuitionMarkEntry[]) {
  const sorted = [...entries].sort((a, b) => b.marksObtained - a.marksObtained);
  let currentRank = 0;
  let lastScore: number | null = null;

  return sorted.map((entry, idx) => {
    if (lastScore === null || entry.marksObtained < lastScore) {
      currentRank = idx + 1;
      lastScore = entry.marksObtained;
    }
    const percentage = entry.maxMarks > 0 ? Number(((entry.marksObtained / entry.maxMarks) * 100).toFixed(1)) : 0;
    return {
      ...entry,
      rank: currentRank,
      percentage,
    };
  });
}

export const TN_PHYSICS_70_MARK_PATTERN = {
  name: 'TN State Board Class 11 & 12 Physics (70 Marks)',
  totalMarks: 70,
  durationMinutes: 180,
  sections: [
    { part: 'Part I — 1 Mark MCQs', count: 15, marksEach: 1, total: 15, choice: 'All compulsory' },
    { part: 'Part II — 2 Mark Short Answers', count: 6, marksEach: 2, total: 12, choice: '6 out of 9 (Q.24 compulsory)' },
    { part: 'Part III — 3 Mark Brief Answers', count: 6, marksEach: 3, total: 18, choice: '6 out of 9 (Q.33 compulsory)' },
    { part: 'Part IV — 5 Mark Long Answers', count: 5, marksEach: 5, total: 25, choice: '5 either/or questions' },
  ],
};

export function calculateFinanceSummary(
  transactions: Array<{ tx_type: string; amount_inr: number }>,
): {
  income: number;
  expenses: number;
  investments: number;
  netCashFlow: number;
  savingsRate: number | null;
} {
  let income = 0;
  let expenses = 0;
  let investments = 0;
  for (const tx of transactions) {
    if (tx.tx_type === 'income') income += Number(tx.amount_inr || 0);
    else if (tx.tx_type === 'expense') expenses += Number(tx.amount_inr || 0);
    else if (tx.tx_type === 'investment') investments += Number(tx.amount_inr || 0);
  }
  const netCashFlow = income - expenses;
  const savingsRate = income > 0 ? Number((((income - expenses) / income) * 100).toFixed(1)) : null;
  return { income, expenses, investments, netCashFlow, savingsRate };
}

/**
 * Analytics Engine: Explicitly distinguishes missing data (null) from 0.
 */
export function computeDataCompleteness(recordedDimensions: number, totalDimensions: number): {
  percent: number;
  missingCount: number;
} {
  if (totalDimensions <= 0) return { percent: 0, missingCount: 0 };
  return {
    percent: Math.round((recordedDimensions / totalDimensions) * 100),
    missingCount: Math.max(0, totalDimensions - recordedDimensions),
  };
}
