'use client';

import React, { useState, useMemo, useCallback } from 'react';
import JSZip from 'jszip';
import { CONVERSION_FORMATS, MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '../constants';
import { FormatOption } from '../types';
import { useAppContext } from '../context/AppContext';
import { convertFile } from '../services/conversionService';
import { formatBytes } from '../utils/fileUtils';
import { getFileFormat } from '../utils/formatUtils';
import { CONVERSION_MAP } from '../conversionMap';
import { UploadIcon, DownloadIcon, ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '../components/Icons';
import FileUploadProgress from '../components/FileUploadProgress';
import ToolPageLayout from '../components/ToolPageLayout';

type ConversionStatus = 'pending' | 'converting' | 'success' | 'error';

interface ConversionProgress {
  status: ConversionStatus;
  progress: number;
  message?: string;
}

const FileUploader: React.FC<{ onFileSelect: (files: FileList) => void; disabled: boolean }> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div
      onDragEnter={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
      onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (!disabled && e.dataTransfer.files?.length) onFileSelect(e.dataTransfer.files); }}
      className={`relative rounded-2xl p-10 text-center transition-all duration-300 group cursor-pointer ${
        disabled ? 'cursor-not-allowed opacity-60' :
        isDragging
          ? 'bg-primary-500/5 dark:bg-primary-500/10 border-2 border-dashed border-primary-500 scale-[1.02] shadow-xl shadow-primary-500/10'
          : 'border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
      }`}
      onClick={() => !disabled && document.getElementById('file-upload-convert')?.click()}
    >
      <div className="flex flex-col items-center gap-3">
        <div className={`p-4 rounded-2xl transition-all duration-300 ${isDragging ? 'bg-primary-500/10 scale-110' : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-primary-500/10 group-hover:scale-105'}`}>
          <UploadIcon className={`w-8 h-8 transition-colors ${isDragging ? 'text-primary-500' : 'text-slate-400 dark:text-slate-500 group-hover:text-primary-500'}`} />
        </div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Drop files here or <span className="text-primary-600 dark:text-primary-400">browse</span>
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Images, PDFs, TXT, CSV • Max {MAX_FILE_SIZE_MB}MB
          </p>
        </div>
      </div>
      <input id="file-upload-convert" type="file" className="sr-only" onChange={(e) => { if (e.target.files?.length) onFileSelect(e.target.files); }} disabled={disabled} multiple />
    </div>
  );
};

