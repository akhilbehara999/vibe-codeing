/**
 * Media Converters  
 * Audio/Video via FFmpeg WASM (loaded lazily, ~31MB first time).
 * HEIC via heic2any (loaded lazily).
 */

import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

// --- FFmpeg Singleton ---
let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoaded = false;

const getFFmpeg = async (onProgress?: (p: number) => void): Promise<FFmpeg> => {
  if (ffmpegInstance && ffmpegLoaded) {
    // Re-attach progress handler for this conversion
    if (onProgress) {
      ffmpegInstance.on('progress', ({ progress }) => onProgress(Math.max(0, Math.min(progress, 1))));
    }
    return ffmpegInstance;
  }

  const ffmpeg = new FFmpeg();

  if (onProgress) {
    ffmpeg.on('progress', ({ progress }) => onProgress(Math.max(0, Math.min(progress, 1))));
  }

  const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
  });

  ffmpegInstance = ffmpeg;
  ffmpegLoaded = true;
  return ffmpeg;
};

// Helper to get MIME type from extension
const getMimeType = (filename: string): string => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    'mp3': 'audio/mpeg',
    'wav': 'audio/wav',
    'ogg': 'audio/ogg',
    'mp4': 'video/mp4',
    'webm': 'video/webm',
    'gif': 'image/gif',
  };
  return map[ext || ''] || 'application/octet-stream';
};

/**
 * Generic FFmpeg conversion pipeline:
 * 1. Write input file into FFmpeg virtual filesystem
 * 2. Execute FFmpeg command
 * 3. Read the output file
 * 4. Clean up
 */
const ffmpegConvert = async (
  file: File,
  outputName: string,
  args: string[],
  onProgress: (p: number) => void
): Promise<Blob> => {
  const ffmpeg = await getFFmpeg(onProgress);
  const inputName = `input_${Date.now()}`;
  
  await ffmpeg.writeFile(inputName, await fetchFile(file));
  await ffmpeg.exec(['-i', inputName, ...args, outputName]);
  const data = await ffmpeg.readFile(outputName);
  
  // Cleanup virtual FS
  await ffmpeg.deleteFile(inputName);
  await ffmpeg.deleteFile(outputName);
  
  return new Blob([data as any], { type: getMimeType(outputName) });
};


// --- Video → Audio (extract MP3 or WAV) ---
export const extractAudioFromVideo = (
  file: File, 
  toFormat: 'mp3' | 'wav' | 'ogg', 
  onProgress: (p: number) => void
): Promise<Blob> => {
  const args: string[] = ['-vn']; // discard video
  if (toFormat === 'mp3') {
    args.push('-c:a', 'libmp3lame', '-ab', '192k');
  } else if (toFormat === 'ogg') {
    args.push('-c:a', 'libvorbis', '-ab', '192k');
  }
  // WAV uses default PCM encoding (no extra args needed)
  return ffmpegConvert(file, `output.${toFormat}`, args, onProgress);
};


// --- Video → GIF (first 10s, scaled down) ---
export const convertVideoToGif = (
  file: File, 
  onProgress: (p: number) => void
): Promise<Blob> => {
  return ffmpegConvert(
    file,
    'output.gif',
    ['-vf', 'fps=10,scale=480:-1:flags=lanczos', '-t', '10'],
    onProgress
  );
};


// --- Audio format conversion (MP3↔WAV↔OGG) ---
export const convertAudioFormat = (
  file: File, 
  toFormat: 'mp3' | 'wav' | 'ogg', 
  onProgress: (p: number) => void
): Promise<Blob> => {
  const args: string[] = [];
  if (toFormat === 'mp3') {
    args.push('-c:a', 'libmp3lame', '-ab', '192k');
  } else if (toFormat === 'ogg') {
    args.push('-c:a', 'libvorbis', '-ab', '192k');
  }
  return ffmpegConvert(file, `output.${toFormat}`, args, onProgress);
};


// --- Video format conversion (MP4↔WebM) ---
export const convertVideoFormat = (
  file: File, 
  toFormat: 'mp4' | 'webm', 
  onProgress: (p: number) => void
): Promise<Blob> => {
  const args: string[] = [];
  if (toFormat === 'webm') {
    args.push('-c:v', 'libvpx', '-c:a', 'libvorbis', '-crf', '30', '-b:v', '0');
  } else {
    // mp4 output
    args.push('-c:v', 'libx264', '-c:a', 'aac', '-movflags', '+faststart');
  }
  return ffmpegConvert(file, `output.${toFormat}`, args, onProgress);
};


// --- HEIC/HEIF → JPEG/PNG ---
export const convertHeicToImage = async (
  file: File, 
  toFormat: 'jpeg' | 'png' | 'webp'
): Promise<Blob> => {
  const heic2any = (await import('heic2any')).default;
  const result = await (heic2any as any)({
    blob: file,
    toType: `image/${toFormat}`,
    quality: 0.92,
  });
  return Array.isArray(result) ? result[0] : result;
};
