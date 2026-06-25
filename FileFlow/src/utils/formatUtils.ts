/**
 * Detects the file format from a File object using its extension.
 * Normalizes aliases (e.g. .htm → html, .heif → heic).
 */
const EXTENSION_ALIASES: Record<string, string> = {
  'htm': 'html',
  'heif': 'heic',
  'markdown': 'md',
  'mjs': 'js',
  'cjs': 'js',
  'xls': 'xlsx',
  'jpeg': 'jpeg',
  'jpg': 'jpeg',
};

export const getFileFormat = (file: File): string => {
  const raw = file.name.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_ALIASES[raw] || raw;
};

/**
 * Returns a display-friendly format label.
 */
export const getFormatLabel = (format: string): string => {
  return format.toUpperCase();
};
