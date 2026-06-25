import {
    convertImage,
    convertImagesToPdf,
    convertPdfToImages,
    convertTxtToPdf,
    convertPdfToTxt,
    convertCsvToJson,
    convertImageToTxt,
} from '../utils/converters';

import {
    convertMarkdownToHtml,
    convertMarkdownToPdf,
    convertHtmlToMarkdown,
    convertJsonToCsv,
    convertExcelToCsv,
    convertExcelToJson,
    convertCsvToExcel,
} from '../utils/documentConverters';

import {
    extractAudioFromVideo,
    convertVideoToGif,
    convertAudioFormat,
    convertVideoFormat,
    convertHeicToImage,
} from '../utils/mediaConverters';

import {
    minifyJavaScript,
    minifyCss,
    minifyHtml,
    formatCode,
} from '../utils/devToolConverters';

interface ConversionResult {
  blob: Blob;
  fileName: string;
}

/**
 * Central router — maps every (from, to) pair to a genuine converter function.
 */
export const convertFile = async (
  file: File,
  fromFormat: string,
  toFormat: string,
  onProgress: (progress: number) => void = () => {}
): Promise<ConversionResult> => {
  const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;

  // =============================================
  //  IMAGE CONVERSIONS
  // =============================================

  const imageOutputFormats: Array<'png' | 'jpeg' | 'webp'> = ['png', 'jpeg', 'webp'];

  // Image → Image (canvas)
  if (['png', 'jpeg', 'webp', 'svg'].includes(fromFormat) && imageOutputFormats.includes(toFormat as any)) {
    const blob = await convertImage(file, toFormat as 'png' | 'jpeg' | 'webp');
    onProgress(1);
    return { blob, fileName: `${baseName}.${toFormat}` };
  }

  // HEIC/HEIF → Image
  if (['heic', 'heif'].includes(fromFormat) && imageOutputFormats.includes(toFormat as any)) {
    const blob = await convertHeicToImage(file, toFormat as 'jpeg' | 'png' | 'webp');
    onProgress(1);
    return { blob, fileName: `${baseName}.${toFormat}` };
  }

  // Image → TXT (OCR)
  if (['png', 'jpeg', 'webp'].includes(fromFormat) && toFormat === 'txt') {
    const blob = await convertImageToTxt(file, onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.txt` };
  }

  // Image → PDF
  if (['png', 'jpeg', 'webp'].includes(fromFormat) && toFormat === 'pdf') {
    const blob = await convertImagesToPdf([file]);
    onProgress(1);
    return { blob, fileName: `${baseName}.pdf` };
  }


  // =============================================
  //  PDF CONVERSIONS
  // =============================================

  if (fromFormat === 'pdf' && ['png', 'jpeg'].includes(toFormat)) {
    const blob = await convertPdfToImages(file, toFormat as 'png' | 'jpeg');
    onProgress(1);
    return { blob, fileName: `${baseName}_pages.zip` };
  }

  if (fromFormat === 'pdf' && toFormat === 'txt') {
    const blob = await convertPdfToTxt(file, onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.txt` };
  }


  // =============================================
  //  TEXT / DATA CONVERSIONS
  // =============================================

  if (fromFormat === 'txt' && toFormat === 'pdf') {
    const blob = await convertTxtToPdf(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.pdf` };
  }

  if (fromFormat === 'csv' && toFormat === 'json') {
    const blob = await convertCsvToJson(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.json` };
  }

  if (fromFormat === 'csv' && toFormat === 'xlsx') {
    const blob = await convertCsvToExcel(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.xlsx` };
  }

  if (fromFormat === 'json' && toFormat === 'csv') {
    const blob = await convertJsonToCsv(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.csv` };
  }

  if (fromFormat === 'xlsx' && toFormat === 'csv') {
    const blob = await convertExcelToCsv(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.csv` };
  }

  if (fromFormat === 'xlsx' && toFormat === 'json') {
    const blob = await convertExcelToJson(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.json` };
  }


  // =============================================
  //  MARKDOWN / HTML CONVERSIONS
  // =============================================

  if (fromFormat === 'md' && toFormat === 'html') {
    const blob = await convertMarkdownToHtml(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.html` };
  }

  if (fromFormat === 'md' && toFormat === 'pdf') {
    const blob = await convertMarkdownToPdf(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.pdf` };
  }

  if (fromFormat === 'md' && toFormat === 'txt') {
    const text = await file.text();
    const blob = new Blob([text], { type: 'text/plain' });
    onProgress(1);
    return { blob, fileName: `${baseName}.txt` };
  }

  if (fromFormat === 'html' && toFormat === 'md') {
    const blob = await convertHtmlToMarkdown(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.md` };
  }

  if (fromFormat === 'html' && toFormat === 'txt') {
    const html = await file.text();
    const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const blob = new Blob([text], { type: 'text/plain' });
    onProgress(1);
    return { blob, fileName: `${baseName}.txt` };
  }


  // =============================================
  //  AUDIO CONVERSIONS (FFmpeg WASM)
  // =============================================

  const audioFormats = ['mp3', 'wav', 'ogg'];

  if (audioFormats.includes(fromFormat) && audioFormats.includes(toFormat)) {
    const blob = await convertAudioFormat(file, toFormat as 'mp3' | 'wav' | 'ogg', onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.${toFormat}` };
  }


  // =============================================
  //  VIDEO CONVERSIONS (FFmpeg WASM)
  // =============================================

  const videoFormats = ['mp4', 'webm'];

  // Video → Audio (extract)
  if (videoFormats.includes(fromFormat) && audioFormats.includes(toFormat)) {
    const blob = await extractAudioFromVideo(file, toFormat as 'mp3' | 'wav' | 'ogg', onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.${toFormat}` };
  }

  // Video → GIF
  if (videoFormats.includes(fromFormat) && toFormat === 'gif') {
    const blob = await convertVideoToGif(file, onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.gif` };
  }

  // Video → Video (format conversion)
  if (videoFormats.includes(fromFormat) && videoFormats.includes(toFormat)) {
    const blob = await convertVideoFormat(file, toFormat as 'mp4' | 'webm', onProgress);
    onProgress(1);
    return { blob, fileName: `${baseName}.${toFormat}` };
  }


  // =============================================
  //  DEVELOPER TOOLS
  // =============================================

  // JS minification
  if (fromFormat === 'js' && toFormat === 'js-min') {
    const blob = await minifyJavaScript(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.min.js` };
  }

  // JS formatting
  if (fromFormat === 'js' && toFormat === 'js-fmt') {
    const blob = await formatCode(file, 'js');
    onProgress(1);
    return { blob, fileName: `${baseName}.formatted.js` };
  }

  // CSS minification
  if (fromFormat === 'css' && toFormat === 'css-min') {
    const blob = await minifyCss(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.min.css` };
  }

  // CSS formatting
  if (fromFormat === 'css' && toFormat === 'css-fmt') {
    const blob = await formatCode(file, 'css');
    onProgress(1);
    return { blob, fileName: `${baseName}.formatted.css` };
  }

  // HTML minification
  if (fromFormat === 'html' && toFormat === 'html-min') {
    const blob = await minifyHtml(file);
    onProgress(1);
    return { blob, fileName: `${baseName}.min.html` };
  }

  // HTML formatting
  if (fromFormat === 'html' && toFormat === 'html-fmt') {
    const blob = await formatCode(file, 'html');
    onProgress(1);
    return { blob, fileName: `${baseName}.formatted.html` };
  }

  // JSON formatting
  if (fromFormat === 'json' && toFormat === 'json-fmt') {
    const blob = await formatCode(file, 'json');
    onProgress(1);
    return { blob, fileName: `${baseName}.formatted.json` };
  }


  throw new Error(`Conversion from ${fromFormat.toUpperCase()} to ${toFormat.toUpperCase()} is not supported.`);
};
