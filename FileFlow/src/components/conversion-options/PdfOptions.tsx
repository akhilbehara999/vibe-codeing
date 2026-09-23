import type { ConversionOptions } from '../../types/conversion';
import type { FileFormat } from '../../types/file';
import { AlertCircle, Sliders } from 'lucide-react';

interface PdfOptionsProps {
  targetFormat: FileFormat;
  options: ConversionOptions;
  onChange: (options: ConversionOptions) => void;
}

export function PdfOptions({ targetFormat, options, onChange }: PdfOptionsProps) {
  const isImageTarget = targetFormat === 'jpg' || targetFormat === 'png';
  const isDocxTarget = targetFormat === 'docx';
  const isTxtTarget = targetFormat === 'txt';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        <Sliders className="w-3.5 h-3.5" />
        <span>Conversion Options</span>
      </div>

      {isImageTarget && (
        <div className="space-y-3.5 p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-300">Image Resolution (DPI)</label>
            <select
              value={options.dpi ?? 144}
              onChange={(e) => onChange({ ...options, dpi: parseInt(e.target.value) })}
              className="text-xs bg-[#141C2E] border border-[#243048] rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="96">Standard (96 DPI - smaller size)</option>
              <option value="144">Balanced (144 DPI - crisp text)</option>
              <option value="200">High Quality (200 DPI)</option>
              <option value="300">Ultra High (300 DPI - print quality)</option>
            </select>
          </div>

          {targetFormat === 'jpg' && (
            <div className="space-y-2 pt-2 border-t border-[#1E293B]">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">JPEG Quality</span>
                <span className="font-mono text-indigo-400 font-bold">{Math.round((options.quality ?? 0.92) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="1.0"
                step="0.05"
                value={options.quality ?? 0.92}
                onChange={(e) => onChange({ ...options, quality: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-[#1E293B] rounded-full appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          )}

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Multi-page documents will be packaged automatically into a downloadable ZIP containing individual page images.
          </p>
        </div>
      )}

      {isDocxTarget && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-indigo-400" />
            <span>Local Text Extraction</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Preserves text, paragraphs, and reading order directly inside your browser. No layout or graphic elements are altered or uploaded.
          </p>
        </div>
      )}

      {isTxtTarget && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338] text-xs text-slate-300 leading-relaxed">
          All readable text will be extracted page-by-page into a UTF-8 text file.
        </div>
      )}
    </div>
  );
}