const ConfirmationModal: React.FC<{
  fileCount: number; toFormatLabel: string; onConfirm: () => void; onCancel: () => void;
}> = ({ fileCount, toFormatLabel, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in" role="dialog" aria-modal="true">
    <div className="glass rounded-2xl shadow-2xl p-6 w-full max-w-md m-4 animate-scale-in">
      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Confirm Conversion</h2>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
        Convert <span className="font-semibold text-slate-800 dark:text-slate-200">{fileCount} file(s)</span> to <span className="font-bold text-primary-600 dark:text-primary-400">{toFormatLabel}</span>?
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-all active:scale-95">Cancel</button>
        <button onClick={onConfirm} className="px-5 py-2 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 shadow-lg shadow-primary-500/25 transition-all active:scale-95">Convert</button>
      </div>
    </div>
  </div>
);

const ConvertPage: React.FC = () => {
  const { addToHistory, showToast } = useAppContext();
  const [files, setFiles] = useState<File[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState<File[] | null>(null);
  const [fromFormat, setFromFormat] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [singleResultUrl, setSingleResultUrl] = useState<string | null>(null);
  const [singleResultFileName, setSingleResultFileName] = useState<string | null>(null);
  const [conversionProgress, setConversionProgress] = useState<{ [fileName: string]: ConversionProgress }>({});
  const [confirmation, setConfirmation] = useState<{ toFormat: string; label: string } | null>(null);

  const allAvailableFormats = useMemo(() => Object.values(CONVERSION_FORMATS).flatMap(cat => cat.options), []);

  const fromFormatLabel = useMemo(() => {
    if (fromFormat === 'multiple-types') return 'Multiple Types';
    const format = allAvailableFormats.find(f => f.value === fromFormat);
    return format ? format.label : fromFormat.toUpperCase();
  }, [fromFormat, allAvailableFormats]);

  const availableOutputFormats = useMemo(() => {
    if (!fromFormat) return [];
    const getFormat = (value: string) => allAvailableFormats.find(f => f.value === value);
    const targetValues = CONVERSION_MAP[fromFormat] || [];
    return targetValues.filter(v => v !== fromFormat).map(getFormat).filter((f): f is FormatOption => !!f).sort((a, b) => a.label.localeCompare(b.label));
  }, [fromFormat, allAvailableFormats]);

  const handleReset = useCallback(() => {
    setFiles([]); setUploadingFiles(null); setFromFormat(''); setZipUrl(null);
    setSingleResultUrl(null); setSingleResultFileName(null); setConversionProgress({});
    setIsConverting(false); setConfirmation(null);
  }, []);

  const handleFileSelect = useCallback((selectedFiles: FileList) => {
    const filesArray = Array.from(selectedFiles);
    if (filesArray.length === 0) return;
    if (filesArray.reduce((acc, file) => acc + file.size, 0) > MAX_FILE_SIZE_BYTES) {
      showToast(`Total file size exceeds limit of ${formatBytes(MAX_FILE_SIZE_BYTES)}.`, 'error');
      return;
    }
    handleReset();
    setUploadingFiles(filesArray);
  }, [showToast, handleReset]);

  const handleUploadComplete = useCallback(() => {
    if (!uploadingFiles) return;
    const filesArray = uploadingFiles;
    const firstFormat = getFileFormat(filesArray[0]);
    const allSameType = filesArray.length > 1 ? filesArray.every(f => getFileFormat(f) === firstFormat) : true;
    const detectedFormat = allSameType ? firstFormat : 'multiple-types';
    if (!detectedFormat || (allSameType && !Object.keys(CONVERSION_MAP).includes(detectedFormat))) {
      showToast(`Unsupported file type: ${filesArray[0].name}`, 'error');
      handleReset(); return;
    }
    setFiles(filesArray); setFromFormat(detectedFormat); setUploadingFiles(null);
    showToast(`${filesArray.length} file(s) ready for conversion!`);
  }, [uploadingFiles, showToast, handleReset]);

  const updateProgress = (fileName: string, progress: number, status?: ConversionStatus, message?: string) => {
    setConversionProgress(prev => ({
      ...prev,
      [fileName]: { ...prev[fileName], progress, ...(status && { status }), ...(message && { message }) }
    }));
  };

  const handleConvert = async (toFormat: string) => {
    if (files.length === 0 || !fromFormat) return;
    setIsConverting(true); setZipUrl(null); setSingleResultUrl(null); setSingleResultFileName(null);
    const initialProgress = files.reduce((acc, file) => { acc[file.name] = { status: 'pending' as const, progress: 0 }; return acc; }, {} as { [fileName: string]: ConversionProgress });
    setConversionProgress(initialProgress);

    if (toFormat === 'zip') {
      try {
        const zip = new JSZip();
        for (const file of files) { zip.file(file.name, file); updateProgress(file.name, 1, 'success'); }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);
        setZipUrl(url);
        showToast(`${files.length} file(s) zipped successfully!`, 'success');
        addToHistory({ 
          fileName: 'archive.zip', 
          fromFormat: fromFormat === 'multiple-types' ? 'Multiple Files' : fromFormat, 
          toFormat: 'zip', 
          fileUrl: url, 
          fileSize: zipBlob.size,
          toolId: 'converter'
        });
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Zipping failed', 'error');
      }
      setIsConverting(false); return;
    }

    const conversionPromises = files.map(file => {
      updateProgress(file.name, 0, 'converting');
      return convertFile(file, fromFormat, toFormat, p => updateProgress(file.name, p))
        .then(result => { 
          updateProgress(file.name, 1, 'success'); 
          const fileUrl = URL.createObjectURL(result.blob); 
          addToHistory({ 
            fileName: file.name, 
            fromFormat, 
            toFormat, 
            fileUrl, 
            fileSize: result.blob.size,
            toolId: 'converter'
          }); 
          return result; 
        })
        .catch(error => { updateProgress(file.name, 0, 'error', error instanceof Error ? error.message : 'Conversion failed'); return null; });
    });

    const results = (await Promise.all(conversionPromises)).filter(r => r !== null) as { blob: Blob; fileName: string }[];
    if (results.length > 0) {
      if (results.length === 1) {
        setSingleResultUrl(URL.createObjectURL(results[0].blob));
        setSingleResultFileName(results[0].fileName);
      } else {
        const zip = new JSZip();
        results.forEach(r => zip.file(r.fileName, r.blob));
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setZipUrl(URL.createObjectURL(zipBlob));
      }
      showToast(`${results.length} file(s) converted successfully!`, 'success');
    } else {
      showToast('All conversions failed.', 'error');
    }
    setIsConverting(false);
  };

  const formatColors = [
    'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40',
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40',
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40',
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40',
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/40',
    'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-800 hover:bg-pink-100 dark:hover:bg-pink-900/40',
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40',
  ];

  return (
    <ToolPageLayout 
      title="File Converter" 
      description="Convert between images, documents, audio, video and more. Entirely in your browser." 
      iconName="ConvertIcon" 
      color="indigo"
      historyToolId="converter"
    >
      <div className="glass rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-black/20 p-6 md:p-8 space-y-6">
        {files.length === 0 && !uploadingFiles && <FileUploader onFileSelect={handleFileSelect} disabled={isConverting} />}
        {uploadingFiles && (
          <FileUploadProgress
            fileName={uploadingFiles.length > 1 ? `${uploadingFiles.length} files selected` : uploadingFiles[0].name}
            onComplete={handleUploadComplete}
          />
        )}
        {files.length > 0 && !uploadingFiles && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
              {files.map((file, index) => {
                const progressInfo = conversionProgress[file.name];
                return (
                  <div key={file.name} className="glass rounded-xl p-3 animate-slide-up" style={{animationDelay: `${index * 60}ms`}}>
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate pr-4">{file.name}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0 tabular-nums">{formatBytes(file.size)}</p>
                        {progressInfo?.status === 'success' && <CheckCircleIcon className="w-4 h-4 text-emerald-500 animate-bounce-in" />}
                        {progressInfo?.status === 'error' && <XCircleIcon className="w-4 h-4 text-red-500 animate-bounce-in" />}
                        {progressInfo?.status === 'converting' && <ArrowPathIcon className="w-4 h-4 text-primary-500 animate-spin" />}
                      </div>
                    </div>
                    {progressInfo && progressInfo.status !== 'pending' && (
                      <div className="mt-2">
                        <div className="w-full bg-slate-200/60 rounded-full h-1.5 dark:bg-slate-700/60 overflow-hidden">
                          <div className={`h-1.5 rounded-full transition-all duration-300 ease-out ${progressInfo.status === 'success' ? 'bg-emerald-500' : progressInfo.status === 'error' ? 'bg-red-500' : 'bg-primary-500'}`} style={{ width: `${progressInfo.progress * 100}%` }} />
                        </div>
                        {progressInfo.status === 'error' && <p className="text-xs text-red-500 mt-1">{progressInfo.message}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {!isConverting && !(zipUrl || singleResultUrl) && (
              <div className="space-y-3 animate-fade-in-up">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Convert <span className="font-bold text-primary-600 dark:text-primary-400">{fromFormatLabel}</span> to:
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableOutputFormats.length > 0 ? (
                    availableOutputFormats.map((format, index) => (
                      <button key={format.value} onClick={() => setConfirmation({ toFormat: format.value, label: format.label })} className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-100 animate-slide-up ${formatColors[index % formatColors.length]}`} style={{animationDelay: `${index * 40}ms`}}>
                        {format.label}
                      </button>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No conversions available for this file type.</p>
                  )}
                </div>
              </div>
            )}
            <button onClick={handleReset} className="text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">← Start over</button>
          </div>
        )}
        {(zipUrl || singleResultUrl) && (
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-900/20 dark:to-emerald-900/10 border border-emerald-200/60 dark:border-emerald-800/40 p-6 text-center animate-bounce-in space-y-3">
            <div className="inline-flex p-3 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 mb-1">
              <CheckCircleIcon className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-200">Conversion Complete!</h3>
            {zipUrl && (
              <a href={zipUrl} download="fileflow-batch.zip" className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-100">
                <DownloadIcon className="w-4 h-4" />Download All (.zip)
              </a>
            )}
            {singleResultUrl && singleResultFileName && (
              <a href={singleResultUrl} download={singleResultFileName} className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 active:scale-100">
                <DownloadIcon className="w-4 h-4" />Download File
              </a>
            )}
          </div>
        )}
      </div>
      {confirmation && (
        <ConfirmationModal fileCount={files.length} toFormatLabel={confirmation.label} onConfirm={() => { handleConvert(confirmation.toFormat); setConfirmation(null); }} onCancel={() => setConfirmation(null)} />
      )}
    </ToolPageLayout>
  );
};

export default ConvertPage;
