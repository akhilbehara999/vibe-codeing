/**
 * Document & Data Converters
 * All conversions here work 100% client-side via npm packages loaded on demand.
 */

import { jsPDF } from 'jspdf';

// --- Markdown → HTML ---
export const convertMarkdownToHtml = async (file: File): Promise<Blob> => {
  const { marked } = await import('marked');
  const text = await file.text();
  const htmlBody = await marked(text);
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${file.name.replace(/\.md$/i, '')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; line-height: 1.6; color: #1a1a2e; }
    h1, h2, h3 { color: #16213e; }
    code { background: #f0f0f0; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
    pre { background: #f0f0f0; padding: 1rem; border-radius: 8px; overflow-x: auto; }
    pre code { background: none; padding: 0; }
    blockquote { border-left: 4px solid #6366f1; margin: 1rem 0; padding: 0.5rem 1rem; color: #555; }
    a { color: #6366f1; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
    th { background: #f5f5f5; }
    img { max-width: 100%; }
  </style>
</head>
<body>
${htmlBody}
</body>
</html>`;
  return new Blob([fullHtml], { type: 'text/html' });
};

// --- Markdown → PDF ---
export const convertMarkdownToPdf = async (file: File): Promise<Blob> => {
  const { marked } = await import('marked');
  const text = await file.text();
  const html = await marked(text);
  // Strip tags for clean PDF text (jspdf doesn't render HTML)
  const plainText = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '  • ')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const doc = new jsPDF();
  const lines = doc.splitTextToSize(plainText, 180);
  
  let y = 15;
  const pageHeight = doc.internal.pageSize.getHeight();
  for (const line of lines) {
    if (y > pageHeight - 15) {
      doc.addPage();
      y = 15;
    }
    doc.text(line, 15, y);
    y += 7;
  }

  return doc.output('blob');
};

// --- HTML → Markdown ---
export const convertHtmlToMarkdown = async (file: File): Promise<Blob> => {
  const TurndownService = (await import('turndown')).default;
  const turndown = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
  });
  const html = await file.text();
  const markdown = turndown.turndown(html);
  return new Blob([markdown], { type: 'text/markdown' });
};

// --- JSON → CSV ---
export const convertJsonToCsv = async (file: File): Promise<Blob> => {
  const text = await file.text();
  const json = JSON.parse(text);

  if (!Array.isArray(json) || json.length === 0) {
    throw new Error('JSON must be an array of objects to convert to CSV.');
  }

  const headers = Object.keys(json[0]);
  const csvLines = [headers.join(',')];

  for (const obj of json) {
    const values = headers.map(h => {
      const val = String(obj[h] ?? '');
      // Escape values that contain commas, quotes, or newlines
      return val.includes(',') || val.includes('"') || val.includes('\n')
        ? `"${val.replace(/"/g, '""')}"` 
        : val;
    });
    csvLines.push(values.join(','));
  }

  return new Blob([csvLines.join('\n')], { type: 'text/csv' });
};

// --- Excel (.xlsx) → CSV ---
export const convertExcelToCsv = async (file: File): Promise<Blob> => {
  const XLSX = await import('xlsx');
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const csv = XLSX.utils.sheet_to_csv(firstSheet);
  return new Blob([csv], { type: 'text/csv' });
};

// --- Excel (.xlsx) → JSON ---
export const convertExcelToJson = async (file: File): Promise<Blob> => {
  const XLSX = await import('xlsx');
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(firstSheet);
  return new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
};

// --- CSV → Excel (.xlsx) ---
export const convertCsvToExcel = async (file: File): Promise<Blob> => {
  const XLSX = await import('xlsx');
  const text = await file.text();
  const rows = text.split('\n').map(row => row.split(',').map(cell => cell.trim()));
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
