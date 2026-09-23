import { useState, useEffect } from 'react';
import {
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Archive,
  X,
  Sparkles,
  ArrowRight,
  FileText,
  Image as ImageIcon,
  Table,
  FileCode,
  File,
} from 'lucide-react';
import type { DetectedFile, FileFormat } from '../../types/file';
import type { ConversionOptions, ConversionResult } from '../../types/conversion';
import { getAvailableConversions } from '../../registry/conversion-registry';
import { getConverter } from '../../converters';
import { formatFileSize } from '../../utils/file-size';
import { downloadBlob } from '../../utils/download';
import JSZip from 'jszip';

interface BatchConverterProps {
  files: DetectedFile[];
  onReset: () => void;
}

interface BatchItem {
  id: string;
  file: DetectedFile;
  targetFormat: FileFormat | null;
  availableTargets: FileFormat[];
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  result?: ConversionResult;
  error?: string;
}

export function BatchConverter({ files, onReset }: BatchConverterProps) {
  const initializeItems = (fileList: DetectedFile[]): BatchItem[] =>
    fileList.map((f, index) => {
      const targets = f.isValid && f.format ? getAvailableConversions(f.format) : [];
      return {
        id: `${f.name}-${index}-${Date.now()}`,
        file: f,
        availableTargets: targets,
        targetFormat: targets.length > 0 ? targets[0] : null,
        status: targets.length === 0 ? 'error' : 'pending',
        progress: 0,
        error: targets.length === 0 ? 'Unsupported format for conversion' : undefined,
      };
    });

  const [items, setItems] = useState<BatchItem[]>(() => initializeItems(files));
  const [isProcessing, setIsProcessing] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [zipping, setZipping] = useState(false);

  // Sync state whenever the files prop changes
  useEffect(() => {
    setItems(initializeItems(files));
    setAllDone(false);
    setIsProcessing(false);
  }, [files]);

  // Update target format for an individual file
  const handleSetTarget = (id: string, format: FileFormat) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, targetFormat: format } : item))
    );
  };

  // Bulk apply target format to all files that support it
  const handleBulkApplyTarget = (format: FileFormat) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.availableTargets.includes(format)) {
          return { ...item, targetFormat: format };
        }
        return item;
      })
    );
  };

  // Bulk apply by category (e.g., all images -> webp)
  const handleBulkCategoryTarget = (category: 'images' | 'pdfs' | 'sheets', format: FileFormat) => {
    setItems((prev) =>
      prev.map((item) => {
        const fmt = item.file.format;
        if (!fmt) return item;
        const isImage = ['jpg', 'png', 'webp'].includes(fmt);
        const isPdf = fmt === 'pdf';
        const isSheet = ['xlsx', 'csv'].includes(fmt);

        if (category === 'images' && isImage && item.availableTargets.includes(format)) {
          return { ...item, targetFormat: format };
        }
        if (category === 'pdfs' && isPdf && item.availableTargets.includes(format)) {
          return { ...item, targetFormat: format };
        }
        if (category === 'sheets' && isSheet && item.availableTargets.includes(format)) {
          return { ...item, targetFormat: format };
        }
        return item;
      })
    );
  };

  // Remove a single file from the batch
  const handleRemoveItem = (id: string) => {
    const updated = items.filter((item) => item.id !== id);
    if (updated.length === 0) {
      onReset();
    } else {
      setItems(updated);
    }
  };

  const getFormatIcon = (format?: FileFormat | null) => {
    if (!format) return <File className="w-4 h-4 text-slate-400" />;
    switch (format) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-rose-400" />;
      case 'docx':
        return <FileText className="w-4 h-4 text-blue-400" />;
      case 'jpg':
      case 'png':
      case 'webp':
        return <ImageIcon className="w-4 h-4 text-sky-400" />;
      case 'xlsx':
      case 'csv':
        return <Table className="w-4 h-4 text-emerald-400" />;
      case 'md':
      case 'html':
      case 'txt':
        return <FileCode className="w-4 h-4 text-purple-400" />;
      default:
        return <File className="w-4 h-4 text-slate-400" />;
    }
  };

  const startBatchConversion = async () => {
    setIsProcessing(true);
    const updated = [...items];

    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      if (!item.file.isValid || !item.file.format || !item.targetFormat) {
        item.status = 'error';
        item.error = 'No target format selected or invalid file';
        setItems([...updated]);
        continue;
      }

      const converter = getConverter(item.file.format, item.targetFormat);
      if (!converter) {
        item.status = 'error';
        item.error = `Cannot convert ${item.file.format.toUpperCase()} to ${item.targetFormat.toUpperCase()}`;
        setItems([...updated]);
        continue;
      }

      item.status = 'processing';
      item.progress = 20;
      setItems([...updated]);

      try {
        const options: ConversionOptions = { quality: 0.92 };
        const result = await converter.convert(
          item.file.file,
          item.targetFormat,
          options,
          (prog) => {
            item.progress = Math.max(0, prog.percent);
            setItems([...updated]);
          }
        );

        item.status = 'completed';
        item.progress = 100;
        item.result = result;
      } catch (err: any) {
        item.status = 'error';
        item.error = err?.message || 'Conversion failed';
      }

      setItems([...updated]);
    }

    setIsProcessing(false);
    setAllDone(true);
  };

  const handleDownloadAllZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      items.forEach((item) => {
        if (item.result) {
          zip.file(item.result.filename, item.result.blob);
        }
      });
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(zipBlob, `batch-converted-${Date.now()}.zip`);
    } catch (err: any) {
      alert(`Failed to create batch ZIP: ${err?.message || err}`);
    } finally {
      setZipping(false);
    }
  };

  const completedCount = items.filter((i) => i.status === 'completed').length;
  const imageCount = items.filter((i) => ['jpg', 'png', 'webp'].includes(i.file.format || '')).length;
  const pdfCount = items.filter((i) => i.file.format === 'pdf').length;
  const sheetCount = items.filter((i) => ['xlsx', 'csv'].includes(i.file.format || '')).length;

  return (
    <div className="w-full rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 md:p-7 shadow-xl shadow-black/40 space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1E293B]">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-white">Batch File Processing</h2>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold font-mono">
              {items.length} Files
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Convert mixed files simultaneously with individual or group target format controls.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs text-slate-300 hover:text-white bg-[#0E1524] hover:bg-[#18233A] border border-[#1E293B] rounded-xl self-start sm:self-auto transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All</span>
        </button>
      </div>

      {/* Quick Bulk Target Presets Toolbar */}
      {!allDone && !isProcessing && (
        <div className="p-3.5 rounded-2xl bg-[#0E1524] border border-[#1A2338] space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Quick Group Actions</span>
            </span>
            <span className="text-[11px] text-slate-500">1-click format override for matching files</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Global PDF shortcut */}
            <button
              type="button"
              onClick={() => handleBulkApplyTarget('pdf')}
              className="px-3 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1A243B] border border-[#243048] hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              title="Set all compatible files to convert to PDF"
            >
              All Compatible → <strong className="text-indigo-400">PDF</strong>
            </button>

            {/* Images to WEBP */}
            {imageCount > 0 && (
              <button
                type="button"
                onClick={() => handleBulkCategoryTarget('images', 'webp')}
                className="px-3 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1A243B] border border-[#243048] hover:border-sky-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                All Images ({imageCount}) → <strong className="text-sky-400">WEBP</strong>
              </button>
            )}

            {/* Images to JPG */}
            {imageCount > 0 && (
              <button
                type="button"
                onClick={() => handleBulkCategoryTarget('images', 'jpg')}
                className="px-3 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1A243B] border border-[#243048] hover:border-sky-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                All Images ({imageCount}) → <strong className="text-sky-400">JPG</strong>
              </button>
            )}

            {/* PDFs to DOCX */}
            {pdfCount > 0 && (
              <button
                type="button"
                onClick={() => handleBulkCategoryTarget('pdfs', 'docx')}
                className="px-3 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1A243B] border border-[#243048] hover:border-rose-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                All PDFs ({pdfCount}) → <strong className="text-rose-400">DOCX</strong>
              </button>
            )}

            {/* Spreadsheets to CSV */}
            {sheetCount > 0 && (
              <button
                type="button"
                onClick={() => handleBulkCategoryTarget('sheets', 'csv')}
                className="px-3 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1A243B] border border-[#243048] hover:border-emerald-500/50 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                All Sheets ({sheetCount}) → <strong className="text-emerald-400">CSV</strong>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Files List with Per-Item Target Dropdowns */}
      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all text-xs gap-3 ${
              item.status === 'error'
                ? 'border-red-500/30 bg-red-950/20'
                : item.status === 'completed'
                ? 'border-emerald-500/30 bg-emerald-950/15'
                : 'border-[#1E293B] bg-[#0E1524]'
            }`}
          >
            {/* File Info */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-9 h-9 rounded-xl bg-[#141C2E] border border-[#1E293B] flex items-center justify-center shrink-0">
                {getFormatIcon(item.file.format)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-white truncate text-xs sm:text-sm">{item.file.name}</p>
                <div className="flex items-center gap-2 mt-0.5 text-slate-400 flex-wrap text-[11px]">
                  <span className="font-semibold text-indigo-300 font-mono">
                    {item.file.format?.toUpperCase() || 'UNKNOWN'}
                  </span>
                  <span>•</span>
                  <span className="font-mono">{formatFileSize(item.file.size)}</span>
                  {item.error && <span className="text-rose-400 font-sans">• {item.error}</span>}
                </div>
              </div>
            </div>

            {/* Target Selector & Status */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1A2338]">
              {/* Target Format Dropdown Selector per file */}
              {item.availableTargets.length > 0 && item.status !== 'completed' && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold hidden sm:inline">
                    Convert to:
                  </span>
                  <div className="flex items-center gap-1 bg-[#141C2E] border border-[#243048] rounded-xl p-1">
                    <ArrowRight className="w-3 h-3 text-slate-500 ml-1" />
                    <select
                      disabled={isProcessing}
                      value={item.targetFormat || ''}
                      onChange={(e) => handleSetTarget(item.id, e.target.value as FileFormat)}
                      className="bg-transparent text-white text-xs font-mono font-bold px-2 py-1 rounded-lg focus:outline-none cursor-pointer"
                    >
                      {item.availableTargets.map((tgt) => (
                        <option key={tgt} value={tgt} className="bg-[#0E1524] text-white">
                          {tgt.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Converted Target Badge */}
              {item.status === 'completed' && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-semibold">
                  <span>→ {item.targetFormat?.toUpperCase()}</span>
                </div>
              )}

              {/* Status Indicators & Download/Remove Actions */}
              <div className="flex items-center gap-2">
                {item.status === 'processing' && (
                  <div className="flex items-center gap-1.5 text-indigo-400 font-medium font-mono text-xs px-2 py-1 rounded-lg bg-indigo-500/10">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{item.progress}%</span>
                  </div>
                )}

                {item.status === 'completed' && (
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {item.result && (
                      <button
                        type="button"
                        onClick={() => downloadBlob(item.result!.blob, item.result!.filename)}
                        className="p-1.5 hover:text-white bg-[#141C2E] hover:bg-emerald-600 rounded-xl transition-colors text-slate-300 cursor-pointer border border-[#1E293B]"
                        title="Download this file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {item.status === 'error' && (
                  <span title={item.error}>
                    <AlertCircle className="w-4 h-4 text-rose-400" />
                  </span>
                )}

                {/* Remove button (when not processing) */}
                {!isProcessing && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1.5 text-slate-500 hover:text-white hover:bg-[#1E293B] rounded-xl transition-colors cursor-pointer"
                    title="Remove file"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer / CTA Actions */}
      <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-[#1E293B]">
        <span className="text-xs text-slate-400 text-center sm:text-left">
          {completedCount} of {items.length} files converted successfully
        </span>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {!allDone ? (
            <button
              type="button"
              disabled={isProcessing || items.filter((i) => i.targetFormat && i.file.isValid).length === 0}
              onClick={startBatchConversion}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.99]"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Converting Batch Files...</span>
                </>
              ) : (
                <>
                  <span>Convert All Files ({items.filter((i) => i.targetFormat && i.file.isValid).length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled={completedCount === 0 || zipping}
              onClick={handleDownloadAllZip}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/30 transition-all cursor-pointer active:scale-[0.99]"
            >
              {zipping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4" />}
              <span>Download All as ZIP ({completedCount} files)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
