import type { FileFormat } from '../types/file';
import type { ConversionOptions, ConversionProgress, ConversionResult } from '../types/conversion';

/**
 * Abstract converter interface.
 * Each conversion family (image, pdf, spreadsheet, text, zip) implements this.
 */
export interface Converter {
  canConvert(inputFormat: FileFormat, outputFormat: FileFormat): boolean;

  convert(
    input: File,
    outputFormat: FileFormat,
    options: ConversionOptions,
    onProgress?: (progress: ConversionProgress) => void
  ): Promise<ConversionResult>;
}

/**
 * Generate an output filename from the input filename and target format.
 */
export function generateOutputFilename(inputName: string, targetFormat: FileFormat): string {
  const lastDot = inputName.lastIndexOf('.');
  const baseName = lastDot > 0 ? inputName.slice(0, lastDot) : inputName;
  return `${baseName}.${targetFormat}`;
}
