import type { FileFormat } from '../../types/file';
import type { ConversionOptions, ConversionProgress, ConversionResult } from '../../types/conversion';
import type { Converter } from '../converter';
import { generateOutputFilename } from '../converter';

const IMAGE_FORMATS: FileFormat[] = ['jpg', 'png', 'webp'];

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  pdf: 'application/pdf',
};

/**
 * Browser-native image converter using Canvas API.
 * Supports JPG, PNG, WebP inter-conversion and Image → PDF.
 */
export class ImageConverter implements Converter {
  canConvert(inputFormat: FileFormat, outputFormat: FileFormat): boolean {
    if (!IMAGE_FORMATS.includes(inputFormat)) return false;
    return IMAGE_FORMATS.includes(outputFormat) || outputFormat === 'pdf';
  }

  async convert(
    input: File,
    outputFormat: FileFormat,
    options: ConversionOptions,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    onProgress?.({ percent: 0, stage: 'Reading image' });

    // Load image
    const imageBitmap = await this.loadImage(input);

    onProgress?.({ percent: 30, stage: 'Processing' });

    // Calculate output dimensions
    const { width, height } = this.calculateDimensions(
      imageBitmap.width,
      imageBitmap.height,
      options
    );

    if (outputFormat === 'pdf') {
      return this.convertToPdf(imageBitmap, width, height, input.name, onProgress);
    }

    // Draw to canvas
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create canvas rendering context.');

    ctx.drawImage(imageBitmap, 0, 0, width, height);
    imageBitmap.close();

    onProgress?.({ percent: 70, stage: 'Encoding output' });

    // Export
    const quality = options.quality ?? 0.92;
    const mimeType = MIME_MAP[outputFormat] ?? 'image/png';
    const blob = await canvas.convertToBlob({
      type: mimeType,
      quality: outputFormat === 'png' ? undefined : quality,
    });

    onProgress?.({ percent: 100, stage: 'Complete' });

    return {
      blob,
      filename: generateOutputFilename(input.name, outputFormat),
      mimeType,
      size: blob.size,
    };
  }

  private async loadImage(file: File): Promise<ImageBitmap> {
    try {
      return await createImageBitmap(file);
    } catch {
      throw new Error(
        'This image could not be read. The file may be corrupted or in an unsupported format.'
      );
    }
  }

  private calculateDimensions(
    originalWidth: number,
    originalHeight: number,
    options: ConversionOptions
  ): { width: number; height: number } {
    const targetWidth = options.width;
    const targetHeight = options.height;
    const maintainAspect = options.maintainAspectRatio ?? true;

    if (!targetWidth && !targetHeight) {
      return { width: originalWidth, height: originalHeight };
    }

    if (maintainAspect) {
      const aspect = originalWidth / originalHeight;

      if (targetWidth && targetHeight) {
        // Fit within the box while maintaining aspect ratio
        const scaleW = targetWidth / originalWidth;
        const scaleH = targetHeight / originalHeight;
        const scale = Math.min(scaleW, scaleH);
        return {
          width: Math.round(originalWidth * scale),
          height: Math.round(originalHeight * scale),
        };
      }

      if (targetWidth) {
        return {
          width: targetWidth,
          height: Math.round(targetWidth / aspect),
        };
      }

      if (targetHeight) {
        return {
          width: Math.round(targetHeight * aspect),
          height: targetHeight,
        };
      }
    }

    return {
      width: targetWidth ?? originalWidth,
      height: targetHeight ?? originalHeight,
    };
  }

  private async convertToPdf(
    imageBitmap: ImageBitmap,
    width: number,
    height: number,
    inputName: string,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult> {
    onProgress?.({ percent: 50, stage: 'Loading PDF engine' });

    // Lazy-load jsPDF
    const { jsPDF } = await import('jspdf');

    // Render image to canvas to get data URL
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create canvas context.');
    ctx.drawImage(imageBitmap, 0, 0, width, height);
    imageBitmap.close();

    const imageBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
    const arrayBuffer = await imageBlob.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    onProgress?.({ percent: 70, stage: 'Building PDF' });

    // Create PDF with image dimensions (in mm, 96 DPI → mm conversion)
    const pxToMm = 25.4 / 96;
    const pdfWidth = width * pxToMm;
    const pdfHeight = height * pxToMm;

    const orientation = pdfWidth > pdfHeight ? 'landscape' : 'portrait';
    const doc = new jsPDF({
      orientation,
      unit: 'mm',
      format: [pdfWidth, pdfHeight],
    });

    doc.addImage(uint8Array, 'JPEG', 0, 0, pdfWidth, pdfHeight);

    onProgress?.({ percent: 90, stage: 'Finalizing' });

    const pdfBlob = doc.output('blob');

    onProgress?.({ percent: 100, stage: 'Complete' });

    return {
      blob: pdfBlob,
      filename: generateOutputFilename(inputName, 'pdf'),
      mimeType: 'application/pdf',
      size: pdfBlob.size,
    };
  }
}
