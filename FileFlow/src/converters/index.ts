import type { Converter } from './converter';
import type { FileFormat } from '../types/file';
import { ImageConverter } from './image/image-converter';
import { PdfConverter } from './pdf/pdf-converter';
import { SpreadsheetConverter } from './spreadsheet/spreadsheet-converter';
import { TextConverter } from './text/text-converter';

const converters: Converter[] = [
  new ImageConverter(),
  new PdfConverter(),
  new SpreadsheetConverter(),
  new TextConverter(),
];

/**
 * Find the matching converter engine for a given source and target format.
 */
export function getConverter(inputFormat: FileFormat, outputFormat: FileFormat): Converter | null {
  for (const converter of converters) {
    if (converter.canConvert(inputFormat, outputFormat)) {
      return converter;
    }
  }
  return null;
}
