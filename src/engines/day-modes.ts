export interface AdaptiveDayMode {
  slug: string;
  name: string;
  description: string;
  collegeHours: number;
  commuteMinutes: number;
  tuitionHours: number;
  sleepHours: number;
  mealsAndBreaksHours: number;
  protectedPersonalHours: number;
  recommendedFocus: string[];
}

export const ADAPTIVE_DAY_MODES: AdaptiveDayMode[] = [
  {
    slug: 'regular-college',
    name: 'Regular College',
    description: 'Standard college hours + commute + evening ZENTRO/Placement blocks.',
    collegeHours: 6.5,
    commuteMinutes: 60,
    tuitionHours: 0,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 1.5,
    recommendedFocus: ['College', 'Placement', 'ZENTRO'],
  },
  {
    slug: 'extended-college',
    name: 'Extended College',
    description: 'Lab/project stay-back day with lighter evening workload.',
    collegeHours: 8.5,
    commuteMinutes: 60,
    tuitionHours: 0,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 1.5,
    recommendedFocus: ['College', 'Habits'],
  },
  {
    slug: 'college-and-tuition',
    name: 'College and Evening Tuition',
    description: 'College day followed by RM Tuition evening batch.',
    collegeHours: 6.0,
    commuteMinutes: 60,
    tuitionHours: 2.5,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 1.5,
    recommendedFocus: ['College', 'RM Tuition'],
  },
  {
    slug: 'full-day-tuition',
    name: 'Full-Day Tuition',
    description: 'Weekend or holiday intensive RM Tuition schedule.',
    collegeHours: 0,
    commuteMinutes: 30,
    tuitionHours: 6.0,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['RM Tuition', 'ZENTRO'],
  },
  {
    slug: 'zentro-focus',
    name: 'ZENTRO Focus',
    description: 'Deep CEO & engineering sprint for ZENTRO Networks deliverables.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 1.5,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['ZENTRO', 'AI Assistant'],
  },
  {
    slug: 'placement-intensive',
    name: 'Placement Intensive',
    description: 'High-volume DSA, core CS, aptitude, and mock interviews.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 0,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['Placement', 'English'],
  },
  {
    slug: 'examination',
    name: 'Examination',
    description: 'Focused academic exam prep with protected sleep and recovery.',
    collegeHours: 3.0,
    commuteMinutes: 45,
    tuitionHours: 0,
    sleepHours: 8.0,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 1.5,
    recommendedFocus: ['College', 'Knowledge'],
  },
  {
    slug: 'eduspark-focus',
    name: 'EduSpark Focus',
    description: 'Mentorship sessions, workshops, and outreach planning.',
    collegeHours: 0,
    commuteMinutes: 30,
    tuitionHours: 0,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['EduSpark', 'English'],
  },
  {
    slug: 'personal-growth',
    name: 'Personal Growth',
    description: 'Reading, communication, knowledge synthesis, and habits.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 0,
    sleepHours: 8.0,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 3.0,
    recommendedFocus: ['Personal Dev', 'Knowledge', 'English'],
  },
  {
    slug: 'college-holiday',
    name: 'College Holiday',
    description: 'Open flexible capacity across ZENTRO, Placement, and Goals.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 2.0,
    sleepHours: 8.0,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.5,
    recommendedFocus: ['ZENTRO', 'Placement', 'Goals'],
  },
  {
    slug: 'recovery',
    name: 'Recovery',
    description: 'Low-strain rest day prioritizing sleep, health, and minimum-effort habits.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 0,
    sleepHours: 9.0,
    mealsAndBreaksHours: 2.5,
    protectedPersonalHours: 6.0,
    recommendedFocus: ['Health', 'Journal', 'Recreation'],
  },
  {
    slug: 'family-and-recreation',
    name: 'Family and Recreation',
    description: 'Protected family commitments, outings, and work-free leisure.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 0,
    sleepHours: 8.0,
    mealsAndBreaksHours: 2.5,
    protectedPersonalHours: 7.5,
    recommendedFocus: ['Family', 'Recreation'],
  },
  {
    slug: 'emergency',
    name: 'Emergency',
    description: 'Triage mode: only critical deadlines and protected essentials.',
    collegeHours: 0,
    commuteMinutes: 0,
    tuitionHours: 0,
    sleepHours: 7.0,
    mealsAndBreaksHours: 1.5,
    protectedPersonalHours: 1.0,
    recommendedFocus: ['Planner'],
  },
  {
    slug: 'ai-adaptive',
    name: 'AI Adaptive',
    description: 'Dynamically balances capacity from today’s calendar, exams, and energy.',
    collegeHours: 4.0,
    commuteMinutes: 45,
    tuitionHours: 1.5,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['Planner', 'Goals', 'Placement'],
  },
  {
    slug: 'custom',
    name: 'Custom',
    description: 'Owner-configured custom schedule commitments and protected hours.',
    collegeHours: 5.0,
    commuteMinutes: 45,
    tuitionHours: 1.5,
    sleepHours: 7.5,
    mealsAndBreaksHours: 2.0,
    protectedPersonalHours: 2.0,
    recommendedFocus: ['Planner'],
  },
];

export interface CapacityBreakdown {
  totalDayHours: number;
  protectedHours: number;
  committedHours: number;
  availableFocusHours: number;
  availableFocusMinutes: number;
  scheduledTaskMinutes: number;
  utilizationPercent: number;
  isOvercommitted: boolean;
}

/**
 * Calculates realistic available capacity without enforcing any universal 8-hour ceiling.
 * Always protects sleep, meals, breaks, recovery, and personal/family time first.
 */
export function calculateRealisticCapacity(
  mode: AdaptiveDayMode,
  scheduledTaskMinutes: number,
): CapacityBreakdown {
  const totalDayHours = 24;
  const protectedHours = mode.sleepHours + mode.mealsAndBreaksHours + mode.protectedPersonalHours;
  const committedHours = mode.collegeHours + mode.commuteMinutes / 60 + mode.tuitionHours;
  const availableFocusHours = Math.max(0, Number((totalDayHours - protectedHours - committedHours).toFixed(2)));
  const availableFocusMinutes = Math.round(availableFocusHours * 60);
  const utilizationPercent =
    availableFocusMinutes > 0 ? Math.round((scheduledTaskMinutes / availableFocusMinutes) * 100) : 100;

  return {
    totalDayHours,
    protectedHours: Number(protectedHours.toFixed(2)),
    committedHours: Number(committedHours.toFixed(2)),
    availableFocusHours,
    availableFocusMinutes,
    scheduledTaskMinutes,
    utilizationPercent,
    isOvercommitted: scheduledTaskMinutes > availableFocusMinutes,
  };
}
