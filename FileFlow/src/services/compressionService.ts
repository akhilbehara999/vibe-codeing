import { compressImage } from '../utils/converters';

interface CompressionResult {
  blob: Blob;
  fileName: string;
}

/**
 * Client-side file compression. Only image compression is genuinely supported.
 */
export const compressFile = async (
  file: File,
  options: { quality: number },
  onProgress: (progress: number) => void
): Promise<CompressionResult> => {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image compression is supported in the browser.');
  }

  const quality = (options.quality || 80) / 100;
  const blob = await compressImage(file, quality);
  onProgress(1);

  const baseFileName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

  // Determine the correct extension based on the output
  let extension: string;
  if (file.type === 'image/png' || file.type === 'image/webp') {
    extension = 'webp';
  } else {
    extension = 'jpeg';
  }

  return { blob, fileName: `${baseFileName}-compressed.${extension}` };
};
