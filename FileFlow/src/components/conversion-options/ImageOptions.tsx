import type { ConversionOptions } from '../../types/conversion';
import type { FileFormat } from '../../types/file';

interface ImageOptionsProps {
  targetFormat: FileFormat;
  options: ConversionOptions;
  onChange: (options: ConversionOptions) => void;
  originalWidth?: number;
  originalHeight?: number;
}

export function ImageOptions({
  targetFormat,
  options,
  onChange,
  originalWidth,
  originalHeight,
}: ImageOptionsProps) {
  const showQuality = targetFormat === 'jpg' || targetFormat === 'webp';
  const quality = options.quality ?? 0.92;
  const maintainAspect = options.maintainAspectRatio ?? true;
  const useCustomDimensions = !!(options.width || options.height);

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Conversion Options
      </h3>

      {/* Quality slider — only for lossy formats */}
      {showQuality && (
        <div className="space-y-2 p-3.5 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="quality" className="text-slate-300 font-medium">
              Output Quality
            </label>
            <span className="text-indigo-400 font-mono font-bold">
              {Math.round(quality * 100)}%
            </span>
          </div>
          <input
            id="quality"
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={quality}
            onChange={(e) =>
              onChange({ ...options, quality: parseFloat(e.target.value) })
            }
            className="w-full h-1.5 rounded-full bg-[#1E293B] appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>Smaller file</span>
            <span>Higher quality</span>
          </div>
        </div>
      )}

      {/* Dimensions */}
      {targetFormat !== 'pdf' && (
        <div className="space-y-3 p-3.5 rounded-2xl bg-[#0E1524] border border-[#1A2338]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs text-slate-300 font-medium">Dimensions</label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onChange({ ...options, width: undefined, height: undefined })
                }
                className={`text-xs px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                  !useCustomDimensions
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-[#141C2E] border border-[#1E293B] text-slate-400 hover:text-white'
                }`}
              >
                Original
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...options,
                    width: originalWidth ?? 800,
                    height: originalHeight ?? 600,
                  })
                }
                className={`text-xs px-3 py-1.5 rounded-xl transition-colors cursor-pointer ${
                  useCustomDimensions
                    ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                    : 'bg-[#141C2E] border border-[#1E293B] text-slate-400 hover:text-white'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {useCustomDimensions && (
            <div className="space-y-3 pt-2 border-t border-[#1E293B]">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="width" className="text-[10px] text-slate-400 block mb-1 font-medium">
                    Width (px)
                  </label>
                  <input
                    id="width"
                    type="number"
                    min="1"
                    max="10000"
                    value={options.width ?? ''}
                    onChange={(e) => {
                      const w = parseInt(e.target.value) || undefined;
                      const newOptions = { ...options, width: w };
                      if (maintainAspect && w && originalWidth && originalHeight) {
                        newOptions.height = Math.round(
                          (w / originalWidth) * originalHeight
                        );
                      }
                      onChange(newOptions);
                    }}
                    className="w-full h-8 px-2.5 text-xs bg-[#141C2E] border border-[#243048] rounded-xl text-white font-mono focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="height" className="text-[10px] text-slate-400 block mb-1 font-medium">
                    Height (px)
                  </label>
                  <input
                    id="height"
                    type="number"
                    min="1"
                    max="10000"
                    value={options.height ?? ''}
                    onChange={(e) => {
                      const h = parseInt(e.target.value) || undefined;
                      const newOptions = { ...options, height: h };
                      if (maintainAspect && h && originalWidth && originalHeight) {
                        newOptions.width = Math.round(
                          (h / originalHeight) * originalWidth
                        );
                      }
                      onChange(newOptions);
                    }}
                    className="w-full h-8 px-2.5 text-xs bg-[#141C2E] border border-[#243048] rounded-xl text-white font-mono focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={maintainAspect}
                  onChange={(e) =>
                    onChange({ ...options, maintainAspectRatio: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-[#1E293B] text-indigo-600 accent-indigo-500"
                />
                <span className="text-xs text-slate-300">
                  Maintain aspect ratio
                </span>
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
