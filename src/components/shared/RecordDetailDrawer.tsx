import { Calendar, Copy, Edit3, Archive, RotateCcw, Trash2, X, FileText, Clock, Paperclip } from 'lucide-react';
import type { FieldSpec } from './ModuleCrudPage';
import { UniversalFileManager } from './UniversalFileManager';
import { ActionableLink, ContactActions } from './ContactActions';

interface RecordDetailDrawerProps {
  record: (Record<string, unknown> & { id: string }) | null;
  title: string;
  moduleId?: string;
  entityType?: string;
  fields: FieldSpec[];
  onClose: () => void;
  onEdit: (row: Record<string, unknown> & { id: string }) => void;
  onDuplicate: (row: Record<string, unknown> & { id: string }) => void;
  onArchiveToggle: (row: Record<string, unknown> & { id: string }) => void;
  onDelete: (id: string) => void;
  onExportPdf?: (row: Record<string, unknown> & { id: string }) => void;
  extraActions?: React.ReactNode;
}

const SKIP_KEYS = new Set(['id', 'owner_id', 'deleted_at']);

function formatFieldLabel(key: string, fields: FieldSpec[]): string {
  const found = fields.find((f) => f.key === key);
  if (found) return found.label;
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatFieldValue(key: string, val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.join(', ') || '—';
  if (typeof val === 'object') return JSON.stringify(val);
  if (key.includes('inr') || key.includes('amount') || key.includes('fee') || key.includes('budget')) {
    const num = Number(val);
    if (!Number.isNaN(num)) return `₹${num.toLocaleString('en-IN')}`;
  }
  if ((key === 'created_at' || key === 'updated_at') && typeof val === 'string') {
    const d = new Date(val);
    if (!Number.isNaN(d.getTime())) return d.toLocaleString('en-IN');
  }
  return String(val);
}

export function RecordDetailDrawer({
  record,
  title,
  moduleId = 'knowledge',
  entityType = 'record',
  fields,
  onClose,
  onEdit,
  onDuplicate,
  onArchiveToggle,
  onDelete,
  onExportPdf,
  extraActions,
}: RecordDetailDrawerProps) {
  if (!record) return null;

  const primaryTitle = String(
    record.title ??
      record.name ??
      record.student_name ??
      record.company_name ??
      record.client_name ??
      record.subject_name ??
      record.full_name ??
      record.batch_name ??
      record.program_name ??
      record.institution_name ??
      record.problem_title ??
      record.category ??
      `Record ${record.id.slice(0, 8)}`,
  );

  const isArchived = record.status === 'archived' || record.is_archived === true;

  const entries = Object.entries(record).filter(
    ([k, v]) => !SKIP_KEYS.has(k) && v !== undefined && v !== null && v !== '',
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end">
      <div className="w-full sm:max-w-xl bg-[var(--m360-surface)] border-l border-[var(--m360-border)] h-[100dvh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--m360-border)] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--m360-text-muted)]">
              {title} · Record Details
            </div>
            <h3 className="font-headline text-lg font-semibold truncate mt-0.5">{primaryTitle}</h3>
            <div className="text-[11px] font-mono text-[var(--m360-text-muted)] mt-0.5">
              ID: {record.id.slice(0, 8)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[var(--m360-surface-secondary)] text-[var(--m360-text-muted)]"
            aria-label="Close record details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="px-6 py-3 border-b border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(record)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium"
          >
            <Edit3 className="w-3.5 h-3.5" /> Edit
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(record)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs"
          >
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </button>
          <button
            type="button"
            onClick={() => onArchiveToggle(record)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs"
          >
            {isArchived ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
            {isArchived ? 'Restore' : 'Archive'}
          </button>
          {onExportPdf && (
            <button
              type="button"
              onClick={() => onExportPdf(record)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--m360-border)] bg-[var(--m360-surface)] text-xs"
            >
              <FileText className="w-3.5 h-3.5" /> Export PDF
            </button>
          )}
          {extraActions}
          <button
            type="button"
            onClick={() => onDelete(record.id)}
            className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[var(--m360-error)]/40 text-[var(--m360-error)] text-xs hover:bg-[var(--m360-error)]/10"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>

        {/* Full Field Inspection */}
        <div className="flex-1 overflow-y-auto m360-scroll-subtle p-6 space-y-5">
          {/* Actionable Contact & External Link Strip */}
          {(Boolean(record.phone || record.parent_phone || record.student_phone || record.contact_phone || record.email) ||
            Boolean(record.website || record.github_url || record.deployment_url || record.meeting_link || record.url_or_path)) && (
            <div className="p-3.5 rounded-xl border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]/70 space-y-2.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                Quick Actions
              </div>
              <ContactActions
                phone={typeof record.student_phone === 'string' ? record.student_phone : typeof record.phone === 'string' ? record.phone : typeof record.contact_phone === 'string' ? record.contact_phone : null}
                whatsapp={typeof record.whatsapp_number === 'string' ? record.whatsapp_number : null}
                email={typeof record.email === 'string' ? record.email : null}
              />
              {typeof record.parent_phone === 'string' && record.parent_phone && (
                <ContactActions label="Parent" phone={record.parent_phone} />
              )}
              <div className="flex flex-wrap gap-1.5">
                <ActionableLink kind="website" url={typeof record.website === 'string' ? record.website : null} />
                <ActionableLink kind="github" url={typeof record.github_url === 'string' ? record.github_url : null} />
                <ActionableLink kind="deployment" url={typeof record.deployment_url === 'string' ? record.deployment_url : null} />
                <ActionableLink kind="meeting" url={typeof record.meeting_link === 'string' ? record.meeting_link : null} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {entries
              .filter(([k]) => k !== 'created_at' && k !== 'updated_at')
              .map(([key, val]) => {
                const text = formatFieldValue(key, val);
                const isLong = text.length > 60 || key.includes('notes') || key.includes('description') || key.includes('summary') || key.includes('minutes');
                return (
                  <div
                    key={key}
                    className={`p-3 rounded-lg border border-[var(--m360-border-subtle)] bg-[var(--m360-surface-secondary)]/50 ${
                      isLong ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)]">
                      {formatFieldLabel(key, fields)}
                    </div>
                    <div className="text-xs mt-1 whitespace-pre-wrap break-words">{text}</div>
                  </div>
                );
              })}
          </div>

          {/* Linked Documents & Attachments */}
          <div className="pt-4 border-t border-[var(--m360-border)] space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5" /> Linked Files & Attachments
            </div>
            <UniversalFileManager
              moduleId={moduleId}
              entityType={entityType}
              entityId={record.id}
              compact
            />
          </div>

          {/* Activity & Timestamps */}
          <div className="pt-4 border-t border-[var(--m360-border)] space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--m360-text-muted)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Activity & Metadata
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--m360-text-muted)]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Created: {formatFieldValue('created_at', record.created_at)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Updated: {formatFieldValue('updated_at', record.updated_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
