import type { FileFormat } from '../../types/file';
import type { ConversionOptions, ConversionProgress, ConversionResult } from '../../types/conversion';
import type { Converter } from '../converter';
import { generateOutputFilename } from '../converter';
import JSZip from 'jszip';

/**
 * Browser-side PDF converter using PDF.js and docx.
 * Supports PDF -> JPG, PNG, TXT, DOCX entirely client-side.
 */
export class PdfConverter implements Converter {
  private pdfjsLib: any = null;

  canConvert(inputFormat: FileFormat, outputFormat: FileFormat): boolean {
    if (inputFormat !== 'pdf') return false;
    return ['jpg', 'png', 'txt', 'docx'].includes(outputFormat);
  }

  private async getPdfJs() {
    if (!this.pdfjsLib) {
      const pdfjs = await import('pdfjs-dist');
      if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
      }
      this.pdfjsLib = pdfjs;
    }
    return this.pdfjsLib;
  }

  async convert(
    input: File,
    outputFormat: FileFormat,
    options: ConversionOptions,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    onProgress?.({ percent: 10, stage: 'Initializing PDF engine...' });
    const pdfjs = await this.getPdfJs();

    onProgress?.({ percent: 20, stage: 'Reading PDF document...' });
    const arrayBuffer = await input.arrayBuffer();
    
    let pdfDoc: any;
    try {
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      pdfDoc = await loadingTask.promise;
    } catch (err: any) {
      if (err?.name === 'PasswordException') {
        throw new Error('This PDF is password-protected. Password-protected files cannot be processed.');
      }
      throw new Error(`Failed to read PDF document: ${err?.message || 'Invalid or corrupted PDF'}`);
    }

    const totalPages = pdfDoc.numPages;
    if (totalPages === 0) {
      throw new Error('This PDF document has no pages.');
    }

    if (outputFormat === 'txt') {
      return this.convertToTxt(pdfDoc, totalPages, input.name, onProgress);
    }

    if (outputFormat === 'docx') {
      return this.convertToDocx(pdfDoc, totalPages, input.name, onProgress);
    }

    if (outputFormat === 'jpg' || outputFormat === 'png') {
      return this.convertToImages(pdfDoc, totalPages, input.name, outputFormat, options, onProgress);
    }

    throw new Error(`Unsupported conversion: PDF to ${outputFormat}`);
  }

  private async convertToTxt(
    pdfDoc: any,
    totalPages: number,
    inputName: string,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    const textPieces: string[] = [];

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        percent: Math.round(20 + ((pageNum / totalPages) * 70)),
        stage: `Extracting text: page ${pageNum} of ${totalPages}...`,
      });

      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');

      if (totalPages > 1) {
        textPieces.push(`--- Page ${pageNum} ---\n${pageText}\n`);
      } else {
        textPieces.push(pageText);
      }
    }

    onProgress?.({ percent: 95, stage: 'Finalizing text document...' });
    const fullText = textPieces.join('\n');
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });

    onProgress?.({ percent: 100, stage: 'Complete' });
    return {
      blob,
      filename: generateOutputFilename(inputName, 'txt'),
      mimeType: 'text/plain',
      size: blob.size,
    };
  }

  private async convertToDocx(
    pdfDoc: any,
    totalPages: number,
    inputName: string,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    const { Document, Paragraph, TextRun, Packer, HeadingLevel } = await import('docx');

    const sections: any[] = [];
    const children: any[] = [
      new Paragraph({
        text: `Extracted Text from ${inputName}`,
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 300 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: 'Note: Extracted client-side via FileFlow. Preserves text content and reading order without visual layout styling.',
            italics: true,
            size: 18,
            color: '666666',
          }),
        ],
        spacing: { after: 400 },
      }),
    ];

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        percent: Math.round(20 + ((pageNum / totalPages) * 60)),
        stage: `Extracting page ${pageNum} of ${totalPages}...`,
      });

      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      if (totalPages > 1) {
        children.push(
          new Paragraph({
            text: `Page ${pageNum}`,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
          })
        );
      }

      // Group text items into paragraphs
      let currentParaText = '';
      for (const item of textContent.items) {
        const str = (item as any).str || '';
        currentParaText += (currentParaText ? ' ' : '') + str;
        if (str.endsWith('.') || str.endsWith('!') || str.endsWith('?') || currentParaText.length > 250) {
          children.push(
            new Paragraph({
              children: [new TextRun(currentParaText)],
              spacing: { after: 120 },
            })
          );
          currentParaText = '';
        }
      }

      if (currentParaText) {
        children.push(
          new Paragraph({
            children: [new TextRun(currentParaText)],
            spacing: { after: 120 },
          })
        );
      }
    }

    onProgress?.({ percent: 85, stage: 'Packing Word document (.docx)...' });

    sections.push({
      properties: {},
      children,
    });

    const doc = new Document({ sections });
    const blob = await Packer.toBlob(doc);

    onProgress?.({ percent: 100, stage: 'Complete' });

    return {
      blob,
      filename: generateOutputFilename(inputName, 'docx'),
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: blob.size,
    };
  }

  private async convertToImages(
    pdfDoc: any,
    totalPages: number,
    inputName: string,
    format: 'jpg' | 'png',
    options: ConversionOptions,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    const scale = (options.dpi ? options.dpi / 72 : 2.0); // Default ~144 DPI for crisp rendering
    const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
    const quality = options.quality ?? 0.92;

    // Single page PDF
    if (totalPages === 1) {
      onProgress?.({ percent: 50, stage: 'Rendering page 1 to canvas...' });
      const page = await pdfDoc.getPage(1);
      const viewport = page.getViewport({ scale });

      const canvas = new OffscreenCanvas(Math.round(viewport.width), Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not create offscreen canvas context.');

      if (format === 'jpg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({ canvasContext: ctx, viewport }).promise;

      onProgress?.({ percent: 90, stage: 'Encoding image...' });
      const blob = await canvas.convertToBlob({
        type: mimeType,
        quality: format === 'jpg' ? quality : undefined,
      });

      onProgress?.({ percent: 100, stage: 'Complete' });
      return {
        blob,
        filename: generateOutputFilename(inputName, format),
        mimeType,
        size: blob.size,
      };
    }

    // Multi-page PDF -> render each page and bundle into a ZIP
    const zip = new JSZip();
    const baseName = inputName.replace(/\.[^/.]+$/, '');

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        percent: Math.round(20 + ((pageNum / totalPages) * 70)),
        stage: `Rendering page ${pageNum} of ${totalPages}...`,
      });

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = new OffscreenCanvas(Math.round(viewport.width), Math.round(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not create offscreen canvas context.');

      if (format === 'jpg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      await page.render({ canvasContext: ctx, viewport }).promise;
      const pageBlob = await canvas.convertToBlob({
        type: mimeType,
        quality: format === 'jpg' ? quality : undefined,
      });

      const pageNumPadded = String(pageNum).padStart(String(totalPages).length, '0');
      zip.file(`${baseName}-page-${pageNumPadded}.${format}`, pageBlob);
    }

    onProgress?.({ percent: 92, stage: 'Packaging images into ZIP archive...' });
    const zipBlob = await zip.generateAsync({ type: 'blob' }, (metadata) => {
      onProgress?.({
        percent: Math.round(92 + (metadata.percent * 0.08)),
        stage: `Compressing ZIP: ${Math.round(metadata.percent)}%`,
      });
    });

    onProgress?.({ percent: 100, stage: 'Complete' });

    return {
      blob: zipBlob,
      filename: `${baseName}-images.zip`,
      mimeType: 'application/zip',
      size: zipBlob.size,
    };
  }
}
