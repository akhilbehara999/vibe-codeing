/**
 * Maps each input format to its supported output formats.
 * Every entry maps to a real converter function (client-side or FFmpeg WASM).
 */
export const CONVERSION_MAP: Record<string, string[]> = {
  // === Image formats ===
  'png':  ['jpeg', 'webp', 'pdf', 'txt', 'zip'],
  'jpeg': ['png', 'webp', 'pdf', 'txt', 'zip'],
  'webp': ['png', 'jpeg', 'pdf', 'txt', 'zip'],
  'svg':  ['png', 'jpeg', 'webp', 'zip'],
  'heic': ['jpeg', 'png', 'webp', 'zip'],
  'heif': ['jpeg', 'png', 'webp', 'zip'],

  // === Document formats ===
  'pdf':  ['png', 'jpeg', 'txt', 'zip'],
  'txt':  ['pdf', 'zip'],
  'csv':  ['json', 'xlsx', 'zip'],
  'json': ['csv', 'json-fmt', 'zip'],
  'md':   ['html', 'pdf', 'txt', 'zip'],
  'html': ['md', 'txt', 'html-min', 'html-fmt', 'zip'],
  'xlsx': ['csv', 'json', 'zip'],

  // === Audio formats (via FFmpeg WASM) ===
  'mp3': ['wav', 'ogg', 'zip'],
  'wav': ['mp3', 'ogg', 'zip'],
  'ogg': ['mp3', 'wav', 'zip'],

  // === Video formats (via FFmpeg WASM) ===
  'mp4':  ['webm', 'mp3', 'wav', 'ogg', 'gif', 'zip'],
  'webm': ['mp4', 'mp3', 'wav', 'ogg', 'gif', 'zip'],

  // === Developer formats ===
  'js':  ['js-min', 'js-fmt', 'zip'],
  'css': ['css-min', 'css-fmt', 'zip'],

  // === Multi-file ===
  'multiple-types': ['zip'],
};
