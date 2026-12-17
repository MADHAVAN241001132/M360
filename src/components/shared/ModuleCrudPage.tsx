import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Download,
  Shield,
  LayoutGrid,
  List,
  Table2,
  Rows3,
  Edit3,
  Eye,
  Copy,
  Archive,
  RotateCcw,
  FileText,
  Calendar,
  ArrowUpDown,
} from 'lucide-react';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { exportToCSV, exportToExcel, exportStructuredPDF } from '@/engines/export-engine';
import { getModulePrivacyLevel, AI_PRIVACY_DESCRIPTIONS } from '@/engines/ai-privacy';
import { RecordDetailDrawer } from './RecordDetailDrawer';
import { PdfPreviewDialog } from './PdfPreviewDialog';

export interface FieldSpec {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea';
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

type ViewMode = 'cards' | 'compact' | 'table' | 'list';
type SortMode = 'newest' | 'oldest' | 'title_asc';

interface ModuleCrudPageProps {
  moduleId: string;
  title: string;
  subtitle: string;
  tableName: string;
  fields: FieldSpec[];
  columns: Array<{ key: string; label: string; isNumeric?: boolean }>;
  headerExtra?: ReactNode;
  offlineCapable?: boolean;
  ctaLabel?: string;
  extraRecordActions?: (row: Record<string, unknown> & { id: string }) => ReactNode;
}

function cleanDisplayTitle(raw: string): string {
  return raw.replace(/^[A-Z]{2,5}-\d{1,3}\s*[·•-]\s*/i, '').trim();
}

function deriveCtaLabel(title: string, explicit?: string): string {
  if (explicit) return explicit;
  const clean = cleanDisplayTitle(title);
  if (/student/i.test(clean)) return 'Add Student';
  if (/batch/i.test(clean)) return 'New Batch';
  if (/meeting/i.test(clean)) return 'Schedule Meeting';
  if (/project/i.test(clean)) return 'New Project';
  if (/product/i.test(clean)) return 'New Product';
  if (/client/i.test(clean)) return 'Add Client';
  if (/lead/i.test(clean)) return 'Add Lead';
  if (/quotation|proposal/i.test(clean)) return 'New Quotation';
  if (/invoice|finance|transaction|fee/i.test(clean)) return 'Add Entry';
  if (/test/i.test(clean)) return 'Create Test';
  if (/homework/i.test(clean)) return 'Assign Homework';
  if (/question/i.test(clean)) return 'Add Question';
  if (/mentee/i.test(clean)) return 'Add Mentee';
  if (/session/i.test(clean)) return 'Log Session';
  if (/company/i.test(clean)) return 'Add Company';
  if (/application/i.test(clean)) return 'Add Application';
  if (/interview/i.test(clean)) return 'Schedule Interview';
  if (/subject/i.test(clean)) return 'Add Subject';
  if (/goal/i.test(clean)) return 'New Goal';
  if (/habit/i.test(clean)) return 'New Habit';
  return 'New Record';
}

function getRecordTitle(row: Record<string, unknown>): string {
  const candidates = [
    row.title,
    row.name,
    row.student_name,
    row.company_name,
    row.client_name,
    row.subject_name,
    row.full_name,
    row.batch_name,
    row.program_name,
    row.institution_name,
    row.problem_title,
    row.topic,
    row.category,
  ];
  for (const c of candidates) {
    if (c !== undefined && c !== null && String(c).trim() !== '') {
      return String(c);
    }
  }
  return `Record ${String(row.id ?? '').slice(0, 8)}`;
}

function formatCellValue(key: string, val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (key.includes('inr') || key.includes('amount') || key.includes('fee') || key.includes('budget')) {
    const num = Number(val);
    if (!Number.isNaN(num)) return `₹${num.toLocaleString('en-IN')}`;
  }
  return String(val);
}

export function ModuleCrudPage({
  moduleId,
  title,
  subtitle,
  tableName,
  fields,
  columns,
  headerExtra,
  offlineCapable = false,
  ctaLabel,
  extraRecordActions,
}: ModuleCrudPageProps) {
  const { data, isLoading, error, createRecord, updateRecord, deleteRecord, isMutating } =
    useSupabaseTable<Record<string, unknown> & { id: string }>(tableName, { offlineCapable });

  const storageKey = `m360-view:${moduleId}:${tableName}`;
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'cards' || saved === 'compact' || saved === 'table' || saved === 'list') return saved;
    return 'cards';
  });

  useEffect(() => {
    localStorage.setItem(storageKey, viewMode);
  }, [storageKey, viewMode]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active_or_all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<(Record<string, unknown> & { id: string }) | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  const privacyLevel = getModulePrivacyLevel(moduleId);
  const displayTitle = cleanDisplayTitle(title);
  const primaryCta = deriveCtaLabel(title, ctaLabel);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>();
    for (const r of data) {
      if (typeof r.status === 'string' && r.status) set.add(r.status);
    }
    return Array.from(set);
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = data.filter((row) => {
      const isArchived = row.status === 'archived' || row.is_archived === true;
      if (statusFilter === 'active_or_all' && isArchived) return false;
      if (statusFilter === 'archived' && !isArchived) return false;
      if (
        statusFilter !== 'active_or_all' &&
        statusFilter !== 'all' &&
        statusFilter !== 'archived' &&
        row.status !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q));
    });

    if (sortMode === 'oldest') {
      list = [...list].sort((a, b) =>
        String(a.created_at ?? '').localeCompare(String(b.created_at ?? '')),
      );
    } else if (sortMode === 'title_asc') {
      list = [...list].sort((a, b) => getRecordTitle(a).localeCompare(getRecordTitle(b)));
    }
    return list;
  }, [data, search, statusFilter, sortMode]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormValues({});
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (row: Record<string, unknown> & { id: string }) => {
    const nextValues: Record<string, string> = {};
    for (const f of fields) {
      const raw = row[f.key];
      nextValues[f.key] = raw === null || raw === undefined ? '' : String(raw);
    }
    setEditingId(row.id);
    setFormValues(nextValues);
    setFormError(null);
    setShowForm(true);
    setSelectedRecord(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of fields) {
      if (f.required && !formValues[f.key]?.trim()) {
        setFormError(`${f.label} is required.`);
        return;
      }
    }
    setFormError(null);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = formValues[f.key];
      if (raw !== undefined && raw !== '') {
        payload[f.key] = f.type === 'number' ? Number(raw) : raw;
      } else if (!editingId && f.type === 'select' && f.options?.[0]) {
        payload[f.key] = f.options[0].value;
      }
    }

    try {
      if (editingId) {
        await updateRecord({ id: editingId, updates: payload });
      } else {
        await createRecord(payload);
      }
      setFormValues({});
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save record');
    }
  };

  const handleDuplicate = async (row: Record<string, unknown> & { id: string }) => {
    const copy: Record<string, unknown> = {};
    for (const f of fields) {
      if (row[f.key] !== undefined && row[f.key] !== null) {
        copy[f.key] = row[f.key];
      }
    }
    const titleKey = fields.find((f) =>
      ['title', 'name', 'student_name', 'company_name', 'client_name', 'subject_name', 'batch_name'].includes(f.key),
    )?.key;
    if (titleKey && typeof copy[titleKey] === 'string') {
      copy[titleKey] = `${copy[titleKey]} (Copy)`;
    }
    await createRecord(copy);
    setSelectedRecord(null);
  };

  const handleArchiveToggle = async (row: Record<string, unknown> & { id: string }) => {
    const isArchived = row.status === 'archived' || row.is_archived === true;
    if ('status' in row) {
      await updateRecord({ id: row.id, updates: { status: isArchived ? 'active' : 'archived' } });
    } else {
      await updateRecord({ id: row.id, updates: { is_archived: !isArchived } });
    }
    setSelectedRecord(null);
  };

  const handleDeleteConfirmed = async (id: string) => {
    await deleteRecord(id);
    setConfirmDeleteId(null);
    if (selectedRecord?.id === id) setSelectedRecord(null);
  };

  const handleSingleRecordPdf = (row: Record<string, unknown> & { id: string }) => {
    const entries = Object.entries(row)
      .filter(([k, v]) => k !== 'owner_id' && k !== 'deleted_at' && v !== null && v !== undefined && v !== '')
      .map(([k, v]) => ({
        field: fields.find((f) => f.key === k)?.label ?? k.replace(/_/g, ' '),
        value: formatCellValue(k, v),
      }));
    exportStructuredPDF({
      filename: `m360-${moduleId}-${row.id.slice(0, 8)}`,
      moduleName: displayTitle,
      moduleId,
      title: getRecordTitle(row),
      subtitle: `${displayTitle} · Individual Record Dossier`,
      columns: [
        { header: 'Field', key: 'field' },
        { header: 'Value', key: 'value' },
      ],
      rows: entries,
      allowSensitiveLocalExport: true,
    });
  };

  return (
    <div className="space-y-5">
      {/* Clean User-Facing Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-headline text-xl font-semibold">{displayTitle}</h2>
            <span
              className="inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)]"
              title={AI_PRIVACY_DESCRIPTIONS[privacyLevel]}
            >
              <Shield className="w-3 h-3" /> Level {privacyLevel}
            </span>
          </div>
          <p className="text-xs text-[var(--m360-text-muted)] mt-1">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPdfPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] hover:bg-[var(--m360-surface-secondary)]"
          >
            <FileText className="w-3.5 h-3.5" /> PDF
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCSV(
                `m360-${moduleId}`,
                columns.map((c) => ({ header: c.label, key: c.key })),
                filtered,
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] hover:bg-[var(--m360-surface-secondary)]"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() =>
              exportToExcel(
                `m360-${moduleId}`,
                displayTitle.slice(0, 30),
                columns.map((c) => ({ header: c.label, key: c.key })),
                filtered,
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] hover:bg-[var(--m360-surface-secondary)]"
          >
            <Download className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
          >
            <Plus className="w-3.5 h-3.5" /> {primaryCta}
          </button>
        </div>
      </div>

      {headerExtra}

      {/* Create / Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="m360-card p-5 space-y-4 border-2 border-[var(--m360-primary)]/20">
          <div className="flex items-center justify-between border-b border-[var(--m360-border)] pb-3">
            <h3 className="font-headline text-sm font-semibold">
              {editingId ? `Edit ${displayTitle}` : primaryCta}
            </h3>
            <span className="text-[11px] font-mono text-[var(--m360-text-muted)]">
              {editingId ? `Updating ID ${editingId.slice(0, 8)}` : 'New Supabase Record'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map((f) => (
              <div key={f.key} className={f.type === 'textarea' ? 'sm:col-span-2 lg:col-span-3' : ''}>
                <label className="block text-xs font-medium text-[var(--m360-text-muted)] mb-1">
                  {f.label} {f.required && '*'}
                </label>
                {f.type === 'select' ? (
                  <select
                    value={formValues[f.key] ?? f.options?.[0]?.value ?? ''}
                    onChange={(e) => setFormValues((s) => ({ ...s, [f.key]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
                  >
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={3}
                    value={formValues[f.key] ?? ''}
                    onChange={(e) => setFormValues((s) => ({ ...s, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
                  />
                ) : (
                  <input
                    type={f.type}
                    value={formValues[f.key] ?? ''}
                    onChange={(e) => setFormValues((s) => ({ ...s, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
                  />
                )}
              </div>
            ))}
          </div>
          {formError && <p className="text-xs text-[var(--m360-error)]">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="px-3 py-2 text-xs rounded border border-[var(--m360-border)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isMutating}
              className="px-4 py-2 text-xs font-medium rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
            >
              {isMutating ? 'Saving...' : editingId ? 'Save Changes' : 'Save Record'}
            </button>
          </div>
        </form>
      )}

      {/* Filter, Sort & View Mode Toolbar */}
      <div className="m360-card p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="flex items-center gap-2 w-full sm:flex-1 sm:min-w-[180px] sm:max-w-sm px-3 py-2 sm:py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
            <Search className="w-3.5 h-3.5 text-[var(--m360-text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${displayTitle.toLowerCase()}...`}
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="active_or_all">Active Records</option>
            <option value="all">All (incl. Archived)</option>
            <option value="archived">Archived Only</option>
            {availableStatuses
              .filter((s) => s !== 'archived')
              .map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() =>
              setSortMode((m) => (m === 'newest' ? 'oldest' : m === 'oldest' ? 'title_asc' : 'newest'))
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
            title="Change sort order"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {sortMode === 'newest' ? 'Newest' : sortMode === 'oldest' ? 'Oldest' : 'A–Z'}
          </button>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          <span className="font-mono text-xs text-[var(--m360-text-muted)] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </span>

          {/* View Switcher */}
          <div className="inline-flex rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] p-0.5">
            {(
              [
                { id: 'cards', icon: LayoutGrid, label: 'Detailed Cards' },
                { id: 'compact', icon: Rows3, label: 'Compact Cards' },
                { id: 'list', icon: List, label: 'List View' },
                { id: 'table', icon: Table2, label: 'Table View' },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  title={v.label}
                  className={`p-1.5 rounded text-xs transition-colors ${
                    viewMode === v.id
                      ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)]'
                      : 'text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="m360-card p-10 text-center text-xs text-[var(--m360-text-muted)]">
          Loading {displayTitle.toLowerCase()}...
        </div>
      ) : error ? (
        <div className="m360-card p-8 text-center text-xs text-[var(--m360-error)]">
          Failed to load records: {error instanceof Error ? error.message : 'Unknown error'}
        </div>
      ) : filtered.length === 0 ? (
        <div className="m360-card p-10 text-center space-y-3">
          <p className="text-sm font-semibold">No {displayTitle.toLowerCase()} found</p>
          <p className="text-xs text-[var(--m360-text-muted)] max-w-md mx-auto">
            {search
              ? 'Try clearing your search or status filter to view saved records.'
              : `Create your first entry in ${displayTitle} to start tracking live structured records.`}
          </p>
          {!search && (
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
            >
              <Plus className="w-3.5 h-3.5" /> {primaryCta}
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((row) => {
            const cardTitle = getRecordTitle(row);
            const status = typeof row.status === 'string' ? row.status : null;
            const priority = typeof row.priority === 'string' ? row.priority : null;
            const notes = row.notes ?? row.description ?? row.summary ?? row.minutes;
            const progress = typeof row.progress === 'number' || typeof row.progress_percent === 'number'
              ? Number(row.progress ?? row.progress_percent)
              : null;

            return (
              <div
                key={row.id}
                className="m360-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--m360-primary)]/40 transition-colors"
              >
                <div className="space-y-3">
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(row)}
                        className="font-headline text-base font-semibold text-left hover:underline truncate block max-w-full"
                      >
                        {cardTitle}
                      </button>
                      <div className="text-[11px] font-mono text-[var(--m360-text-muted)] mt-0.5">
                        #{row.id.slice(0, 8)}
                        {row.created_at
                          ? ` · ${new Date(String(row.created_at)).toLocaleDateString('en-IN')}`
                          : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {priority && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase border border-[var(--m360-border)]">
                          {priority}
                        </span>
                      )}
                      {status && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[var(--m360-surface-secondary)] border border-[var(--m360-border)]">
                          {status}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Structured Metadata Grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {columns.slice(0, 6).map((c) => (
                      <div key={c.key} className="p-2 rounded bg-[var(--m360-surface-secondary)]/60">
                        <div className="text-[10px] uppercase tracking-wider text-[var(--m360-text-muted)]">
                          {c.label}
                        </div>
                        <div className={`mt-0.5 truncate font-medium ${c.isNumeric ? 'tabular-nums font-mono' : ''}`}>
                          {formatCellValue(c.key, row[c.key])}
                        </div>
                      </div>
                    ))}
                  </div>

                  {progress !== null && !Number.isNaN(progress) && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[var(--m360-text-muted)]">
                        <span>Progress</span>
                        <span className="font-mono tabular-nums">{progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--m360-surface-secondary)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--m360-primary)]"
                          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {Boolean(notes) && (
                    <p className="text-xs text-[var(--m360-text-muted)] line-clamp-2 whitespace-pre-wrap">
                      {String(notes)}
                    </p>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[var(--m360-border-subtle)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--m360-border)] text-[11px] font-medium hover:bg-[var(--m360-surface-secondary)]"
                    >
                      <Eye className="w-3 h-3" /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(row)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--m360-border)] text-[11px] font-medium hover:bg-[var(--m360-surface-secondary)]"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(row)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--m360-border)] text-[11px] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
                      title="Duplicate record"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchiveToggle(row)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--m360-border)] text-[11px] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
                      title={status === 'archived' ? 'Restore record' : 'Archive record'}
                    >
                      {status === 'archived' ? <RotateCcw className="w-3 h-3" /> : <Archive className="w-3 h-3" />}
                    </button>
                    {extraRecordActions?.(row)}
                  </div>

                  {confirmDeleteId === row.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteConfirmed(row.id)}
                        className="px-2 py-1 rounded bg-[var(--m360-error)] text-white text-[11px] font-medium"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded border border-[var(--m360-border)] text-[11px]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(row.id)}
                      className="p-1.5 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : viewMode === 'compact' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((row) => (
            <div key={row.id} className="m360-card p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(row)}
                  className="font-medium text-sm text-left truncate hover:underline"
                >
                  {getRecordTitle(row)}
                </button>
                {typeof row.status === 'string' && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--m360-surface-secondary)]">
                    {row.status}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[var(--m360-text-muted)] truncate">
                {columns
                  .slice(1, 3)
                  .map((c) => `${c.label}: ${formatCellValue(c.key, row[c.key])}`)
                  .join(' · ')}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--m360-border-subtle)] text-[11px]">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => openEditForm(row)} className="hover:underline">
                    Edit
                  </button>
                  <button type="button" onClick={() => setSelectedRecord(row)} className="hover:underline">
                    Details
                  </button>
                </div>
                {extraRecordActions?.(row)}
              </div>
            </div>
          ))}
        </div>
      ) : viewMode === 'list' ? (
        <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
          {filtered.map((row) => (
            <div
              key={row.id}
              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--m360-surface-secondary)]/50"
            >
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(row)}
                  className="font-medium text-sm text-left hover:underline truncate block"
                >
                  {getRecordTitle(row)}
                </button>
                <div className="text-[11px] text-[var(--m360-text-muted)] flex flex-wrap gap-3 mt-0.5">
                  {columns.slice(0, 4).map((c) => (
                    <span key={c.key}>
                      {c.label}: <strong className="font-medium text-[var(--m360-text)]">{formatCellValue(c.key, row[c.key])}</strong>
                    </span>
                  ))}
                  {Boolean(row.created_at) && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(String(row.created_at)).toLocaleDateString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {extraRecordActions?.(row)}
                <button
                  type="button"
                  onClick={() => openEditForm(row)}
                  className="px-2.5 py-1 rounded border border-[var(--m360-border)] text-xs"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(row)}
                  className="px-2.5 py-1 rounded border border-[var(--m360-border)] text-xs"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(row.id)}
                  className="p-1.5 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="m360-card overflow-hidden">
          <div className="overflow-x-auto m360-scroll-subtle">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]">
                  {columns.map((c) => (
                    <th
                      key={c.key}
                      className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]"
                    >
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--m360-border-subtle)]">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[var(--m360-surface-secondary)]/50">
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={`px-4 py-3 text-xs ${c.isNumeric ? 'tabular-nums font-mono' : ''}`}
                      >
                        {formatCellValue(c.key, row[c.key])}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {extraRecordActions?.(row)}
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(row)}
                          className="p-1.5 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditForm(row)}
                          className="p-1.5 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(row.id)}
                          className="p-1.5 rounded text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Detail Drawer */}
      <RecordDetailDrawer
        record={selectedRecord}
        title={displayTitle}
        moduleId={moduleId}
        entityType={tableName}
        fields={fields}
        onClose={() => setSelectedRecord(null)}
        onEdit={openEditForm}
        onDuplicate={handleDuplicate}
        onArchiveToggle={handleArchiveToggle}
        onDelete={(id) => setConfirmDeleteId(id)}
        onExportPdf={handleSingleRecordPdf}
        extraActions={selectedRecord ? extraRecordActions?.(selectedRecord) : undefined}
      />

      {/* Delete Confirmation Modal (for Table/List/Drawer) */}
      {confirmDeleteId && viewMode !== 'cards' && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="m360-card max-w-sm w-full p-5 space-y-4">
            <h4 className="font-headline text-sm font-semibold">Confirm Record Deletion</h4>
            <p className="text-xs text-[var(--m360-text-muted)]">
              Are you sure you want to permanently delete this record? Consider archiving instead if you want to preserve history.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteConfirmed(confirmDeleteId)}
                className="px-3 py-1.5 rounded bg-[var(--m360-error)] text-white text-xs font-medium"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Export & Preview Studio */}
      <PdfPreviewDialog
        open={pdfPreviewOpen}
        onClose={() => setPdfPreviewOpen(false)}
        filename={`m360-${moduleId}-${tableName}`}
        moduleName={displayTitle}
        moduleId={moduleId}
        defaultTitle={`${displayTitle} Report`}
        defaultSubtitle={subtitle}
        columns={columns.map((c) => ({ header: c.label, key: c.key }))}
        rows={filtered}
        summary={[
          { label: 'Total Records', value: String(filtered.length) },
          { label: 'Module', value: displayTitle },
          { label: 'AI Privacy', value: `Level ${privacyLevel}` },
        ]}
        allowSensitiveLocalExport
      />
    </div>
  );
}
