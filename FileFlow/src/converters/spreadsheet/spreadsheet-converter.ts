import type { FileFormat } from '../../types/file';
import type { ConversionOptions, ConversionProgress, ConversionResult } from '../../types/conversion';
import type { Converter } from '../converter';
import { generateOutputFilename } from '../converter';

/**
 * Robust spreadsheet converter supporting XLSX/XLS <-> CSV and XLSX/CSV -> PDF.
 * Runs entirely client-side using SheetJS (xlsx) and jsPDF-autotable.
 */
export class SpreadsheetConverter implements Converter {
  canConvert(inputFormat: FileFormat, outputFormat: FileFormat): boolean {
    if (inputFormat === 'xlsx') {
      return outputFormat === 'csv' || outputFormat === 'pdf';
    }
    if (inputFormat === 'csv') {
      return outputFormat === 'xlsx' || outputFormat === 'pdf';
    }
    return false;
  }

  async convert(
    input: File,
    outputFormat: FileFormat,
    options: ConversionOptions,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    onProgress?.({ percent: 15, stage: 'Loading spreadsheet engine...' });
    const XLSX = await import('xlsx');

    onProgress?.({ percent: 30, stage: 'Parsing spreadsheet workbook...' });
    const arrayBuffer = await input.arrayBuffer();
    
    let workbook: any;
    try {
      workbook = XLSX.read(arrayBuffer, {
        type: 'array',
        cellDates: true,
        cellNF: true,
        cellText: true,
      });
    } catch (err: any) {
      throw new Error(`Failed to parse spreadsheet: ${err?.message || 'Invalid or corrupted file'}`);
    }

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      throw new Error('The spreadsheet contains no sheets or readable data.');
    }

