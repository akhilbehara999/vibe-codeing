import { useCallback, useRef, useState } from 'react';
import { CloudUpload } from 'lucide-react';

interface FileDropZoneProps {
  onFileSelect: (files: File[]) => void;
  accept?: string;
}

export function FileDropZone({ onFileSelect }: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        onFileSelect(files);
      }
    },
    [onFileSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) {
        onFileSelect(files);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [onFileSelect]
  );

  const handleBrowseClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleBrowseClick();
      }
    },
    [handleBrowseClick]
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload file. Drag and drop or click to browse."
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
        onKeyDown={handleKeyDown}
        className={`
          relative border-2 border-dashed rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12
          flex flex-col items-center justify-center gap-3 sm:gap-4 text-center
          cursor-pointer transition-all duration-300 group
          ${
            isDragging
              ? 'border-indigo-500 bg-indigo-950/30 scale-[1.01] shadow-2xl shadow-indigo-500/20'
              : 'border-[#243048] bg-[#0E1524]/70 hover:border-indigo-500/60 hover:bg-[#121B2F]/90 hover:shadow-xl hover:shadow-indigo-500/10'
          }
        `}
      >
        {/* Cloud Upload Icon */}
        <div
          className={`
            w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all duration-300
            ${
              isDragging
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/50 scale-110'
                : 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20 group-hover:scale-105 group-hover:bg-indigo-600/25 group-hover:text-indigo-300'
            }
          `}
        >
          <CloudUpload className="w-6 h-6 sm:w-8 sm:h-8" />
        </div>

        <div className="space-y-1">
          <p className="text-base sm:text-lg text-white font-semibold tracking-tight">
            {isDragging ? 'Release to convert file' : 'Drop your file here'}
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            or <span className="text-indigo-400 font-medium group-hover:underline">browse files</span>
          </p>
        </div>

        <p className="text-[11px] sm:text-xs text-slate-500 pt-0.5 max-w-sm mx-auto leading-relaxed">
          Supports: <span className="text-slate-400">PDF, Images, Excel, CSV, ZIP, TXT, MD, HTML</span>
        </p>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileInput}
          className="hidden"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
