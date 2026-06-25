'use client';

import React, { useState, useCallback, ChangeEvent } from 'react';
import { formatBytes } from '../../utils/fileUtils';
import { useAppContext } from '../../context/AppContext';
import { resizeImage } from '../../utils/converters';
import { DownloadIcon, ArrowPathIcon, ArrowsPointingOutIcon, LockClosedIcon, LockOpenIcon } from '../../components/Icons';
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '../../constants';
import FileUploadProgress from '../../components/FileUploadProgress';
import ToolPageLayout from '../../components/ToolPageLayout';

// --- Preset dimensions ---
const PRESETS = [
  { label: 'HD', w: 1280, h: 720 },
  { label: 'Full HD', w: 1920, h: 1080 },
  { label: '4K', w: 3840, h: 2160 },
  { label: 'Instagram', w: 1080, h: 1080 },
  { label: 'Twitter', w: 1200, h: 675 },
  { label: 'Thumbnail', w: 150, h: 150 },
];

// --- File Uploader ---
const FileUploader: React.FC<{ onFileSelect: (file: File) => void; disabled: boolean }> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); if (!disabled) setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) onFileSelect(e.target.files[0]);
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && document.getElementById('resize-upload')?.click()}
      className={`relative rounded-2xl p-10 text-center transition-all duration-300 group cursor-pointer ${
        disabled ? 'cursor-not-allowed opacity-60' :
        isDragging 
          ? 'bg-primary-500/5 dark:bg-primary-500/10 border-2 border-dashed border-primary-500 scale-[1.02]' 
          : 'border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 group-hover:bg-primary-500/10 transition-all duration-300 group-hover:scale-105">
          <ArrowsPointingOutIcon className="w-8 h-8 text-slate-400 dark:text-slate-500 group-hover:text-primary-500 transition-colors" />
        </div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Drop an image or <span className="text-primary-600 dark:text-primary-400">browse</span>
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">PNG, JPEG, WEBP • Max {MAX_FILE_SIZE_MB}MB</p>
        </div>
      </div>
      <input id="resize-upload" type="file" className="sr-only" onChange={handleFileChange} disabled={disabled} accept="image/png, image/jpeg, image/webp" />
    </div>
  );
};

const ResizePage: React.FC = () => {
  const { showToast, addToHistory } = useAppContext();
  const [file, setFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [originalWidth, setOriginalWidth] = useState(0);
  const [originalHeight, setOriginalHeight] = useState(0);
  const [width, setWidth] = useState<number | string>('');
  const [height, setHeight] = useState<number | string>('');
  const [aspectRatio, setAspectRatio] = useState(1);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [isResizing, setIsResizing] = useState(false);
  const [resizedResult, setResizedResult] = useState<{ blob: Blob; fileName: string } | null>(null);

  const handleReset = useCallback(() => {
    setFile(null);
    setUploadingFile(null);
    setImageSrc(null);
    setResizedResult(null);
    setIsResizing(false);
    setOriginalWidth(0);
    setOriginalHeight(0);
    setWidth('');
    setHeight('');
  }, []);

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) {
      showToast('Only image files are supported for resizing.', 'error');
      return;
    }
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      showToast(`File size exceeds limit of ${formatBytes(MAX_FILE_SIZE_BYTES)}.`, 'error');
      return;
    }
    handleReset();
    setUploadingFile(selectedFile);
  }, [showToast, handleReset]);

  const handleUploadComplete = useCallback(() => {
    if (!uploadingFile) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setFile(uploadingFile);
        setImageSrc(e.target?.result as string);
        setOriginalWidth(img.naturalWidth);
        setOriginalHeight(img.naturalHeight);
        setWidth(img.naturalWidth);
        setHeight(img.naturalHeight);
        setAspectRatio(img.naturalWidth / img.naturalHeight);
        setUploadingFile(null);
        showToast('Image loaded. Set new dimensions.', 'success');
      };
      img.onerror = () => { showToast('Could not load the image.', 'error'); handleReset(); };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => { showToast('Failed to read the file.', 'error'); handleReset(); };
    reader.readAsDataURL(uploadingFile);
  }, [uploadingFile, showToast, handleReset]);

  const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newWidth = e.target.value === '' ? '' : parseInt(e.target.value, 10);
    setWidth(newWidth);
    if (maintainAspectRatio && newWidth !== '' && !isNaN(newWidth)) {
      setHeight(Math.round(newWidth / aspectRatio));
    }
  };

  const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newHeight = e.target.value === '' ? '' : parseInt(e.target.value, 10);
    setHeight(newHeight);
    if (maintainAspectRatio && newHeight !== '' && !isNaN(newHeight)) {
      setWidth(Math.round(newHeight * aspectRatio));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setWidth(w);
    setHeight(h);
    setMaintainAspectRatio(false);
  };

  const handleResize = async () => {
    if (!file || width === '' || height === '' || isNaN(Number(width)) || isNaN(Number(height)) || Number(width) <= 0 || Number(height) <= 0) {
      showToast('Please enter valid width and height.', 'error');
      return;
    }
    setIsResizing(true);
    setResizedResult(null);
    try {
      const blob = await resizeImage(file, Number(width), Number(height));
      const extension = file.name.split('.').pop();
      const baseName = file.name.substring(0, file.name.lastIndexOf('.'));
      const newFileName = `${baseName}-${width}x${height}.${extension}`;
      setResizedResult({ blob, fileName: newFileName });
      
      addToHistory({
        fileName: file.name,
        fromFormat: `${originalWidth}x${originalHeight}`,
        toFormat: `${width}x${height}`,
        fileUrl: URL.createObjectURL(blob),
        fileSize: blob.size,
        toolId: 'resizer'
      });
      
      showToast('Image resized successfully!', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Resizing failed';
      showToast(message, 'error');
    } finally {
      setIsResizing(false);
    }
  };

  return (
    <ToolPageLayout 
      title="Image Resizer" 
      description="Change image dimensions precisely. Use presets or enter custom sizes." 
      iconName="ArrowsPointingOutIcon" 
      color="blue"
      historyToolId="resizer"
    >
      <style>{`
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>

      {/* Main Card */}
      <div className="glass rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-black/20 p-6 md:p-8 space-y-6">
        {!file && !uploadingFile && (
          <FileUploader onFileSelect={handleFileSelect} disabled={isResizing} />
        )}
        
        {uploadingFile && (
          <FileUploadProgress fileName={uploadingFile.name} onComplete={handleUploadComplete} />
        )}

        {file && !uploadingFile && (
          <div className="space-y-6 animate-fade-in">
            {/* Image preview + info */}
            <div className="glass rounded-xl p-4 flex flex-col items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageSrc ?? ''} alt="Preview" className="max-w-full max-h-48 rounded-lg shadow-sm" />
              <div className="text-center">
                <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {originalWidth} × {originalHeight}px • {formatBytes(file.size)}
                </p>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Quick Presets</p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map(p => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p.w, p.h)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-primary-500/10 hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all active:scale-95"
                  >
                    {p.label} <span className="text-slate-400 dark:text-slate-600 ml-0.5">{p.w}×{p.h}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dimension Inputs */}
            <div className="flex items-end justify-center gap-3">
              <div className="flex-1 max-w-[160px]">
                <label htmlFor="width" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">Width</label>
                <div className="relative">
                  <input type="number" id="width" value={width} onChange={handleWidthChange} disabled={isResizing}
                    className="w-full p-3 border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-center text-xl font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all pr-10"
                    placeholder="1920"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">px</span>
                </div>
              </div>

              <button
                onClick={() => setMaintainAspectRatio(!maintainAspectRatio)}
                className={`p-3 mb-0.5 rounded-xl transition-all duration-200 hover:scale-110 active:scale-100 ${
                  maintainAspectRatio 
                    ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
                aria-label="Toggle aspect ratio lock"
                title={maintainAspectRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
              >
                {maintainAspectRatio ? <LockClosedIcon className="w-5 h-5"/> : <LockOpenIcon className="w-5 h-5"/>}
              </button>

              <div className="flex-1 max-w-[160px]">
                <label htmlFor="height" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 text-center">Height</label>
                <div className="relative">
                  <input type="number" id="height" value={height} onChange={handleHeightChange} disabled={isResizing}
                    className="w-full p-3 border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-center text-xl font-bold text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all pr-10"
                    placeholder="1080"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">px</span>
                </div>
              </div>
            </div>

            {/* Result */}
            {resizedResult && (
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border border-emerald-200/60 dark:border-emerald-800/40 p-5 text-center animate-bounce-in space-y-2">
                <h3 className="text-base font-bold text-emerald-800 dark:text-emerald-200">Resized!</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-300">
                  New size: <span className="font-bold">{formatBytes(resizedResult.blob.size)}</span>
                </p>
                <a
                  href={URL.createObjectURL(resizedResult.blob)}
                  download={resizedResult.fileName}
                  className="inline-flex items-center gap-2 px-6 py-2.5 mt-1 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-100"
                >
                  <DownloadIcon className="w-4 h-4"/>Download
                </a>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={handleResize} disabled={isResizing || !file}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 shadow-lg shadow-primary-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all hover:scale-[1.02] active:scale-100 disabled:scale-100"
              >
                {isResizing ? (
                  <><ArrowPathIcon className="w-4 h-4 animate-spin" /><span>Resizing...</span></>
                ) : (
                  <><ArrowsPointingOutIcon className="w-4 h-4" /><span>Resize</span></>
                )}
              </button>
              <button onClick={handleReset}
                className="px-5 py-3 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
              >
                {resizedResult ? 'Start Over' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default ResizePage;
