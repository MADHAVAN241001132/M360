import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { useTasks } from '@/hooks/use-tasks';
import { exportToCSV, exportToExcel, exportToJSON } from '@/engines/export-engine';
import { PdfPreviewDialog } from '@/components/shared/PdfPreviewDialog';

export function ReportsCentre() {
  const { tasks } = useTasks();
  const [pdfOpen, setPdfOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-xl font-semibold">Reports & Exports Centre</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          PDF, Excel (.xlsx), CSV & JSON exports · Level 0 Journal records excluded from automated combined reports
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setPdfOpen(true)}
          className="m360-card p-5 text-left hover:border-[var(--m360-text-muted)] space-y-2"
        >
          <FileText className="w-5 h-5" />
          <div className="font-headline text-sm font-semibold">PDF Export Studio</div>
          <p className="text-xs text-[var(--m360-text-muted)]">Preview, customize & print A4 PDF</p>
        </button>

        <button
          type="button"
          onClick={() =>
            exportToExcel(
              'm360-universal-tasks',
              'Tasks',
              [
                { header: 'Title', key: 'title' },
                { header: 'Module', key: 'module' },
                { header: 'Status', key: 'status' },
                { header: 'Priority', key: 'priority' },
                { header: 'Est Minutes', key: 'estimated_minutes' },
              ],
              tasks as unknown as Array<Record<string, unknown>>,
            )
          }
          className="m360-card p-5 text-left hover:border-[var(--m360-text-muted)] space-y-2"
        >
          <Download className="w-5 h-5" />
          <div className="font-headline text-sm font-semibold">Export Excel (.xlsx)</div>
          <p className="text-xs text-[var(--m360-text-muted)]">Structured workbook via ExcelJS</p>
        </button>

        <button
          type="button"
          onClick={() =>
            exportToCSV(
              'm360-universal-tasks',
              [
                { header: 'Title', key: 'title' },
                { header: 'Module', key: 'module' },
                { header: 'Status', key: 'status' },
                { header: 'Priority', key: 'priority' },
              ],
              tasks as unknown as Array<Record<string, unknown>>,
            )
          }
          className="m360-card p-5 text-left hover:border-[var(--m360-text-muted)] space-y-2"
        >
          <Download className="w-5 h-5" />
          <div className="font-headline text-sm font-semibold">Export CSV</div>
          <p className="text-xs text-[var(--m360-text-muted)]">Standard RFC-4180 CSV</p>
        </button>

        <button
          type="button"
          onClick={() => exportToJSON('m360-universal-tasks', { tasks }, { excludeLevel0: true })}
          className="m360-card p-5 text-left hover:border-[var(--m360-text-muted)] space-y-2"
        >
          <Download className="w-5 h-5" />
          <div className="font-headline text-sm font-semibold">Export JSON</div>
          <p className="text-xs text-[var(--m360-text-muted)]">Level 0 privacy-filtered JSON</p>
        </button>
      </div>

      <PdfPreviewDialog
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        filename="m360-universal-tasks"
        moduleName="Reports & Exports Centre"
        defaultTitle="M360 Universal Task Report"
        defaultSubtitle="Cross-module tasks & estimated time summary (Level 0 excluded)"
        columns={[
          { header: 'Title', key: 'title' },
          { header: 'Module', key: 'module' },
          { header: 'Status', key: 'status' },
          { header: 'Priority', key: 'priority' },
          { header: 'Est (m)', key: 'estimated_minutes' },
        ]}
        rows={tasks as unknown as Array<Record<string, unknown>>}
        summary={[
          { label: 'Total Tasks', value: String(tasks.length) },
          { label: 'Completed', value: String(tasks.filter((t) => t.status === 'done').length) },
          { label: 'Pending', value: String(tasks.filter((t) => t.status !== 'done').length) },
        ]}
      />
    </div>
  );
}
