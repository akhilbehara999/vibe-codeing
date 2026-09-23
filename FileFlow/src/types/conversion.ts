import type { FileFormat } from './file';

export interface ConversionCapability {
  source: FileFormat;
  targets: FileFormat[];
  engine: string;
  supportsBatch: boolean;
  supportsPreview: boolean;
}

export interface ConversionOptions {
  // Image options
  quality?: number;         // 0-1 for lossy formats
  width?: number;
  height?: number;
  maintainAspectRatio?: boolean;

  // PDF options
  pages?: 'all' | number[];
  dpi?: number;

  // Spreadsheet options
  worksheet?: string | number | 'all';
  orientation?: 'auto' | 'portrait' | 'landscape';
  delimiter?: string;
  encoding?: string;
}

export interface ConversionProgress {
  percent: number;          // 0-100, -1 for indeterminate
  stage: string;
}

export interface ConversionResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  size: number;
}

export type ConversionState =
  | 'idle'
  | 'file_detected'
  | 'conversion_selected'
  | 'options'
  | 'processing'
  | 'completed'
  | 'failed';

export interface ConversionError {
  message: string;
  details?: string;
  suggestions?: string[];
}
