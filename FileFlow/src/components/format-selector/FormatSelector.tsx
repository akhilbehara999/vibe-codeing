import type { FileFormat } from '../../types/file';
import { FORMAT_LABELS } from '../../types/file';

interface FormatSelectorProps {
  targets: FileFormat[];
  selected: FileFormat | null;
  onSelect: (format: FileFormat) => void;
}

export function FormatSelector({ targets, selected, onSelect }: FormatSelectorProps) {
  if (targets.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Target Format
      </h3>
      <div className="flex flex-wrap gap-2.5">
        {targets.map((format) => {
          const isSelected = selected === format;
          return (
            <button
              key={format}
              type="button"
              onClick={() => onSelect(format)}
              className={`
                px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200
                ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/25 scale-[1.02]'
                    : 'bg-[#0E1524] border border-[#1E293B] text-slate-300 hover:text-white hover:border-indigo-500/50 hover:bg-[#162035]'
                }
              `}
              aria-pressed={isSelected}
            >
              {FORMAT_LABELS[format].split(' ')[0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
