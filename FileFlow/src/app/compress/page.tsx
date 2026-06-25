'use client';

import React, { useState, useCallback } from 'react';
import { formatBytes } from '../../utils/fileUtils';
import { useAppContext } from '../../context/AppContext';
import { compressFile } from '../../services/compressionService';
import { DownloadIcon, ArrowPathIcon, CompressIcon, PhotoIcon } from '../../components/Icons';
import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '../../constants';
import FileUploadProgress from '../../components/FileUploadProgress';
import ToolPageLayout from '../../components/ToolPageLayout';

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
      onClick={() => !disabled && document.getElementById('compress-upload')?.click()}
      className={`relative rounded-2xl p-10 text-center transition-all duration-300 group cursor-pointer ${
        disabled ? 'cursor-not-allowed opacity-60' :
        isDragging 
          ? 'bg-primary-500/5 dark:bg-primary-500/10 border-2 border-dashed border-primary-500 scale-[1.02]' 
          : 'border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 group-hover:bg-primary-500/10 transition-all duration-300 group-hover:scale-105">
          <PhotoIcon className="w-8 h-8 text-slate-400 dark:text-slate-500 group-hover:text-primary-500 transition-colors" />
        </div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Drop an image or <span className="text-primary-600 dark:text-primary-400">browse</span>
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">PNG, JPEG, WEBP • Max {MAX_FILE_SIZE_MB}MB</p>
        </div>
      </div>
      <input id="compress-upload" type="file" className="sr-only" onChange={handleFileChange} disabled={disabled} accept="image/png,image/jpeg,image/webp" />
    </div>
  );
};

const CompressPage: React.FC = () => {
  const { showToast, addToHistory } = useAppContext();
  const [file, setFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(75);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedResult, setCompressedResult] = useState<{ blob: Blob; fileName: string } | null>(null);

  const handleReset = useCallback(() => {
    setFile(null);
    setUploadingFile(null);
    setCompressedResult(null);
    setQuality(75);
    setIsCompressing(false);
  }, []);

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.type.startsWith('image/')) {
      showToast('Only image files are supported for compression.', 'error');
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
    setFile(uploadingFile);
    setUploadingFile(null);
    showToast('Image loaded. Adjust quality and compress.', 'success');
  }, [uploadingFile, showToast]);

  const handleCompress = async () => {
    if (!file) return;
    setIsCompressing(true);
    setCompressedResult(null);
    try {
      const result = await compressFile(file, { quality }, () => {});
      setCompressedResult(result);
      
      addToHistory({
        fileName: file.name,
        fromFormat: 'original',
        toFormat: `q-${quality}`,
        fileUrl: URL.createObjectURL(result.blob),
        fileSize: result.blob.size,
        toolId: 'compressor'
      });

      showToast('Compression successful!', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Compression failed';
      showToast(message, 'error');
    } finally {
      setIsCompressing(false);
    }
  };

  const reductionPercentage = file && compressedResult 
    ? Math.max(0, ((file.size - compressedResult.blob.size) / file.size) * 100).toFixed(1) 
    : '0';

  const qualityLabel = quality > 80 ? 'High Quality' : quality > 40 ? 'Balanced' : 'Maximum Compression';

  return (
    <ToolPageLayout 
      title="Image Compressor" 
      description="Reduce image file sizes while maintaining visual quality." 
      iconName="CompressIcon" 
      color="indigo"
      historyToolId="compressor"
    >
      {/* Main Card */}
      <div className="glass rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-black/20 p-6 md:p-8 space-y-6">
        {/* Upload */}
        {!file && !uploadingFile && (
          <FileUploader onFileSelect={handleFileSelect} disabled={isCompressing} />
        )}
        
        {uploadingFile && (
          <FileUploadProgress fileName={uploadingFile.name} onComplete={handleUploadComplete} />
        )}

        {/* Compression Controls */}
        {file && !uploadingFile && (
          <div className="space-y-6 animate-fade-in">
            {/* File info */}
            <div className="glass rounded-xl p-4 text-center">
              <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{file.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Original: {formatBytes(file.size)}
              </p>
            </div>
            
            {/* Quality Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <label htmlFor="quality-slider" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Quality
                </label>
                <div className="text-right">
                  <span className="text-2xl font-bold text-primary-600 dark:text-primary-400 tabular-nums">{quality}</span>
                  <span className="text-xs text-slate-400 ml-1">/ 100</span>
                </div>
              </div>
              <input
                id="quality-slider"
                type="range"
                min="5"
                max="100"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                disabled={isCompressing}
                className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer dark:bg-slate-700 accent-primary-600"
              />
              <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500">
                <span>Smallest size</span>
                <span className="font-medium text-slate-600 dark:text-slate-300">{qualityLabel}</span>
                <span>Best quality</span>
              </div>
            </div>

            {/* Result */}
            {compressedResult && (
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border border-emerald-200/60 dark:border-emerald-800/40 p-5 text-center animate-bounce-in space-y-2">
                <h3 className="text-base font-bold text-emerald-800 dark:text-emerald-200">Compressed!</h3>
                <div className="flex items-center justify-center gap-4 text-sm">
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">New size</p>
                    <p className="font-bold text-emerald-700 dark:text-emerald-300">{formatBytes(compressedResult.blob.size)}</p>
                  </div>
                  <div className="w-px h-8 bg-emerald-200 dark:bg-emerald-800" />
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Saved</p>
                    <p className="font-bold text-emerald-700 dark:text-emerald-300">{reductionPercentage}%</p>
                  </div>
                </div>
                <a
                  href={URL.createObjectURL(compressedResult.blob)}
                  download={compressedResult.fileName}
                  className="inline-flex items-center gap-2 px-6 py-2.5 mt-2 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-100"
                >
                  <DownloadIcon className="w-4 h-4"/>Download
                </a>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button 
                onClick={handleCompress} 
                disabled={isCompressing || !file} 
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 shadow-lg shadow-primary-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all hover:scale-[1.02] active:scale-100 disabled:scale-100"
              >
                {isCompressing ? (
                  <><ArrowPathIcon className="w-4 h-4 animate-spin" /><span>Compressing...</span></>
                ) : (
                  <><CompressIcon className="w-4 h-4" /><span>Compress</span></>
                )}
              </button>
              <button 
                onClick={handleReset} 
                className="px-5 py-3 text-sm font-semibold rounded-xl text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
              >
                {compressedResult ? 'Start Over' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>
    </ToolPageLayout>
  );
};

export default CompressPage;
