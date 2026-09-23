import type { FileFormat } from '../types/file';
import type { ConversionCapability } from '../types/conversion';

/**
 * Central conversion capability registry.
 * UI components consume this to determine which conversions to display.
 * New formats are added here — never hardcoded into UI components.
 */
export const CONVERSION_REGISTRY: ConversionCapability[] = [
  // PDF
  {
    source: 'pdf',
    targets: ['docx', 'jpg', 'png', 'txt'],
    engine: 'pdf-converter',
    supportsBatch: false,
    supportsPreview: true,
  },

  // Images
  {
    source: 'jpg',
    targets: ['png', 'webp', 'pdf'],
    engine: 'image-converter',
    supportsBatch: true,
    supportsPreview: true,
  },
  {
    source: 'png',
    targets: ['jpg', 'webp', 'pdf'],
    engine: 'image-converter',
    supportsBatch: true,
    supportsPreview: true,
  },
  {
    source: 'webp',
    targets: ['jpg', 'png', 'pdf'],
    engine: 'image-converter',
    supportsBatch: true,
    supportsPreview: true,
  },

  // Spreadsheets
  {
    source: 'xlsx',
    targets: ['csv', 'pdf'],
    engine: 'spreadsheet-converter',
    supportsBatch: false,
    supportsPreview: true,
  },
  {
    source: 'csv',
    targets: ['xlsx', 'pdf'],
    engine: 'spreadsheet-converter',
    supportsBatch: false,
    supportsPreview: true,
  },

  // Text & Markup
  {
    source: 'txt',
    targets: ['pdf', 'docx'],
    engine: 'text-converter',
    supportsBatch: false,
    supportsPreview: true,
  },
  {
    source: 'md',
    targets: ['pdf', 'docx'],
    engine: 'text-converter',
    supportsBatch: false,
    supportsPreview: true,
  },
  {
    source: 'html',
    targets: ['pdf', 'docx'],
    engine: 'text-converter',
    supportsBatch: false,
    supportsPreview: true,
  },

  // ZIP
  {
    source: 'zip',
    targets: [],
    engine: 'zip-extractor',
    supportsBatch: false,
    supportsPreview: true,
  },
];

/**
 * Get supported target formats for a given source format.
 */
export function getTargetFormats(source: FileFormat): FileFormat[] {
  const capability = CONVERSION_REGISTRY.find((c) => c.source === source);
  return capability?.targets ?? [];
}

export const getAvailableConversions = getTargetFormats;

/**
 * Get the full capability entry for a source format.
 */
export function getCapability(source: FileFormat): ConversionCapability | undefined {
  return CONVERSION_REGISTRY.find((c) => c.source === source);
}

/**
 * Check if a specific conversion is supported.
 */
export function isConversionSupported(source: FileFormat, target: FileFormat): boolean {
  const targets = getTargetFormats(source);
  return targets.includes(target);
}

/**
 * Get all supported source formats.
 */
export function getSupportedSourceFormats(): FileFormat[] {
  return CONVERSION_REGISTRY.map((c) => c.source);
}
