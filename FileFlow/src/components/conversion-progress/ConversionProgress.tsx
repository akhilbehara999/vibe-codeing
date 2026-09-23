import { Loader2, X } from 'lucide-react';
import type { ConversionProgress as ConversionProgressType } from '../../types/conversion';

interface ConversionProgressProps {
  progress: ConversionProgressType;
  onCancel?: () => void;
  filename: string;
}

export function ConversionProgress({ progress, onCancel, filename }: ConversionProgressProps) {
  const isIndeterminate = progress.percent < 0;
  const clampedPercent = Math.min(100, Math.max(0, progress.percent));

  return (
    <div className="w-full rounded-3xl border border-[#1E293B] bg-[#141C2E] p-6 sm:p-7 shadow-xl shadow-black/40 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate font-mono">Converting {filename}</p>
            <p className="text-xs text-slate-400 mt-0.5">{progress.stage || 'Processing local conversion...'}</p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors text-xs flex items-center gap-1"
            title="Cancel conversion"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Cancel</span>
          </button>
        )}
      </div>

      <div className="space-y-2">
        <div className="w-full h-2.5 bg-[#0E1524] border border-[#1A2338] rounded-full overflow-hidden relative">
          {isIndeterminate ? (
            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full w-1/3 animate-indeterminate" />
          ) : (
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ease-out shadow-sm shadow-indigo-500/50"
              style={{ width: `${clampedPercent}%` }}
            />
          )}
        </div>
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span className="font-mono font-medium text-indigo-300">
            {isIndeterminate ? 'Working...' : `${Math.round(clampedPercent)}%`}
          </span>
          <span className="font-mono text-[11px] text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            100% on device
          </span>
        </div>
      </div>
    </div>
  );
}
