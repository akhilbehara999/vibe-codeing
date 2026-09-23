import { useState, useRef, useEffect } from 'react';
import { Upload, Crop, Download, RotateCcw, Link2, Link2Off, Loader2, RefreshCw } from 'lucide-react';
import { formatFileSize } from '../../utils/file-size';
import { downloadBlob } from '../../utils/download';

interface ImageResizerProps {
  onRecentAdd?: (item: { name: string; size: number; format: string }) => void;
}

export function ImageResizer({ onRecentAdd }: ImageResizerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [imgBitmap, setImgBitmap] = useState<ImageBitmap | null>(null);
  const [origWidth, setOrigWidth] = useState<number>(0);
  const [origHeight, setOrigHeight] = useState<number>(0);
  const [targetWidth, setTargetWidth] = useState<number>(0);
  const [targetHeight, setTargetHeight] = useState<number>(0);
  const [maintainAspect, setMaintainAspect] = useState<boolean>(true);
  const [format, setFormat] = useState<'jpg' | 'png' | 'webp'>('png');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFile = async (selected: File) => {
    if (!selected.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP)');
      return;
    }

    try {
      if (imgBitmap) imgBitmap.close();
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }

      const bitmap = await createImageBitmap(selected);
      setFile(selected);
      setImgBitmap(bitmap);
      setOrigWidth(bitmap.width);
      setOrigHeight(bitmap.height);
      setTargetWidth(bitmap.width);
      setTargetHeight(bitmap.height);
      setResultBlob(null);
    } catch {
      alert('Could not read image file.');
    }
  };

  const handleWidthChange = (val: number) => {
    setTargetWidth(val);
    if (maintainAspect && origWidth && origHeight && val) {
      setTargetHeight(Math.round((val / origWidth) * origHeight));
    }
  };

  const handleHeightChange = (val: number) => {
    setTargetHeight(val);
    if (maintainAspect && origWidth && origHeight && val) {
      setTargetWidth(Math.round((val / origHeight) * origWidth));
    }
  };

  const applyPercent = (pct: number) => {
    if (!origWidth || !origHeight) return;
    const w = Math.round(origWidth * (pct / 100));
    const h = Math.round(origHeight * (pct / 100));
    setTargetWidth(w);
    setTargetHeight(h);
  };

  const resizeImage = async () => {
    if (!imgBitmap || !file) return;
    setIsProcessing(true);

    try {
      const canvas = new OffscreenCanvas(targetWidth, targetHeight);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      ctx.drawImage(imgBitmap, 0, 0, targetWidth, targetHeight);

      const mimeType = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const blob = await canvas.convertToBlob({
        type: mimeType,
        quality: 0.92,
      });

      setResultBlob(blob);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);

      onRecentAdd?.({
        name: `resized-${targetWidth}x${targetHeight}-${file.name}`,
        size: blob.size,
        format,
      });
    } catch (err: any) {
      alert(`Resize error: ${err?.message || err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    downloadBlob(resultBlob, `${baseName}-${targetWidth}x${targetHeight}.${format}`);
  };

  const handleReset = () => {
    if (imgBitmap) imgBitmap.close();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setImgBitmap(null);
    setResultBlob(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isResized = resultBlob !== null;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Hidden file input for file picker and re-upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-medium">
          <Crop className="w-3.5 h-3.5" />
          <span>Pixel-Perfect Canvas Resizing</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Image Resizer
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          Scale images to custom pixel dimensions or preset ratios while maintaining high fidelity.
        </p>
      </div>

      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
          }}
          className="border-2 border-dashed border-[#243048] hover:border-purple-500/60 rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12 text-center transition-all duration-300 bg-[#141C2E]/60 hover:bg-[#18233A]/80 cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-purple-600/10 text-purple-400 border border-purple-500/20 flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-105 transition-transform">
            <Upload className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <p className="text-sm sm:text-base font-semibold text-white">Drop your image here to resize</p>
          <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG, WebP</p>
          <span className="inline-block mt-3 sm:mt-4 px-4 py-1.5 rounded-xl bg-[#1E293B] text-xs font-medium text-slate-200 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            Browse files
          </span>
        </div>
      ) : (
        <div className="rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 md:p-7 space-y-5 sm:space-y-6 shadow-xl shadow-black/40">
          {/* File bar with Re-upload button at upload place */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
                <Crop className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-semibold text-white truncate font-mono">{file.name}</p>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                  {origWidth} × {origHeight} px • {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0 self-end sm:self-center">
              {/* Re-upload button directly at upload place (always enabled) */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 text-xs font-semibold transition-colors cursor-pointer"
                title="Re-upload or replace image"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-upload</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
                title="Remove image"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick presets (Disabled after clicking resize image) */}
          <div className="space-y-2">
            <label className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider block">
              Quick Scale Presets
            </label>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  disabled={isResized || isProcessing}
                  onClick={() => applyPercent(pct)}
                  className={`px-3 py-1.5 rounded-xl bg-[#0E1524] border border-[#1A2338] text-xs font-medium text-slate-300 transition-colors ${
                    isResized || isProcessing
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:text-white hover:border-purple-500 cursor-pointer'
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <button
                type="button"
                disabled={isResized || isProcessing}
                onClick={() => {
                  setTargetWidth(1920);
                  if (maintainAspect && origWidth && origHeight) {
                    setTargetHeight(Math.round((1920 / origWidth) * origHeight));
                  }
                }}
                className={`px-3 py-1.5 rounded-xl bg-[#0E1524] border border-[#1A2338] text-xs font-medium text-slate-300 transition-colors ${
                  isResized || isProcessing
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:text-white hover:border-purple-500 cursor-pointer'
                }`}
              >
                1080p Width
              </button>
              <button
                type="button"
                disabled={isResized || isProcessing}
                onClick={() => {
                  setTargetWidth(1280);
                  if (maintainAspect && origWidth && origHeight) {
                    setTargetHeight(Math.round((1280 / origWidth) * origHeight));
                  }
                }}
                className={`px-3 py-1.5 rounded-xl bg-[#0E1524] border border-[#1A2338] text-xs font-medium text-slate-300 transition-colors ${
                  isResized || isProcessing
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:text-white hover:border-purple-500 cursor-pointer'
                }`}
              >
                720p Width
              </button>
            </div>
          </div>

          {/* Dimension inputs (Disabled after clicking resize image) */}
          <div className="space-y-3.5 p-3.5 sm:p-4 rounded-2xl bg-[#0E1524]/70 border border-[#1A2338]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Width (pixels)</label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  disabled={isResized || isProcessing}
                  value={targetWidth || ''}
                  onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 rounded-xl bg-[#141C2E] border border-[#243048] text-white text-xs sm:text-sm font-mono focus:border-purple-500 focus:outline-none transition-colors ${
                    isResized || isProcessing ? 'opacity-40 cursor-not-allowed' : ''
                  }`}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Height (pixels)</label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  disabled={isResized || isProcessing}
                  value={targetHeight || ''}
                  onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 rounded-xl bg-[#141C2E] border border-[#243048] text-white text-xs sm:text-sm font-mono focus:border-purple-500 focus:outline-none transition-colors ${
                    isResized || isProcessing ? 'opacity-40 cursor-not-allowed' : ''
                  }`}
                />
              </div>
            </div>

            {/* Maintain Aspect Ratio & Format Controls - Cleanly stacked on mobile, row on tablet/desktop */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#1A2338]/80">
              <button
                type="button"
                disabled={isResized || isProcessing}
                onClick={() => setMaintainAspect(!maintainAspect)}
                className={`flex items-center justify-center sm:justify-start gap-2 text-xs font-medium px-3.5 py-2 rounded-xl transition-colors ${
                  isResized || isProcessing ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                } ${
                  maintainAspect
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-[#141C2E] border border-[#243048] text-slate-400 hover:text-slate-200'
                }`}
              >
                {maintainAspect ? <Link2 className="w-3.5 h-3.5 shrink-0" /> : <Link2Off className="w-3.5 h-3.5 shrink-0" />}
                <span>Maintain aspect ratio</span>
              </button>

              <div className="flex items-center justify-between sm:justify-start gap-2.5 bg-[#141C2E]/60 sm:bg-transparent p-1.5 sm:p-0 rounded-xl border border-[#243048] sm:border-0">
                <span className="text-xs text-slate-400 pl-1 sm:pl-0 font-medium">Format:</span>
                <div className="flex items-center gap-1.5">
                  {(['png', 'jpg', 'webp'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      disabled={isResized || isProcessing}
                      onClick={() => setFormat(fmt)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono uppercase transition-colors ${
                        isResized || isProcessing ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                      } ${
                        format === fmt
                          ? 'bg-purple-600 text-white font-bold shadow-md shadow-purple-600/30'
                          : 'bg-[#0E1524] text-slate-400 hover:text-white border border-[#1E293B]'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Result view */}
          {resultBlob && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold flex-wrap gap-1">
                <span>Resized successfully ({targetWidth} × {targetHeight} px)</span>
                <span className="font-mono text-slate-300">{formatFileSize(resultBlob.size)}</span>
              </div>
              {previewUrl && (
                <div className="max-h-56 overflow-hidden rounded-xl border border-[#1E293B] flex items-center justify-center p-2 bg-[#0B0F17]">
                  <img src={previewUrl} alt="Resized Preview" className="max-h-52 max-w-full object-contain rounded-lg" />
                </div>
              )}
            </div>
          )}

          {/* Action buttons: Only 'Choose another' and 'Download Resized Image' enabled */}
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
                disabled={isProcessing || !targetWidth || !targetHeight}
                onClick={resizeImage}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-purple-600/25 transition-all disabled:opacity-50 cursor-pointer active:scale-[0.99]"
              >
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crop className="w-4 h-4" />}
                <span>{isProcessing ? 'Resizing...' : 'Resize Image'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDownload}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/25 transition-all cursor-pointer active:scale-[0.99]"
              >
                <Download className="w-4 h-4" />
                <span>Download Resized Image</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
