import { useMemo, useState } from 'react';
import { Download, Printer, X, FileText } from 'lucide-react';
import {
  buildStructuredPdfDocument,
  type ExportColumn,
  type PdfSummaryItem,
} from '@/engines/export-engine';
import { M360Logo } from '@/components/brand/M360Logo';

interface PdfPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  filename: string;
  moduleName: string;
  moduleId?: string;
  defaultTitle: string;
  defaultSubtitle?: string;
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
  summary?: PdfSummaryItem[];
  notes?: string[];
  allowSensitiveLocalExport?: boolean;
}

export function PdfPreviewDialog({
  open,
  onClose,
  filename,
  moduleName,
  moduleId,
  defaultTitle,
  defaultSubtitle = '',
  columns,
  rows,
  summary = [],
  notes = [],
  allowSensitiveLocalExport = false,
}: PdfPreviewDialogProps) {
  const [title, setTitle] = useState(defaultTitle);
  const [subtitle, setSubtitle] = useState(defaultSubtitle);
  const [period, setPeriod] = useState(new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }));
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>(
    columns.length > 5 ? 'landscape' : 'portrait',
  );
  const [includeSummary, setIncludeSummary] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const previewRows = useMemo(() => rows.slice(0, 15), [rows]);

  if (!open) return null;

  const handleDownload = () => {
    try {
      setError(null);
      const doc = buildStructuredPdfDocument({
        filename,
        moduleName,
        moduleId,
        title: title.trim() || defaultTitle,
        subtitle: subtitle.trim() || undefined,
        period: period.trim() || undefined,
        orientation,
        summary: includeSummary ? summary : [],
        columns,
        rows,
        notes,
        allowSensitiveLocalExport,
      });
      doc.save(`${filename}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PDF');
    }
  };

  const handlePrint = () => {
    try {
      setError(null);
      const doc = buildStructuredPdfDocument({
        filename,
        moduleName,
        moduleId,
        title: title.trim() || defaultTitle,
        subtitle: subtitle.trim() || undefined,
        period: period.trim() || undefined,
        orientation,
        summary: includeSummary ? summary : [],
        columns,
        rows,
        notes,
        allowSensitiveLocalExport,
      });
      const url = doc.output('bloburl');
      window.open(String(url), '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open print preview');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-0 sm:p-4">
      <div className="m360-card w-full max-w-4xl h-[100dvh] sm:h-auto sm:max-h-[90dvh] rounded-none sm:rounded-xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--m360-border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <h3 className="font-headline text-sm font-semibold">PDF Export & Print Studio</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[var(--m360-surface-secondary)] text-[var(--m360-text-muted)]"
            aria-label="Close PDF preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto m360-scroll-subtle space-y-5">
          {/* Configuration Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Report Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Period</label>
              <input
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Orientation</label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                className="w-full px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              >
                <option value="portrait">A4 Portrait</option>
                <option value="landscape">A4 Landscape</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--m360-text-muted)] mb-1">Subtitle / Description</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSummary}
                  onChange={(e) => setIncludeSummary(e.target.checked)}
                />
                <span>Include KPI Summary</span>
              </label>
            </div>
          </div>

          {error && <p className="text-xs text-[var(--m360-error)]">{error}</p>}

          {/* Paper Sheet Preview */}
          <div className="border border-[var(--m360-border)] rounded-lg bg-white text-neutral-900 p-6 space-y-4 shadow-inner">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <M360Logo variant="full" size="sm" />
              <div className="text-right text-[11px] text-neutral-500">
                <div>Owner: Madhavan · {moduleName}</div>
                <div>Period: {period || 'Current'}</div>
              </div>
            </div>

            <div>
              <h4 className="font-headline text-base font-bold text-neutral-900">{title || defaultTitle}</h4>
              {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
            </div>

            {includeSummary && summary.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {summary.slice(0, 4).map((s) => (
                  <div key={s.label} className="p-2.5 rounded border border-neutral-200 bg-neutral-50">
                    <div className="text-[10px] uppercase text-neutral-500">{s.label}</div>
                    <div className="text-sm font-bold text-neutral-900 tabular-nums">{s.value}</div>
                  </div>
                ))}
              </div>
            )}

            {columns.length > 0 && (
              <div className="overflow-x-auto border border-neutral-200 rounded">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-900 text-white">
                      {columns.map((c) => (
                        <th key={c.key} className="px-3 py-2 text-[10px] uppercase tracking-wider font-semibold">
                          {c.header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {previewRows.map((row, idx) => (
                      <tr key={idx} className={idx % 2 === 1 ? 'bg-neutral-50' : ''}>
                        {columns.map((c) => (
                          <td key={c.key} className="px-3 py-1.5 text-[11px] text-neutral-800">
                            {String(row[c.key] ?? '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > previewRows.length && (
                  <div className="px-3 py-1.5 text-[10px] text-neutral-500 bg-neutral-50 border-t border-neutral-200">
                    Showing first {previewRows.length} of {rows.length} rows in preview. Full dataset will be included in the downloaded PDF.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[var(--m360-border)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--m360-text-muted)]">
            {rows.length} records · A4 {orientation}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded border border-[var(--m360-border)]"
            >
              <Printer className="w-3.5 h-3.5" /> Print Preview
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)]"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
