import type { FileFormat } from '../../types/file';
import { FileCode, FileText } from 'lucide-react';

interface TextOptionsProps {
  sourceFormat: FileFormat;
  targetFormat: FileFormat;
}

export function TextOptions({ sourceFormat, targetFormat }: TextOptionsProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Format Information
      </h3>

      <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0E1524] border border-[#1A2338] text-xs text-slate-300 space-y-2">
        <div className="flex items-center gap-2 text-white font-medium">
          {sourceFormat === 'md' || sourceFormat === 'html' ? (
            <FileCode className="w-4 h-4 text-indigo-400" />
          ) : (
            <FileText className="w-4 h-4 text-indigo-400" />
          )}
          <span>
            {sourceFormat.toUpperCase()} to {targetFormat.toUpperCase()}
          </span>
        </div>

        {sourceFormat === 'md' && (
          <p className="leading-relaxed text-slate-400">
            Markdown headers, bullet lists, bold/italics, and code blocks will be parsed into native {targetFormat.toUpperCase()} styling.
          </p>
        )}

        {sourceFormat === 'html' && (
          <p className="leading-relaxed text-slate-400">
            HTML content will be safely sanitized on device and converted into styled {targetFormat.toUpperCase()} paragraphs and headings.
          </p>
        )}

        {sourceFormat === 'txt' && (
          <p className="leading-relaxed text-slate-400">
            Plain text content will be structured into {targetFormat.toUpperCase()} with automatic margin handling and page pagination.
          </p>
        )}
      </div>
    </div>
  );
}
