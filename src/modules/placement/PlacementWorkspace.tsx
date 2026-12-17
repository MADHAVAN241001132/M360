import { Link, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, Code2, Briefcase, Mic, FileText, Target } from 'lucide-react';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { ModuleHeroBanner } from '@/components/shared/ModuleHeroBanner';

function PlacementDashboard() {
  const problems = useSupabaseTable<{ id: string; status: string; difficulty: string }>('dsa_problems');
  const apps = useSupabaseTable<{ id: string; stage: string }>('placement_applications');
  const topics = useSupabaseTable<{ id: string; mastery_percent: number }>('placement_topics');
  const interviews = useSupabaseTable<{ id: string }>('placement_interviews');
  const resumes = useSupabaseTable<{ id: string }>('placement_resumes');

  const solved = problems.data.filter((p) => p.status === 'solved').length;
  const avgMastery =
    topics.data.length > 0
      ? Math.round(topics.data.reduce((a, t) => a + Number(t.mastery_percent || 0), 0) / topics.data.length)
      : null;

  return (
    <div className="space-y-6">
      <ModuleHeroBanner
        badge="05 · Placement & Career"
        title="Learn. Practice. Achieve."
        subtitle="DSA roadmap, LeetCode/HackerRank/CodeChef problem library, core CS, aptitude, mock interviews & applications"
        accentHex="#F59E0B"
        privacyLevel={3}
        actions={
          <>
            <Link to="/placement/roadmap" className="px-3.5 py-2 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs font-medium">
              DSA Roadmap
            </Link>
            <Link to="/placement/problems" className="px-3.5 py-2 rounded-xl bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
              + Log DSA Problem
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5" /> DSA Solved</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{solved} / {problems.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> Topic Mastery</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{avgMastery !== null ? `${avgMastery}%` : '—'}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" /> Applications</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{apps.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5"><Mic className="w-3.5 h-3.5" /> Mock Interviews</div>
          <div className="font-display text-2xl font-bold tabular-nums mt-1">{interviews.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Resumes: {resumes.data.length}</div>
        </div>
      </div>

      <div className="m360-card p-5 space-y-3">
        <h3 className="font-headline text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4" /> Dedicated Placement Workspaces</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {[
            { label: 'DSA & Skill Roadmap', to: '/placement/roadmap' },
            { label: 'Coding Problem Tracker', to: '/placement/problems' },
            { label: 'Mock Interview Studio', to: '/placement/interviews' },
            { label: 'Job Applications', to: '/placement/applications' },
            { label: 'Resume Studio', to: '/placement/resumes' },
          ].map((item) => (
            <Link key={item.to} to={item.to} className="flex items-center justify-between px-3 py-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]">
              <span>{item.label}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PlacementWorkspace() {
  return (
    <Routes>
      <Route index element={<PlacementDashboard />} />
      <Route
        path="roadmap"
        element={
          <ModuleCrudPage
            moduleId="placement"
            title="PLC-02 · DSA, Core CS, Aptitude & System Design Roadmap"
            subtitle="Track mastery across DSA, OOP, DBMS, OS, CN, System Design, Quant, Reasoning & Verbal"
            tableName="placement_topics"
            fields={[
              { key: 'name', label: 'Topic Name', type: 'text', required: true, placeholder: 'Dynamic Programming, DBMS Normalization' },
              { key: 'category', label: 'Category', type: 'select', options: [{ value: 'dsa', label: 'DSA' }, { value: 'language', label: 'Language' }, { value: 'cs_subject', label: 'Core CS' }, { value: 'dev_skill', label: 'Dev Skill' }, { value: 'system_design', label: 'System Design' }, { value: 'aptitude', label: 'Quantitative Aptitude' }, { value: 'reasoning', label: 'Logical Reasoning' }, { value: 'verbal', label: 'Verbal Ability' }] },
              { key: 'mastery_percent', label: 'Mastery %', type: 'number' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'not_started', label: 'Not Started' }, { value: 'in_progress', label: 'In Progress' }, { value: 'mastered', label: 'Mastered' }, { value: 'revision', label: 'Needs Revision' }] },
              { key: 'notes', label: 'Notes & Key Patterns', type: 'textarea' },
            ]}
            columns={[
              { key: 'name', label: 'Topic' },
              { key: 'category', label: 'Category' },
              { key: 'mastery_percent', label: 'Mastery %', isNumeric: true },
              { key: 'status', label: 'Status' },
            ]}
          />
        }
      />
      <Route
        path="problems"
        element={
          <ModuleCrudPage
            moduleId="placement"
            title="PLC-03 · Coding Problem Tracker & Notebook"
            subtitle="LeetCode, HackerRank, CodeChef, GFG · Complexity analysis & mistake notes"
            tableName="dsa_problems"
            fields={[
              { key: 'title', label: 'Problem Title', type: 'text', required: true },
              { key: 'platform', label: 'Platform', type: 'select', options: [{ value: 'leetcode', label: 'LeetCode' }, { value: 'hackerrank', label: 'HackerRank' }, { value: 'codechef', label: 'CodeChef' }, { value: 'gfg', label: 'GeeksforGeeks' }] },
              { key: 'difficulty', label: 'Difficulty', type: 'select', options: [{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }] },
              { key: 'topic', label: 'Topic', type: 'text', required: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'solved', label: 'Solved' }, { value: 'attempted', label: 'Attempted' }, { value: 'revision', label: 'Needs Revision' }, { value: 'unsolved', label: 'Unsolved' }] },
              { key: 'time_complexity', label: 'Time Complexity', type: 'text' },
              { key: 'space_complexity', label: 'Space Complexity', type: 'text' },
              { key: 'solution_code', label: 'Solution Code', type: 'textarea' },
              { key: 'mistake_notes', label: 'Mistakes / Learnings', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Problem' },
              { key: 'platform', label: 'Platform' },
              { key: 'difficulty', label: 'Difficulty' },
              { key: 'topic', label: 'Topic' },
              { key: 'status', label: 'Status' },
              { key: 'time_complexity', label: 'Time' },
            ]}
          />
        }
      />
      <Route
        path="interviews"
        element={
          <ModuleCrudPage
            moduleId="placement"
            title="PLC-14 · Mock Interview Studio"
            subtitle="Technical, HR, coding & system design mock interviews with feedback"
            tableName="placement_interviews"
            fields={[
              { key: 'company_or_topic', label: 'Company / Topic', type: 'text', required: true },
              { key: 'interview_type', label: 'Type', type: 'select', options: [{ value: 'technical', label: 'Technical' }, { value: 'hr', label: 'HR' }, { value: 'coding', label: 'Coding' }, { value: 'system_design', label: 'System Design' }, { value: 'company_mock', label: 'Company Mock' }] },
              { key: 'score', label: 'Self/Feedback Score (1-10)', type: 'number' },
              { key: 'questions_asked', label: 'Questions Asked', type: 'textarea' },
              { key: 'feedback', label: 'Feedback & Improvements', type: 'textarea' },
            ]}
            columns={[
              { key: 'company_or_topic', label: 'Company / Topic' },
              { key: 'interview_type', label: 'Type' },
              { key: 'score', label: 'Score', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="applications"
        element={
          <ModuleCrudPage
            moduleId="placement"
            title="PLC-16 · Job & Internship Applications"
            subtitle="Pipeline tracking, OA rounds, technical interviews & offers"
            tableName="placement_applications"
            fields={[
              { key: 'company_name', label: 'Company', type: 'text', required: true },
              { key: 'role_title', label: 'Role', type: 'text', required: true },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'target', label: 'Target' }, { value: 'applied', label: 'Applied' }, { value: 'oa', label: 'OA' }, { value: 'technical_1', label: 'Technical 1' }, { value: 'technical_2', label: 'Technical 2' }, { value: 'hr', label: 'HR' }, { value: 'offer', label: 'Offer' }] },
              { key: 'ctc_lpa', label: 'CTC (LPA)', type: 'number' },
              { key: 'applied_date', label: 'Applied Date', type: 'date' },
            ]}
            columns={[
              { key: 'company_name', label: 'Company' },
              { key: 'role_title', label: 'Role' },
              { key: 'stage', label: 'Stage' },
              { key: 'ctc_lpa', label: 'CTC LPA', isNumeric: true },
              { key: 'applied_date', label: 'Applied' },
            ]}
          />
        }
      />
      <Route
        path="resumes"
        element={
          <ModuleCrudPage
            moduleId="placement"
            title="PLC-17 · Resume Studio & Versions"
            subtitle="Role-specific resume versions, links & highlights"
            tableName="placement_resumes"
            fields={[
              { key: 'version_label', label: 'Version Label', type: 'text', required: true, placeholder: 'SDE-2027-v3' },
              { key: 'target_role', label: 'Target Role', type: 'text', required: true },
              { key: 'file_url_or_path', label: 'PDF URL / Path', type: 'text' },
              { key: 'highlights', label: 'Key Highlights', type: 'textarea' },
            ]}
            columns={[
              { key: 'version_label', label: 'Version' },
              { key: 'target_role', label: 'Target Role' },
              { key: 'file_url_or_path', label: 'File' },
            ]}
          />
        }
      />
    </Routes>
  );
}
