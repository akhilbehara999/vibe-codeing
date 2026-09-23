import type { FileFormat } from '../types/file';
import type { DetectedFile } from '../types/file';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB
const WARN_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

/**
 * Magic byte signatures for file type validation.
 * Used to verify file identity beyond extension and MIME type.
 */
const MAGIC_SIGNATURES: { format: FileFormat; bytes: number[]; offset: number }[] = [
  { format: 'pdf', bytes: [0x25, 0x50, 0x44, 0x46], offset: 0 },             // %PDF
  { format: 'png', bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a], offset: 0 }, // .PNG..
  { format: 'jpg', bytes: [0xff, 0xd8, 0xff], offset: 0 },                    // JPEG SOI
  { format: 'webp', bytes: [0x52, 0x49, 0x46, 0x46], offset: 0 },             // RIFF (WebP)
  { format: 'zip', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },             // PK..
  { format: 'xlsx', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },            // XLSX is ZIP-based
  { format: 'docx', bytes: [0x50, 0x4b, 0x03, 0x04], offset: 0 },            // DOCX is ZIP-based
  { format: 'xlsx', bytes: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], offset: 0 }, // OLE2 (.xls / .doc)
];

/**
 * MIME type to format mapping.
 */
const MIME_TO_FORMAT: Record<string, FileFormat> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-excel': 'xlsx',
  'application/msexcel': 'xlsx',
  'application/x-msexcel': 'xlsx',
  'application/x-ms-excel': 'xlsx',
  'application/x-excel': 'xlsx',
  'application/vnd.ms-excel.sheet.macroenabled.12': 'xlsx',
  'text/csv': 'csv',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'text/plain': 'txt',
  'text/markdown': 'md',
  'text/x-markdown': 'md',
  'text/html': 'html',
};

/**
 * Extension to format mapping.
 */
const EXTENSION_TO_FORMAT: Record<string, FileFormat> = {
  '.pdf': 'pdf',
  '.jpg': 'jpg',
  '.jpeg': 'jpg',
  '.png': 'png',
  '.webp': 'webp',
  '.xlsx': 'xlsx',
  '.xls': 'xlsx',
  '.xlsm': 'xlsx',
  '.xlsb': 'xlsx',
  '.csv': 'csv',
  '.zip': 'zip',
  '.docx': 'docx',
  '.txt': 'txt',
  '.md': 'md',
  '.markdown': 'md',
  '.html': 'html',
  '.htm': 'html',
};

/**
 * Extract file extension from filename (lowercase, with dot).
 */
function getExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.slice(lastDot).toLowerCase();
}

/**
 * Detect format from MIME type.
 */
function detectFromMime(mimeType: string): FileFormat | null {
  return MIME_TO_FORMAT[mimeType.toLowerCase()] ?? null;
}

/**
 * Detect format from file extension.
 */
function detectFromExtension(filename: string): FileFormat | null {
  const ext = getExtension(filename);
  return EXTENSION_TO_FORMAT[ext] ?? null;
}

/**
 * Read the first N bytes of a file for magic byte detection.
 */
async function readFileHeader(file: File, bytes: number = 16): Promise<Uint8Array> {
  const slice = file.slice(0, bytes);
  const buffer = await slice.arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Detect format from magic bytes (file signature).
 */
async function detectFromSignature(file: File): Promise<FileFormat | null> {
  const header = await readFileHeader(file);

  for (const sig of MAGIC_SIGNATURES) {
    const match = sig.bytes.every(
      (byte, i) => header[sig.offset + i] === byte
    );
    if (match) {
      // For OLE2 legacy Office formats (.xls, .doc)
      if (sig.bytes[0] === 0xd0) {
        const ext = getExtension(file.name);
        if (ext === '.doc') return 'docx';
        return 'xlsx';
      }
      // For ZIP-based formats (xlsx, docx, zip)
      if (sig.format === 'zip' || sig.format === 'xlsx' || sig.format === 'docx') {
        const ext = getExtension(file.name);
        if (ext === '.xlsx' || ext === '.xlsm' || ext === '.xlsb') return 'xlsx';
        if (ext === '.docx') return 'docx';
        return 'zip';
      }
      return sig.format;
    }
  }
  return null;
}

/**
 * Detect file format using multiple strategies:
 * 1. Magic bytes (most reliable)
 * 2. MIME type
 * 3. File extension (least reliable)
 */
export async function detectFile(file: File): Promise<DetectedFile> {
  const extension = getExtension(file.name);

  // Size validation
  if (file.size > MAX_FILE_SIZE) {
    return {
      file,
      name: file.name,
      extension,
      format: null,
      mimeType: file.type,
      size: file.size,
      isValid: false,
      validationError: `File is too large (${formatBytes(file.size)}). Maximum allowed size is 100 MB.`,
    };
  }

  // Try magic bytes first (most reliable)
  let format = await detectFromSignature(file);

  // Fall back to MIME type
  if (!format && file.type) {
    format = detectFromMime(file.type);
  }

  // Fall back to extension
  if (!format) {
    format = detectFromExtension(file.name);
  }

  // For text-based formats (csv, txt, md, html), magic bytes won't help.
  // Trust MIME + extension, but verify the extension matches expected MIME.
  if (!format && extension) {
    // If we still can't detect, check if the extension suggests a text format
    const extFormat = detectFromExtension(file.name);
    if (extFormat && ['csv', 'txt', 'md', 'html'].includes(extFormat)) {
      format = extFormat;
    }
  }

  // Cross-validate: if magic bytes say something different from extension, warn
  if (format) {
    const extFormat = detectFromExtension(file.name);
    const sigFormat = await detectFromSignature(file);

    // If binary signature exists and disagrees with extension (excluding ZIP-based formats)
    if (
      sigFormat &&
      extFormat &&
      sigFormat !== extFormat &&
      !['zip', 'xlsx', 'docx'].includes(sigFormat) &&
      !['zip', 'xlsx', 'docx'].includes(extFormat)
    ) {
      return {
        file,
        name: file.name,
        extension,
        format: null,
        mimeType: file.type,
        size: file.size,
        isValid: false,
        validationError: `File content does not match its extension. The file appears to be a ${sigFormat.toUpperCase()} file, not a ${extFormat.toUpperCase()} file.`,
      };
    }
  }

  if (!format) {
    return {
      file,
      name: file.name,
      extension,
      format: null,
      mimeType: file.type,
      size: file.size,
      isValid: false,
      validationError: `Unsupported file format. Supported formats: PDF, JPG, PNG, WebP, XLSX, CSV, ZIP, TXT, Markdown, HTML.`,
    };
  }

  const result: DetectedFile = {
    file,
    name: file.name,
    extension,
    format,
    mimeType: file.type,
    size: file.size,
    isValid: true,
  };

  // Size warning (not an error, but worth noting)
  if (file.size > WARN_FILE_SIZE) {
    result.validationError = `Large file (${formatBytes(file.size)}). Processing may take longer and use significant memory.`;
  }

  return result;
}

/**
 * Format bytes into a human-readable string.
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${sizes[i]}`;
}
