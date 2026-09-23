import { FileText, Image, Table, Archive, Code, X, AlertTriangle } from 'lucide-react';
import type { DetectedFile } from '../../types/file';
import type { FileFormat } from '../../types/file';
import { FORMAT_LABELS } from '../../types/file';
import { formatFileSize } from '../../utils/file-size';

const FORMAT_ICONS: Partial<Record<FileFormat, React.ReactNode>> = {
  pdf: <FileText className="w-5 h-5 text-rose-400" />,
  docx: <FileText className="w-5 h-5 text-blue-400" />,
  jpg: <Image className="w-5 h-5 text-sky-400" />,
  png: <Image className="w-5 h-5 text-teal-400" />,
  webp: <Image className="w-5 h-5 text-indigo-400" />,
  xlsx: <Table className="w-5 h-5 text-emerald-400" />,
  csv: <Table className="w-5 h-5 text-emerald-400" />,
  zip: <Archive className="w-5 h-5 text-amber-400" />,
  txt: <FileText className="w-5 h-5 text-slate-300" />,
  md: <Code className="w-5 h-5 text-purple-400" />,
  html: <Code className="w-5 h-5 text-orange-400" />,
};

interface FileCardProps {
  detectedFile: DetectedFile;
  onRemove: () => void;
}

export function FileCard({ detectedFile, onRemove }: FileCardProps) {
  const { name, format, size, isValid, validationError } = detectedFile;
  const icon = format ? FORMAT_ICONS[format] : <FileText className="w-5 h-5 text-slate-400" />;
  const label = format ? FORMAT_LABELS[format] : 'Unknown format';

  return (
    <div
      className={`
        w-full rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all
        ${
          isValid
            ? 'border-[#1E293B] bg-[#141C2E] shadow-lg shadow-black/20'
            : 'border-red-500/30 bg-red-950/20'
        }
      `}
    >
      <div
        className={`
          w-11 h-11 rounded-xl flex items-center justify-center shrink-0
          ${isValid ? 'bg-[#0E1524] border border-[#1A2438]' : 'bg-red-500/10 text-red-400'}
        `}
      >
        {isValid ? icon : <AlertTriangle className="w-5 h-5 text-red-400" />}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate font-mono">{name}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-slate-400">{label}</span>
          <span className="text-xs text-slate-600">•</span>
          <span className="text-xs text-slate-400 font-mono">
            {formatFileSize(size)}
          </span>
        </div>

        {validationError && (
          <p
            className={`text-xs mt-2 ${isValid ? 'text-amber-400' : 'text-red-400'}`}
          >
            {validationError}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
        aria-label="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
