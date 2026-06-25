import { ConversionOptions } from './types';

export const MAX_FILE_SIZE_MB = 100;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export const CONVERSION_FORMATS: ConversionOptions = {
  image: {
    label: 'Image',
    options: [
      { value: 'png', label: 'PNG', mime: 'image/png' },
      { value: 'jpeg', label: 'JPEG', mime: 'image/jpeg' },
      { value: 'webp', label: 'WEBP', mime: 'image/webp' },
      { value: 'gif', label: 'GIF', mime: 'image/gif' },
      { value: 'svg', label: 'SVG', mime: 'image/svg+xml' },
    ],
  },
  document: {
    label: 'Document',
    options: [
      { value: 'pdf', label: 'PDF', mime: 'application/pdf' },
      { value: 'txt', label: 'TXT', mime: 'text/plain' },
      { value: 'csv', label: 'CSV', mime: 'text/csv' },
      { value: 'json', label: 'JSON', mime: 'application/json' },
      { value: 'md', label: 'Markdown', mime: 'text/markdown' },
      { value: 'html', label: 'HTML', mime: 'text/html' },
      { value: 'xlsx', label: 'Excel', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    ],
  },
  audio: {
    label: 'Audio',
    options: [
      { value: 'mp3', label: 'MP3', mime: 'audio/mpeg' },
      { value: 'wav', label: 'WAV', mime: 'audio/wav' },
      { value: 'ogg', label: 'OGG', mime: 'audio/ogg' },
    ],
  },
  video: {
    label: 'Video',
    options: [
      { value: 'mp4', label: 'MP4', mime: 'video/mp4' },
      { value: 'webm', label: 'WebM', mime: 'video/webm' },
    ],
  },
  developer: {
    label: 'Developer',
    options: [
      { value: 'js-min', label: 'Minified JS', mime: 'text/javascript' },
      { value: 'js-fmt', label: 'Formatted JS', mime: 'text/javascript' },
      { value: 'css-min', label: 'Minified CSS', mime: 'text/css' },
      { value: 'css-fmt', label: 'Formatted CSS', mime: 'text/css' },
      { value: 'html-min', label: 'Minified HTML', mime: 'text/html' },
      { value: 'html-fmt', label: 'Formatted HTML', mime: 'text/html' },
      { value: 'json-fmt', label: 'Formatted JSON', mime: 'application/json' },
    ],
  },
  archive: {
    label: 'Archive',
    options: [
      { value: 'zip', label: 'ZIP', mime: 'application/zip' },
    ],
  },
};
