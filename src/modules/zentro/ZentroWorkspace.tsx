import { useMemo } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { ArrowUpRight, Briefcase, Users, TrendingUp, Package, FileText } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { ModuleCrudPage } from '@/components/shared/ModuleCrudPage';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { useTasks } from '@/hooks/use-tasks';

interface FinEntry {
  id: string;
  entry_type: string;
  amount_inr: number;
  status: string;
}

function ZentroDashboard() {
  const projects = useSupabaseTable<{ id: string; stage: string; name: string }>('zentro_projects');
  const products = useSupabaseTable<{ id: string; stage: string }>('zentro_products');
  const team = useSupabaseTable<{ id: string; workload_percent: number }>('zentro_team_members');
  const clients = useSupabaseTable<{ id: string }>('zentro_clients');
  const leads = useSupabaseTable<{ id: string; stage: string; deal_value_inr: number }>('zentro_crm_leads');
  const finances = useSupabaseTable<FinEntry>('zentro_finances');
  const { tasks } = useTasks('zentro');

  const financials = useMemo(() => {
    let revenue = 0;
    let expenses = 0;
    let pendingInvoices = 0;
    for (const f of finances.data) {
      const amt = Number(f.amount_inr || 0);
      if (f.entry_type === 'revenue' && f.status === 'paid') revenue += amt;
      if (f.entry_type === 'expense' || f.entry_type === 'payout' || f.entry_type === 'commission') expenses += amt;
      if (f.entry_type === 'invoice' && f.status !== 'paid') pendingInvoices += amt;
    }
    return { revenue, expenses, profit: revenue - expenses, pendingInvoices };
  }, [finances.data]);

  const pipelineValue = leads.data
    .filter((l) => l.stage !== 'lost')
    .reduce((a, l) => a + Number(l.deal_value_inr || 0), 0);

  const chartData = [
    { name: 'Revenue', amount: financials.revenue },
    { name: 'Expenses', amount: financials.expenses },
    { name: 'Pending Inv', amount: financials.pendingInvoices },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-xl font-semibold">ZENTRO Networks · CEO Command Centre</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Private CEO operating system · Business finance strictly isolated from Personal Finance
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/zentro/projects" className="px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
            + Project
          </Link>
          <Link to="/zentro/proposals" className="px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs font-medium">
            + Quotation
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" /> Net Business Profit
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">₹{financials.profit.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Pending: ₹{financials.pendingInvoices.toLocaleString('en-IN')}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" /> Active Projects
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{projects.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">{tasks.filter((t) => t.status !== 'done').length} open ZENTRO tasks</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" /> Internal Products
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">{products.data.length}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Clients: {clients.data.length}</div>
        </div>
        <div className="m360-card p-4">
          <div className="text-[11px] uppercase text-[var(--m360-text-muted)] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Sales Pipeline
          </div>
          <div className="font-display text-xl font-bold tabular-nums mt-1">₹{pipelineValue.toLocaleString('en-IN')}</div>
          <div className="text-[11px] font-mono text-[var(--m360-text-muted)]">Team records: {team.data.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="m360-card p-5 lg:col-span-7 h-72">
          <h3 className="font-headline text-sm font-semibold mb-3">Business Cash Flow (INR)</h3>
          <ResponsiveContainer width="100%" height="88%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--m360-text-muted)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--m360-text-muted)', fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="amount" fill="var(--m360-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="m360-card p-5 lg:col-span-5 space-y-2.5">
          <h3 className="font-headline text-sm font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4" /> Dedicated Submodules
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: 'Projects', to: '/zentro/projects' },
              { label: 'Products', to: '/zentro/products' },
              { label: 'Team Directory', to: '/zentro/team' },
              { label: 'Clients', to: '/zentro/clients' },
              { label: 'CRM Pipeline', to: '/zentro/crm' },
              { label: 'Quotations', to: '/zentro/proposals' },
              { label: 'Business Finance', to: '/zentro/finance' },
              { label: 'Meetings', to: '/zentro/meetings' },
              { label: 'Strategy & Risks', to: '/zentro/strategy' },
              { label: 'Business Tasks', to: '/zentro/tasks' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between px-3 py-2 rounded border border-[var(--m360-border)] hover:bg-[var(--m360-surface-secondary)]"
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ZentroWorkspace() {
  const clients = useSupabaseTable<{ id: string; company_name: string }>('zentro_clients');
  const team = useSupabaseTable<{ id: string; full_name: string; role_title: string }>('zentro_team_members');
  const projects = useSupabaseTable<{ id: string; name: string }>('zentro_projects');

  const clientOptions = useMemo(
    () => [
      { value: '', label: 'Internal / No Client' },
      ...clients.data.map((c) => ({ value: c.id, label: c.company_name })),
    ],
    [clients.data],
  );

  const teamOptions = useMemo(
    () => [
      { value: '', label: 'Madhavan (Owner)' },
      ...team.data.map((t) => ({ value: t.id, label: `${t.full_name} (${t.role_title})` })),
    ],
    [team.data],
  );

  const projectOptions = useMemo(
    () => [
      { value: '', label: 'General / No Project' },
      ...projects.data.map((p) => ({ value: p.id, label: p.name })),
    ],
    [projects.data],
  );

  return (
    <Routes>
      <Route index element={<ZentroDashboard />} />
      <Route
        path="projects"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-02 · Project Management"
            subtitle="Client & internal projects, milestones, GitHub, deployment links & budgets"
            tableName="zentro_projects"
            fields={[
              { key: 'name', label: 'Project Name', type: 'text', required: true },
              { key: 'project_type', label: 'Type', type: 'select', options: [{ value: 'client', label: 'Client Project' }, { value: 'internal_product', label: 'Internal Project' }] },
              { key: 'client_id', label: 'Linked Client', type: 'select', options: clientOptions },
              { key: 'manager_member_id', label: 'Project Lead', type: 'select', options: teamOptions },
              { key: 'client_name', label: 'Client Name (Label)', type: 'text' },
              { key: 'start_date', label: 'Start Date', type: 'date' },
              { key: 'target_date', label: 'Target Date', type: 'date' },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'discovery', label: 'Discovery' }, { value: 'development', label: 'Development' }, { value: 'testing', label: 'Testing' }, { value: 'deployed', label: 'Deployed' }, { value: 'maintenance', label: 'Maintenance' }] },
              { key: 'progress_percent', label: 'Progress %', type: 'number' },
              { key: 'budget_inr', label: 'Budget ₹', type: 'number' },
              { key: 'github_url', label: 'GitHub URL', type: 'text' },
              { key: 'deployment_url', label: 'Live URL', type: 'text' },
            ]}
            columns={[
              { key: 'name', label: 'Project' },
              { key: 'project_type', label: 'Type' },
              { key: 'client_name', label: 'Client' },
              { key: 'stage', label: 'Stage' },
              { key: 'progress_percent', label: 'Progress %', isNumeric: true },
              { key: 'budget_inr', label: 'Budget ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="products"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-03 · Product Management"
            subtitle="Internal products separated from client projects · Versions, pricing & roadmaps"
            tableName="zentro_products"
            fields={[
              { key: 'name', label: 'Product Name', type: 'text', required: true },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'ideation', label: 'Ideation' }, { value: 'design', label: 'Design' }, { value: 'development', label: 'Development' }, { value: 'beta', label: 'Beta' }, { value: 'launched', label: 'Launched' }, { value: 'scaling', label: 'Scaling' }] },
              { key: 'current_version', label: 'Version', type: 'text', placeholder: '1.0.0' },
              { key: 'pricing_model', label: 'Pricing Model', type: 'text' },
              { key: 'monthly_revenue_inr', label: 'MRR ₹', type: 'number' },
              { key: 'target_customers', label: 'Target Customers', type: 'text' },
              { key: 'vision', label: 'Product Vision', type: 'textarea' },
            ]}
            columns={[
              { key: 'name', label: 'Product' },
              { key: 'stage', label: 'Stage' },
              { key: 'current_version', label: 'Version' },
              { key: 'pricing_model', label: 'Pricing' },
              { key: 'monthly_revenue_inr', label: 'MRR ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="team"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-04 · Team Management"
            subtitle="Managed team member records (never separate application login accounts)"
            tableName="zentro_team_members"
            fields={[
              { key: 'full_name', label: 'Full Name', type: 'text', required: true },
              { key: 'role_title', label: 'Role / Position', type: 'text', required: true },
              { key: 'email', label: 'Email', type: 'text' },
              { key: 'phone', label: 'Phone', type: 'text' },
              { key: 'workload_percent', label: 'Workload %', type: 'number' },
              { key: 'monthly_payout_inr', label: 'Monthly Payout ₹', type: 'number' },
            ]}
            columns={[
              { key: 'full_name', label: 'Member' },
              { key: 'role_title', label: 'Role' },
              { key: 'workload_percent', label: 'Workload %', isNumeric: true },
              { key: 'monthly_payout_inr', label: 'Payout ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="tasks"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-05 · Business Tasks (Universal Planner Linked)"
            subtitle="Tasks saved here automatically appear in the Daily Planner with zero duplication"
            tableName="tasks"
            offlineCapable
            fields={[
              { key: 'title', label: 'Task Title', type: 'text', required: true },
              { key: 'module', label: 'Module Scope', type: 'select', options: [{ value: 'zentro', label: 'ZENTRO Networks' }] },
              { key: 'priority', label: 'Priority', type: 'select', options: [{ value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'todo', label: 'To Do' }, { value: 'in_progress', label: 'In Progress' }, { value: 'done', label: 'Done' }] },
              { key: 'estimated_minutes', label: 'Est Minutes', type: 'number' },
            ]}
            columns={[
              { key: 'title', label: 'Task' },
              { key: 'priority', label: 'Priority' },
              { key: 'status', label: 'Status' },
              { key: 'estimated_minutes', label: 'Est (m)', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="clients"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-06 · Client Management"
            subtitle="Client companies, contacts, requirements & follow-up timeline"
            tableName="zentro_clients"
            fields={[
              { key: 'company_name', label: 'Company Name', type: 'text', required: true },
              { key: 'contact_person', label: 'Contact Person', type: 'text' },
              { key: 'email', label: 'Email', type: 'text' },
              { key: 'phone', label: 'Phone', type: 'text' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }, { value: 'prospect', label: 'Prospect' }, { value: 'inactive', label: 'Inactive' }] },
              { key: 'next_followup', label: 'Next Follow-up', type: 'date' },
              { key: 'requirements', label: 'Requirements', type: 'textarea' },
            ]}
            columns={[
              { key: 'company_name', label: 'Company' },
              { key: 'contact_person', label: 'Contact' },
              { key: 'status', label: 'Status' },
              { key: 'next_followup', label: 'Follow-up' },
            ]}
          />
        }
      />
      <Route
        path="crm"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-07 · CRM & Sales Pipeline"
            subtitle="Leads, enquiries, qualification, deal values & follow-ups"
            tableName="zentro_crm_leads"
            fields={[
              { key: 'company_name', label: 'Company / Lead', type: 'text', required: true },
              { key: 'contact_name', label: 'Contact Name', type: 'text' },
              { key: 'stage', label: 'Stage', type: 'select', options: [{ value: 'lead', label: 'Lead' }, { value: 'enquiry', label: 'Enquiry' }, { value: 'proposal', label: 'Proposal' }, { value: 'quotation', label: 'Quotation' }, { value: 'negotiation', label: 'Negotiation' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' }] },
              { key: 'deal_value_inr', label: 'Deal Value ₹', type: 'number' },
              { key: 'next_followup', label: 'Follow-up', type: 'date' },
            ]}
            columns={[
              { key: 'company_name', label: 'Company' },
              { key: 'contact_name', label: 'Contact' },
              { key: 'stage', label: 'Stage' },
              { key: 'deal_value_inr', label: 'Value ₹', isNumeric: true },
            ]}
          />
        }
      />
      <Route
        path="proposals"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-08 · Proposals & Quotations"
            subtitle="Pricing breakdown, discounts, taxes, terms & validity tracking"
            tableName="zentro_proposals"
            fields={[
              { key: 'title', label: 'Proposal / Quotation Title', type: 'text', required: true },
              { key: 'doc_type', label: 'Type', type: 'select', options: [{ value: 'quotation', label: 'Quotation' }, { value: 'proposal', label: 'Proposal' }] },
              { key: 'subtotal_inr', label: 'Subtotal ₹', type: 'number' },
              { key: 'discount_inr', label: 'Discount ₹', type: 'number' },
              { key: 'tax_percent', label: 'Tax %', type: 'number' },
              { key: 'total_inr', label: 'Total ₹', type: 'number', required: true },
              { key: 'valid_until', label: 'Valid Until', type: 'date' },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'draft', label: 'Draft' }, { value: 'sent', label: 'Sent' }, { value: 'accepted', label: 'Accepted' }, { value: 'rejected', label: 'Rejected' }] },
              { key: 'terms', label: 'Terms & Milestones', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Document' },
              { key: 'doc_type', label: 'Type' },
              { key: 'total_inr', label: 'Total ₹', isNumeric: true },
              { key: 'status', label: 'Status' },
              { key: 'valid_until', label: 'Valid Until' },
            ]}
          />
        }
      />
      <Route
        path="finance"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-09 · Business Finance"
            subtitle="Company revenue, invoices, expenses, payouts & commissions (separate from Personal Finance)"
            tableName="zentro_finances"
            fields={[
              { key: 'title', label: 'Entry Title', type: 'text', required: true },
              { key: 'entry_type', label: 'Type', type: 'select', options: [{ value: 'revenue', label: 'Revenue' }, { value: 'invoice', label: 'Invoice' }, { value: 'expense', label: 'Expense' }, { value: 'payout', label: 'Team Payout' }, { value: 'commission', label: 'Commission' }] },
              { key: 'amount_inr', label: 'Amount ₹', type: 'number', required: true },
              { key: 'status', label: 'Status', type: 'select', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }, { value: 'overdue', label: 'Overdue' }] },
              { key: 'entry_date', label: 'Date', type: 'date' },
              { key: 'invoice_number', label: 'Invoice #', type: 'text' },
            ]}
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'entry_type', label: 'Type' },
              { key: 'amount_inr', label: 'Amount ₹', isNumeric: true },
              { key: 'status', label: 'Status' },
              { key: 'entry_date', label: 'Date' },
            ]}
          />
        }
      />
      <Route
        path="meetings"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-10 · Meetings & Minutes"
            subtitle="Agendas, participants, decisions, meeting minutes & follow-ups"
            tableName="zentro_meetings"
            fields={[
              { key: 'title', label: 'Meeting Title', type: 'text', required: true },
              { key: 'project_id', label: 'Linked Project', type: 'select', options: projectOptions },
              { key: 'client_id', label: 'Linked Client', type: 'select', options: clientOptions },
              { key: 'participants', label: 'Participants', type: 'text' },
              { key: 'meeting_link', label: 'Meet / Zoom Link', type: 'text' },
              { key: 'agenda', label: 'Agenda', type: 'textarea' },
              { key: 'minutes', label: 'Minutes & Decisions', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Meeting' },
              { key: 'participants', label: 'Participants' },
              { key: 'status', label: 'Status' },
            ]}
          />
        }
      />
      <Route
        path="strategy"
        element={
          <ModuleCrudPage
            moduleId="zentro"
            title="ZEN-11 · Business Strategy, Decisions & Risks"
            subtitle="Company vision, quarterly objectives, competitor analysis & risk register"
            tableName="zentro_strategy"
            fields={[
              { key: 'title', label: 'Title', type: 'text', required: true },
              { key: 'entry_type', label: 'Category', type: 'select', options: [{ value: 'objective', label: 'Objective' }, { value: 'decision', label: 'Decision' }, { value: 'risk', label: 'Risk' }, { value: 'competitor', label: 'Competitor' }, { value: 'idea', label: 'Business Idea' }] },
              { key: 'horizon', label: 'Horizon', type: 'text', placeholder: 'Q1 2027' },
              { key: 'impact_level', label: 'Impact', type: 'select', options: [{ value: 'critical', label: 'Critical' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
              { key: 'details', label: 'Details', type: 'textarea' },
            ]}
            columns={[
              { key: 'title', label: 'Item' },
              { key: 'entry_type', label: 'Category' },
              { key: 'impact_level', label: 'Impact' },
              { key: 'horizon', label: 'Horizon' },
            ]}
          />
        }
      />
      <Route path="analytics" element={<ZentroDashboard />} />
    </Routes>
  );
}
