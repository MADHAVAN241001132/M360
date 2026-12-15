import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import { getModulePrivacyLevel } from './ai-privacy';

export interface ExportColumn {
  header: string;
  key: string;
}

export interface PdfSummaryItem {
  label: string;
  value: string;
}

export interface StructuredPdfOptions {
  filename: string;
  moduleName: string;
  title: string;
  subtitle?: string;
  ownerName?: string;
  period?: string;
  orientation?: 'portrait' | 'landscape';
  summary?: PdfSummaryItem[];
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
  notes?: string[];
  moduleId?: string;
  allowSensitiveLocalExport?: boolean;
}

export function exportToCSV(filename: string, columns: ExportColumn[], rows: Array<Record<string, unknown>>) {
  const escape = (v: unknown) => {
    const str = v === null || v === undefined ? '' : String(v);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const headerLine = columns.map((c) => escape(c.header)).join(',');
  const dataLines = rows.map((r) => columns.map((c) => escape(r[c.key])).join(','));
  const blob = new Blob([[headerLine, ...dataLines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${filename}.csv`);
}

export function exportToJSON(filename: string, payload: unknown, options?: { excludeLevel0?: boolean }) {
  const data = options?.excludeLevel0 ? stripLevel0Sections(payload) : payload;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `${filename}.json`);
}

export async function exportToExcel(
  filename: string,
  sheetName: string,
  columns: ExportColumn[],
  rows: Array<Record<string, unknown>>,
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'M360 — Madhavan';
  workbook.created = new Date();
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = columns.map((c) => ({ header: c.header, key: c.key, width: 24 }));
  rows.forEach((r) => sheet.addRow(r));
  sheet.getRow(1).font = { bold: true };
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, `${filename}.xlsx`);
}

export function buildStructuredPdfDocument(opts: StructuredPdfOptions): jsPDF {
  if (opts.moduleId && getModulePrivacyLevel(opts.moduleId) === 0 && !opts.allowSensitiveLocalExport) {
    throw new Error('Level 0 private module exports require explicit local authorization.');
  }

  const orientation = opts.orientation ?? 'portrait';
  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const drawHeader = (isFirstPage: boolean) => {
    // M360 Monochrome Geometric Emblem
    doc.setFillColor(16, 16, 16);
    doc.roundedRect(margin, 11, 9, 9, 2, 2, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.7);
    doc.circle(margin + 4.5, 15.5, 2.8, 'S');
    doc.line(margin + 3.1, 16.8, margin + 3.1, 14.2);
    doc.line(margin + 3.1, 14.2, margin + 4.5, 15.6);
    doc.line(margin + 4.5, 15.6, margin + 5.9, 14.2);
    doc.line(margin + 5.9, 14.2, margin + 5.9, 16.8);

    doc.setTextColor(23, 23, 23);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('M360', margin + 12, 15);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(104, 104, 104);
    doc.text('Your Life. In Every Dimension.', margin + 12, 19);

    doc.setFontSize(8);
    doc.text(
      `Owner: ${opts.ownerName ?? 'Madhavan'}  |  ${opts.moduleName}`,
      pageWidth - margin,
      15,
      { align: 'right' },
    );
    doc.text(
      `Generated: ${new Date().toLocaleString('en-IN')}${opts.period ? `  |  Period: ${opts.period}` : ''}`,
      pageWidth - margin,
      19,
      { align: 'right' },
    );

    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(margin, 23, pageWidth - margin, 23);

    if (isFirstPage) {
      doc.setTextColor(23, 23, 23);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text(opts.title, margin, 31);
      if (opts.subtitle) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(95, 95, 95);
        doc.text(opts.subtitle, margin, 36.5);
      }
    }
  };

  drawHeader(true);
  let y = opts.subtitle ? 43 : 38;

  // Summary KPI bar
  if (opts.summary && opts.summary.length > 0) {
    const cols = Math.min(opts.summary.length, 4);
    const boxW = (contentWidth - (cols - 1) * 3) / cols;
    opts.summary.slice(0, 4).forEach((item, idx) => {
      const x = margin + idx * (boxW + 3);
      doc.setFillColor(246, 246, 248);
      doc.setDrawColor(229, 229, 229);
      doc.roundedRect(x, y, boxW, 14, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(104, 104, 104);
      doc.text(item.label.toUpperCase(), x + 3, y + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(23, 23, 23);
      doc.text(String(item.value).slice(0, 24), x + 3, y + 11);
    });
    y += 20;
  }

  // Table rendering with auto-pagination and repeated header
  if (opts.columns.length > 0) {
    const colCount = opts.columns.length;
    const colW = contentWidth / colCount;

    const drawTableHeader = (currY: number) => {
      doc.setFillColor(23, 23, 23);
      doc.rect(margin, currY, contentWidth, 7.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      opts.columns.forEach((col, i) => {
        const label = doc.splitTextToSize(col.header, colW - 3)[0] ?? col.header;
        doc.text(label, margin + i * colW + 2, currY + 5);
      });
      return currY + 7.5;
    };

    y = drawTableHeader(y);

    opts.rows.forEach((row, rowIdx) => {
      const cellLines = opts.columns.map((col) => {
        const raw = row[col.key];
        const text = raw === null || raw === undefined || raw === '' ? '—' : String(raw);
        return doc.splitTextToSize(text, colW - 3) as string[];
      });
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowHeight = Math.max(6.8, maxLines * 4.2 + 2.6);

      if (y + rowHeight > pageHeight - 16) {
        doc.addPage();
        drawHeader(false);
        y = 28;
        y = drawTableHeader(y);
      }

      if (rowIdx % 2 === 1) {
        doc.setFillColor(248, 248, 250);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }
      doc.setDrawColor(235, 235, 237);
      doc.line(margin, y + rowHeight, pageWidth - margin, y + rowHeight);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(23, 23, 23);
      cellLines.forEach((lines, i) => {
        lines.forEach((line, lIdx) => {
          doc.text(line, margin + i * colW + 2, y + 4.5 + lIdx * 4.2);
        });
      });
      y += rowHeight;
    });
  }

  // Optional Notes Section
  if (opts.notes && opts.notes.length > 0) {
    y += 6;
    if (y > pageHeight - 28) {
      doc.addPage();
      drawHeader(false);
      y = 28;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(23, 23, 23);
    doc.text('Notes & Observations', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(65, 65, 65);
    for (const note of opts.notes) {
      const wrapped = doc.splitTextToSize(note, contentWidth) as string[];
      for (const line of wrapped) {
        if (y > pageHeight - 16) {
          doc.addPage();
          drawHeader(false);
          y = 28;
        }
        doc.text(line, margin, y);
        y += 4.5;
      }
    }
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `M360 Personal Life OS · Confidential`,
      margin,
      pageHeight - 8,
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' },
    );
  }

  return doc;
}

export function exportStructuredPDF(opts: StructuredPdfOptions) {
  const doc = buildStructuredPdfDocument(opts);
  doc.save(`${opts.filename}.pdf`);
}

export function exportToPDF(
  filename: string,
  title: string,
  subtitle: string,
  lines: string[],
) {
  exportStructuredPDF({
    filename,
    moduleName: 'M360 Report',
    title,
    subtitle,
    columns: [],
    rows: [],
    notes: lines,
  });
}

function stripLevel0Sections(payload: unknown): unknown {
  if (!payload || typeof payload !== 'object') return payload;
  if (Array.isArray(payload)) return payload;
  const copy: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload as Record<string, unknown>)) {
    if (getModulePrivacyLevel(k) === 0) continue;
    copy[k] = v;
  }
  return copy;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
