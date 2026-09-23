import { useState, useRef, useEffect } from 'react';
import { Upload, FileArchive, CheckCircle2, Download, RotateCcw, Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { formatFileSize } from '../../utils/file-size';
import { downloadBlob } from '../../utils/download';

interface FileCompressorProps {
  onRecentAdd?: (item: { name: string; size: number; format: string }) => void;
}

export function FileCompressor({ onRecentAdd }: FileCompressorProps) {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<number>(0.7);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFile = (selected: File) => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setFile(selected);
    setResultBlob(null);
    setResultSize(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const compressFile = async () => {
    if (!file) return;
    setIsProcessing(true);

    try {
      if (file.type.startsWith('image/')) {
        const imageBitmap = await createImageBitmap(file);
        const canvas = new OffscreenCanvas(imageBitmap.width, imageBitmap.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context failed');

        ctx.drawImage(imageBitmap, 0, 0);
        imageBitmap.close();

        // Export as optimized jpeg or webp
        const targetType = file.type === 'image/png' ? 'image/webp' : file.type;
        const compressed = await canvas.convertToBlob({
          type: targetType,
          quality,
        });

        setResultBlob(compressed);
        setResultSize(compressed.size);

        const url = URL.createObjectURL(compressed);
        setPreviewUrl(url);

        onRecentAdd?.({
          name: `compressed-${file.name}`,
          size: compressed.size,
          format: targetType.split('/')[1] || 'img',
        });
      } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const pdfjs = await import('pdfjs-dist');
        if (!pdfjs.GlobalWorkerOptions.workerSrc) {
          pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        }
        const { jsPDF } = await import('jspdf');

        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        const totalPages = pdfDoc.numPages;

        let outDoc: any = null;

        for (let i = 1; i <= totalPages; i++) {
          const page = await pdfDoc.getPage(i);
          const viewport = page.getViewport({ scale: 1.2 });

          const canvas = new OffscreenCanvas(Math.round(viewport.width), Math.round(viewport.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await (page as any).render({ canvasContext: ctx, viewport, canvas } as any).promise;

          const imgBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality: Math.max(0.4, quality) });
          const imgBuffer = await imgBlob.arrayBuffer();

          const pdfWidth = viewport.width * (25.4 / 96);
          const pdfHeight = viewport.height * (25.4 / 96);
          const orientation = pdfWidth > pdfHeight ? 'landscape' : 'portrait';

          if (!outDoc) {
            outDoc = new jsPDF({ orientation, unit: 'mm', format: [pdfWidth, pdfHeight] });
          } else {
            outDoc.addPage([pdfWidth, pdfHeight], orientation);
          }

          outDoc.addImage(new Uint8Array(imgBuffer), 'JPEG', 0, 0, pdfWidth, pdfHeight);
        }

        const outBlob = outDoc.output('blob');
        setResultBlob(outBlob);
        setResultSize(outBlob.size);

        const url = URL.createObjectURL(outBlob);
        setPreviewUrl(url);

        onRecentAdd?.({
          name: `compressed-${file.name}`,
          size: outBlob.size,
          format: 'pdf',
        });
      } else {
        throw new Error('Unsupported format for compression. Please select an image or PDF.');
      }
    } catch (err: any) {
      alert(`Compression error: ${err?.message || err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    downloadBlob(resultBlob, `compressed-${file.name}`);
  };

  const handleReset = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setResultBlob(null);
    setResultSize(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Estimated download size calculation as slider moves
  const isImage = file?.type.startsWith('image/');
  const estimatedRatio = isImage ? (0.18 + quality * 0.68) : (0.35 + quality * 0.55);
  const estimatedBytes = file ? Math.max(1024, Math.round(file.size * estimatedRatio)) : 0;
  const estimatedMb = (estimatedBytes / (1024 * 1024)).toFixed(2);
  const estimatedSavingsPct = file ? Math.max(5, Math.round((1 - estimatedBytes / file.size) * 100)) : 0;

  const actualSavingsPercent =
    file && resultSize
      ? Math.round(((file.size - resultSize) / file.size) * 100)
      : 0;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Hidden file picker input for browse and re-upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Hero header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Smart In-Browser File Compression</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          File Compressor
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Reduce file size of PNG, JPG, WebP and PDF documents locally with real-time size projection and instant preview.
        </p>
      </div>

      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-[#243048] hover:border-indigo-500/60 rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12 text-center transition-all duration-300 bg-[#141C2E]/60 hover:bg-[#18233A]/80 cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-105 transition-transform">
            <Upload className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <p className="text-sm sm:text-base font-semibold text-white">Drop your file here to compress</p>
          <p className="text-xs text-slate-400 mt-1">Supports Images (PNG, JPG, WebP) and PDF</p>
          <span className="inline-block mt-3 sm:mt-4 px-4 py-1.5 rounded-xl bg-[#1E293B] text-xs font-medium text-slate-200 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            Browse files
          </span>
        </div>
      ) : (
        <div className="rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 md:p-7 space-y-5 sm:space-y-6 shadow-xl shadow-black/40">
          {/* File item bar with Re-upload button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                <FileArchive className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold text-white truncate font-mono">{file.name}</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                  Original: <strong className="text-slate-200 font-mono">{(file.size / (1024 * 1024)).toFixed(2)} MB</strong> ({formatFileSize(file.size)})
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0 self-end sm:self-center">
              {/* Re-upload button at upload place */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors cursor-pointer"
                title="Upload a different file"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-upload</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                title="Remove file"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Real-time Dynamic Slider and Estimated MB Download Size */}
          {!resultBlob && (
            <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-[#0E1524]/70 border border-[#1A2338]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold uppercase tracking-wider">Compression Level</span>
                <span className="font-mono text-indigo-400 font-bold text-sm">
                  {Math.round((1 - quality) * 100)}% Compression
                </span>
              </div>

              <input
                type="range"
                min="0.15"
                max="0.9"
                step="0.05"
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full h-2 rounded-full bg-[#1E293B] appearance-none cursor-pointer accent-indigo-500"
              />

              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Smaller file size</span>
                <span>Maximum visual quality</span>
              </div>

              {/* Projected Download Size in MB badge */}
              <div className="p-3.5 rounded-xl bg-[#0B0F17] border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Estimated Download Size
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-base sm:text-lg font-bold font-mono text-indigo-400">
                      ~{estimatedMb} MB
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      ({formatFileSize(estimatedBytes)})
                    </span>
                  </div>
                </div>

                <div className="self-start sm:self-auto">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                    ↓ ~{estimatedSavingsPct}% smaller
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Compressed Result Details */}
          {resultBlob && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Compression Complete!</span>
                </div>
                {actualSavingsPercent > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold font-mono">
                    ↓ {actualSavingsPercent}% Smaller
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-300 pt-1 gap-1">
                <span>
                  Final Download Size:{' '}
                  <strong className="text-white font-mono text-sm">
                    {(resultBlob.size / (1024 * 1024)).toFixed(2)} MB
                  </strong>{' '}
                  <span className="text-slate-400 font-mono">({formatFileSize(resultBlob.size)})</span>
                </span>
                <span className="text-slate-400 text-[11px] font-mono">
                  Original: {(file.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
            </div>
          )}

          {/* PNG / JPG / WebP Image Preview after compression */}
          {resultBlob && previewUrl && (file.type.startsWith('image/') || file.name.match(/\.(png|jpe?g|webp)$/i)) && (
            <div className="rounded-2xl border border-[#1E293B] bg-[#0B0F17] p-3 space-y-2 overflow-hidden">
              <div className="flex items-center justify-between px-1 text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                <span>Compressed Preview ({file.name.split('.').pop()?.toUpperCase()})</span>
                <span className="text-emerald-400 font-mono font-bold">
                  {(resultBlob.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>
              <div className="max-h-72 overflow-hidden rounded-xl border border-[#1A2438] flex items-center justify-center p-2 bg-[#0E1524]">
                <img
                  src={previewUrl}
                  alt="Compressed Result Preview"
                  className="max-h-64 max-w-full object-contain rounded-lg shadow-md"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto text-xs text-slate-300 hover:text-white px-4 py-2.5 rounded-xl bg-[#0E1524] border border-[#1E293B] hover:bg-[#18233A] transition-colors cursor-pointer text-center"
            >
              Choose another
            </button>

            {!resultBlob ? (
              <button
                type="button"
                disabled={isProcessing}
                onClick={compressFile}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.99]"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileArchive className="w-4 h-4" />}
                <span>{isProcessing ? 'Compressing...' : 'Compress Now'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownload}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/25 transition-all cursor-pointer active:scale-[0.99]"
              >
                <Download className="w-4 h-4" />
                <span>Download ({(resultBlob.size / (1024 * 1024)).toFixed(2)} MB)</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
