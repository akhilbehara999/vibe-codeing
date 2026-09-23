import { useEffect, useState } from 'react';
import { Download, CheckCircle2, RotateCcw, Eye, EyeOff, Copy, Check } from 'lucide-react';
import type { ConversionResult } from '../../types/conversion';
import type { DetectedFile } from '../../types/file';
import { formatFileSize } from '../../utils/file-size';
import { downloadBlob } from '../../utils/download';

interface ResultViewProps {
  result: ConversionResult;
  originalFile?: DetectedFile | null;
  onReset: () => void;
}

export function ResultView({ result, originalFile, onReset }: ResultViewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [copied, setCopied] = useState(false);
  const [textContent, setTextContent] = useState<string | null>(null);

  const isImage = result.mimeType.startsWith('image/');
  const isText = result.mimeType.startsWith('text/') || result.filename.endsWith('.txt') || result.filename.endsWith('.md') || result.filename.endsWith('.csv') || result.filename.endsWith('.html');
  const isPdf = result.mimeType === 'application/pdf';

  useEffect(() => {
    const url = URL.createObjectURL(result.blob);
    setPreviewUrl(url);

    if (isText) {
      result.blob.text().then((txt) => {
        setTextContent(txt);
      }).catch(() => {});
    }

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [result.blob, isText]);

  const handleDownload = () => {
    downloadBlob(result.blob, result.filename);
  };

  const handleCopyText = async () => {
    if (!textContent) return;
    try {
      await navigator.clipboard.writeText(textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  let sizeDiffElement = null;
  if (originalFile) {
    const diff = result.size - originalFile.size;
    const diffPercent = Math.abs(Math.round((diff / originalFile.size) * 100));
    if (diff < 0) {
      sizeDiffElement = (
        <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/15 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
          ↓ {diffPercent}% smaller
        </span>
      );
    } else if (diff > 0) {
      sizeDiffElement = (
        <span className="text-xs font-semibold text-amber-400 bg-amber-500/15 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
          ↑ {diffPercent}% larger
        </span>
      );
    }
  }

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 md:p-7 shadow-xl shadow-black/40 space-y-5 sm:space-y-6">
      {/* Header status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-5 border-b border-[#1E293B]">
        <div className="flex items-center gap-3 sm:gap-3.5">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base md:text-lg font-bold text-white tracking-tight">Conversion complete!</h2>
            <p className="text-[11px] sm:text-xs text-slate-400">Processed locally • Ready to download</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#0E1524] hover:bg-[#18233A] border border-[#1E293B] rounded-xl transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Convert another</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 active:scale-[0.98] rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download {result.filename.split('.').pop()?.toUpperCase()}</span>
          </button>
        </div>
      </div>

      {/* File summary */}
      <div className="bg-[#0E1524] border border-[#1A2338] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="min-w-0 flex-1">
          <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">Output File</span>
          <span className="font-mono font-medium text-white truncate block text-xs sm:text-sm mt-0.5">{result.filename}</span>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1A2338]/60">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-semibold tracking-wider">File Size</span>
            <span className="font-mono text-white font-semibold">{formatFileSize(result.size)}</span>
          </div>
          {sizeDiffElement}
        </div>
      </div>

      {/* Preview Section */}
      {(isImage || isText || isPdf) && previewUrl && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Preview
            </span>
            <div className="flex items-center gap-2">
              {isText && textContent && (
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#0E1524] border border-[#1E293B] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg bg-[#0E1524] border border-[#1E293B] transition-colors cursor-pointer"
              >
                {showPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showPreview ? 'Hide' : 'Show'}</span>
              </button>
            </div>
          </div>

          {showPreview && (
            <div className="rounded-2xl border border-[#1E293B] bg-[#0E1524] overflow-hidden max-h-96 flex items-center justify-center p-2">
              {isImage && (
                <img
                  src={previewUrl}
                  alt="Converted Result Preview"
                  className="max-h-72 sm:max-h-80 max-w-full object-contain rounded-xl shadow-md"
                />
              )}

              {isText && textContent && (
                <pre className="w-full max-h-72 sm:max-h-80 overflow-auto p-3.5 sm:p-4 text-xs font-mono text-slate-200 whitespace-pre-wrap select-text bg-[#0B0F17] rounded-xl">
                  {textContent.slice(0, 5000)}
                  {textContent.length > 5000 && '\n\n... [Preview truncated: download file to view all]'}
                </pre>
              )}

              {isPdf && (
                <div className="w-full h-72 sm:h-96 flex flex-col">
                  <iframe
                    src={previewUrl}
                    title="Generated PDF Preview"
                    className="w-full flex-1 border-0 rounded-xl bg-white"
                  />
                  <div className="p-2 sm:p-2.5 bg-[#0E1524] border-t border-[#1E293B] flex items-center justify-between px-3 sm:px-4">
                    <span className="text-[11px] text-slate-400 font-mono truncate">
                      Generated PDF • {formatFileSize(result.size)}
                    </span>
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-semibold text-indigo-400 hover:underline flex items-center gap-1 shrink-0 ml-2"
                    >
                      <span>Open in new tab</span>
                      <span>↗</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
