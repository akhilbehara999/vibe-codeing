export type FileFormat =
  | 'pdf'
  | 'docx'
  | 'jpg'
  | 'png'
  | 'webp'
  | 'xlsx'
  | 'csv'
  | 'zip'
  | 'txt'
  | 'md'
  | 'html';

export interface DetectedFile {
  file: File;
  name: string;
  extension: string;
  format: FileFormat | null;
  mimeType: string;
  size: number;
  isValid: boolean;
  validationError?: string;
}

export const FORMAT_LABELS: Record<FileFormat, string> = {
  pdf: 'PDF Document',
  docx: 'Word Document',
  jpg: 'JPEG Image',
  png: 'PNG Image',
  webp: 'WebP Image',
  xlsx: 'Excel Spreadsheet',
  csv: 'CSV Spreadsheet',
  zip: 'ZIP Archive',
  txt: 'Plain Text',
  md: 'Markdown',
  html: 'HTML Document',
};

export const FORMAT_EXTENSIONS: Record<FileFormat, string[]> = {
  pdf: ['.pdf'],
  docx: ['.docx'],
  jpg: ['.jpg', '.jpeg'],
  png: ['.png'],
  webp: ['.webp'],
  xlsx: ['.xlsx', '.xls', '.xlsm', '.xlsb'],
  csv: ['.csv'],
  zip: ['.zip'],
  txt: ['.txt'],
  md: ['.md', '.markdown'],
  html: ['.html', '.htm'],
};
