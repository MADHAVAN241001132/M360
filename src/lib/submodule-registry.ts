export interface SubmoduleNavItem {
  code: string;
  label: string;
  route: string;
  description?: string;
}

export const MODULE_SUBMODULES: Record<string, SubmoduleNavItem[]> = {
  zentro: [
    { code: 'ZEN-01', label: 'CEO Command Centre', route: '/zentro' },
    { code: 'ZEN-02', label: 'Projects', route: '/zentro/projects' },
    { code: 'ZEN-03', label: 'Products', route: '/zentro/products' },
    { code: 'ZEN-04', label: 'Team Management', route: '/zentro/team' },
    { code: 'ZEN-05', label: 'Business Tasks', route: '/zentro/tasks' },
    { code: 'ZEN-06', label: 'Clients', route: '/zentro/clients' },
    { code: 'ZEN-07', label: 'CRM & Sales Pipeline', route: '/zentro/crm' },
    { code: 'ZEN-08', label: 'Proposals & Quotations', route: '/zentro/proposals' },
    { code: 'ZEN-09', label: 'Business Finance', route: '/zentro/finance' },
    { code: 'ZEN-10', label: 'Meetings & Minutes', route: '/zentro/meetings' },
    { code: 'ZEN-11', label: 'Strategy & Risks', route: '/zentro/strategy' },
    { code: 'ZEN-13', label: 'Business Analytics', route: '/zentro/analytics' },
  ],
  tuition: [
    { code: 'RMT-01', label: 'Tuition Command Centre', route: '/tuition' },
    { code: 'RMT-02', label: 'Students', route: '/tuition/students' },
    { code: 'RMT-03', label: 'Batches', route: '/tuition/batches' },
    { code: 'RMT-04', label: 'Attendance', route: '/tuition/attendance' },
    { code: 'RMT-06', label: 'Syllabus (PCM)', route: '/tuition/syllabus' },
    { code: 'RMT-08', label: 'Homework', route: '/tuition/homework' },
    { code: 'RMT-09', label: 'Question Bank', route: '/tuition/questions' },
    { code: 'RMT-10', label: 'Question Paper Studio', route: '/tuition/paper-studio' },
    { code: 'RMT-11', label: 'Tests', route: '/tuition/tests' },
    { code: 'RMT-12', label: 'Marks & Auto Ranks', route: '/tuition/marks' },
    { code: 'RMT-14', label: 'Fees & Accounts', route: '/tuition/fees' },
    { code: 'RMT-15', label: 'Parent Communication', route: '/tuition/parents' },
    { code: 'RMT-16', label: 'Study Materials', route: '/tuition/materials' },
  ],
  eduspark: [
    { code: 'EDU-01', label: 'Founder Command Centre', route: '/eduspark' },
    { code: 'EDU-03', label: 'Mentees', route: '/eduspark/mentees' },
    { code: 'EDU-04', label: 'Mentorship Sessions', route: '/eduspark/sessions' },
    { code: 'EDU-06', label: 'Educational Programs', route: '/eduspark/programs' },
    { code: 'EDU-07', label: 'Institutions & Outreach', route: '/eduspark/institutions' },
    { code: 'EDU-09', label: 'Events & Seminars', route: '/eduspark/events' },
    { code: 'EDU-12', label: 'Volunteers', route: '/eduspark/volunteers' },
  ],
  placement: [
    { code: 'PLC-01', label: 'Placement Command Centre', route: '/placement' },
    { code: 'PLC-02', label: 'DSA & Skill Roadmap', route: '/placement/roadmap' },
    { code: 'PLC-03', label: 'Coding Problem Tracker', route: '/placement/problems' },
    { code: 'PLC-14', label: 'Mock Interview Studio', route: '/placement/interviews' },
    { code: 'PLC-16', label: 'Job Applications', route: '/placement/applications' },
    { code: 'PLC-17', label: 'Resume Studio', route: '/placement/resumes' },
  ],
  ai: [
    { code: 'AIA-01', label: 'Conversation Studio', route: '/ai' },
    { code: 'AIA-03', label: 'Approval Queue (L3)', route: '/ai/approvals' },
    { code: 'AIA-05', label: 'Memory Manager', route: '/ai/memory' },
    { code: 'AIA-06', label: 'Privacy Matrix (L0–L4)', route: '/ai/privacy' },
    { code: 'AIA-07', label: 'Providers & Diagnostics', route: '/ai/providers' },
  ],
};