    // CSV Output
    if (outputFormat === 'csv') {
      onProgress?.({ percent: 60, stage: 'Exporting sheet to CSV...' });
      let targetSheetName = workbook.SheetNames[0];
      if (options.worksheet && options.worksheet !== 'all') {
        if (typeof options.worksheet === 'string' && workbook.SheetNames.includes(options.worksheet)) {
          targetSheetName = options.worksheet;
        } else if (typeof options.worksheet === 'number' && workbook.SheetNames[options.worksheet]) {
          targetSheetName = workbook.SheetNames[options.worksheet];
        }
      }

      const worksheet = workbook.Sheets[targetSheetName];
      if (!worksheet) {
        throw new Error(`Worksheet "${targetSheetName}" not found.`);
      }

      const delimiter = options.delimiter || ',';
      const csvString = XLSX.utils.sheet_to_csv(worksheet, { FS: delimiter });
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });

      onProgress?.({ percent: 100, stage: 'Complete' });
      return {
        blob,
        filename: generateOutputFilename(input.name, 'csv'),
        mimeType: 'text/csv',
        size: blob.size,
      };
    }

    // XLSX Output (from CSV)
    if (outputFormat === 'xlsx') {
      onProgress?.({ percent: 70, stage: 'Building Excel workbook...' });
      const outBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([outBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      onProgress?.({ percent: 100, stage: 'Complete' });
      return {
        blob,
        filename: generateOutputFilename(input.name, 'xlsx'),
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        size: blob.size,
      };
    }

    // PDF Output
    if (outputFormat === 'pdf') {
      onProgress?.({ percent: 45, stage: 'Initializing PDF layout engine...' });
      const { jsPDF } = await import('jspdf');
      const autotableModule = await import('jspdf-autotable');
      const autoTable = (autotableModule as any).autoTable || (autotableModule as any).default;

      // Determine which sheets to convert
      let sheetsToProcess: string[] = workbook.SheetNames;
      if (options.worksheet && options.worksheet !== 'all') {
        if (typeof options.worksheet === 'string' && workbook.SheetNames.includes(options.worksheet)) {
          sheetsToProcess = [options.worksheet];
        } else if (typeof options.worksheet === 'number' && workbook.SheetNames[options.worksheet]) {
          sheetsToProcess = [workbook.SheetNames[options.worksheet]];
        }
      }

      let doc: any = null;
      let renderedSheetsCount = 0;

      for (let sIdx = 0; sIdx < sheetsToProcess.length; sIdx++) {
        const sheetName = sheetsToProcess[sIdx];
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) continue;

        onProgress?.({
          percent: Math.round(45 + ((sIdx + 1) / sheetsToProcess.length) * 45),
          stage: `Formatting sheet "${sheetName}" (${sIdx + 1}/${sheetsToProcess.length})...`,
        });

        // Extract raw tabular data preserving cell text formatting
        const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          raw: false,
          defval: '',
        });

        // Calculate max columns across all rows in this sheet
        let maxCols = 0;
        for (const row of rawData) {
          if (Array.isArray(row) && row.length > maxCols) {
            maxCols = row.length;
          }
        }

        if (maxCols === 0) continue;

        // Normalize rows and remove completely blank rows
        const normalizedRows: string[][] = [];
        for (const row of rawData) {
          if (!Array.isArray(row)) continue;
          const cleanRow = row.map((cell: any) => String(cell ?? '').trim());
          if (cleanRow.some((c) => c !== '')) {
            while (cleanRow.length < maxCols) {
              cleanRow.push('');
            }
            normalizedRows.push(cleanRow);
          }
        }

        if (normalizedRows.length === 0) continue;

        // Auto-determine orientation and format based on column width
        const userOrientation = options.orientation;
        const autoOrientation = maxCols > 6 ? 'landscape' : 'portrait';
        const orientation = userOrientation && userOrientation !== 'auto'
          ? (userOrientation === 'landscape' ? 'l' : 'p')
          : (autoOrientation === 'landscape' ? 'l' : 'p');

        const isA3 = maxCols > 12;
        const pageFormat = isA3 ? 'a3' : 'a4';

        if (!doc) {
          doc = new jsPDF({
            orientation,
            unit: 'pt',
            format: pageFormat,
          });
        } else {
          doc.addPage(pageFormat, orientation);
        }

        renderedSheetsCount++;

        // Detect if row 0 is a single-cell title banner
        let titleBanner = '';
        let headerRow: string[] = [];
        let bodyRows: string[][] = [];

        const row0NonEmptyCount = normalizedRows[0].filter(Boolean).length;
        if (row0NonEmptyCount === 1 && normalizedRows.length > 1 && maxCols > 2) {
          titleBanner = normalizedRows[0].find(Boolean) || '';
          headerRow = [...normalizedRows[1]];
          bodyRows = normalizedRows.slice(2);
        } else {
          headerRow = [...normalizedRows[0]];
          bodyRows = normalizedRows.slice(1);
        }

        // Fill empty header labels to avoid autotable clipping
        for (let c = 0; c < headerRow.length; c++) {
          if (!headerRow[c]) {
            headerRow[c] = `Col ${c + 1}`;
          }
        }

        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 35;

        // Print Sheet header info
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(28, 25, 23);
        const headerTitle = titleBanner
          ? `${sheetName} • ${titleBanner}`
          : (sheetsToProcess.length > 1 ? `Sheet: ${sheetName}` : input.name.replace(/\.[^/.]+$/, ''));
        doc.text(headerTitle, margin, 32);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(120, 113, 108);
        doc.text(
          `Converted via FileFlow • ${maxCols} columns • ${normalizedRows.length} rows`,
          margin,
          45
        );

        // Calculate dynamic font size to prevent overlapping
        const dynamicFontSize = Math.max(5.5, Math.min(8.5, 125 / maxCols));
        const cellPadding = maxCols > 11 ? 2.5 : 4;

        autoTable(doc, {
          head: [headerRow],
          body: bodyRows,
          startY: 55,
          margin: { top: 55, right: margin, bottom: 40, left: margin },
          theme: 'grid',
          styles: {
            fontSize: dynamicFontSize,
            cellPadding,
            overflow: 'linebreak',
            lineColor: [229, 231, 235],
            lineWidth: 0.5,
            textColor: [30, 41, 59],
          },
          headStyles: {
            fillColor: [79, 70, 229],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: Math.max(6, Math.min(9, 130 / maxCols)),
          },
          alternateRowStyles: {
            fillColor: [249, 250, 251],
          },
          didDrawPage: () => {
            // Footer with page number
            const str = `Page ${doc.internal.getNumberOfPages()}`;
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(
              str,
              pageWidth - margin - 20,
              doc.internal.pageSize.getHeight() - 15
            );
          },
        });
      }

      if (!doc || renderedSheetsCount === 0) {
        throw new Error('Spreadsheet has no readable data or tabular rows to render.');
      }

      onProgress?.({ percent: 95, stage: 'Finalizing PDF document...' });
      const pdfBlob = doc.output('blob');

      onProgress?.({ percent: 100, stage: 'Complete' });
      return {
        blob: pdfBlob,
        filename: generateOutputFilename(input.name, 'pdf'),
        mimeType: 'application/pdf',
        size: pdfBlob.size,
      };
    }

    throw new Error(`Unsupported spreadsheet conversion: ${input.name} to ${outputFormat}`);
  }
}
