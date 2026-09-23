import { useState, useCallback, useRef, useEffect } from 'react';
import { Sidebar, type NavTab } from './components/layout/Sidebar';
import { FileDropZone } from './components/uploader/FileDropZone';
import { FileCard } from './components/file-card/FileCard';
import { FormatSelector } from './components/format-selector/FormatSelector';
import { ImageOptions } from './components/conversion-options/ImageOptions';
import { PdfOptions } from './components/conversion-options/PdfOptions';
import { SpreadsheetOptions } from './components/conversion-options/SpreadsheetOptions';
import { TextOptions } from './components/conversion-options/TextOptions';
import { ZipBrowser } from './components/conversion-options/ZipBrowser';
import { ConversionProgress } from './components/conversion-progress/ConversionProgress';
import { ResultView } from './components/result-view/ResultView';
import { BatchConverter } from './components/batch/BatchConverter';
import { FileCompressor } from './components/compressor/FileCompressor';
import { ImageResizer } from './components/resizer/ImageResizer';
import { AboutModal } from './components/about/AboutModal';
import { detectFile } from './detection/file-detector';
import { getAvailableConversions } from './registry/conversion-registry';
import { getConverter } from './converters';
import { getRecentFiles, saveRecentFile, clearRecentFiles, type RecentItem } from './utils/recent-history';
import type { DetectedFile, FileFormat } from './types/file';
import type {
  ConversionOptions as ConversionOptionsType,
  ConversionProgress as ConversionProgressType,
  ConversionResult,
  ConversionState,
} from './types/conversion';
import {
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Menu,
  X,
  ArrowLeftRight,
  FileArchive,
  Crop,
  ChevronRight,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('converter');
  const [state, setState] = useState<ConversionState | 'batch'>('idle');
  const [detectedFile, setDetectedFile] = useState<DetectedFile | null>(null);
  const [batchFiles, setBatchFiles] = useState<DetectedFile[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<FileFormat | null>(null);
  const [options, setOptions] = useState<ConversionOptionsType>({});
  const [progress, setProgress] = useState<ConversionProgressType>({ percent: 0, stage: '' });
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [recentFiles, setRecentFiles] = useState<RecentItem[]>([]);

  const abortRef = useRef<boolean>(false);

  useEffect(() => {
    setRecentFiles(getRecentFiles());
  }, []);

  const handleReset = useCallback(() => {
    setState('idle');
    setDetectedFile(null);
    setBatchFiles([]);
    setSelectedFormat(null);
    setOptions({});
    setProgress({ percent: 0, stage: '' });
    setResult(null);
    setErrorMessage(null);
    abortRef.current = false;
  }, []);

  const handleClearRecent = useCallback(() => {
    clearRecentFiles();
    setRecentFiles([]);
  }, []);

  const handleAddRecent = useCallback((item: { name: string; size: number; format: string }) => {
    const updated = saveRecentFile(item);
    setRecentFiles(updated);
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;
    setErrorMessage(null);

    if (files.length === 1) {
      const detected = await detectFile(files[0]);
      setDetectedFile(detected);

      if (detected.isValid && detected.format) {
        if (detected.format === 'zip') {
          setState('file_detected');
        } else {
          const targets = getAvailableConversions(detected.format);
          setSelectedFormat(targets.length > 0 ? targets[0] : null);
          setState('file_detected');
        }
      } else {
        setState('file_detected');
      }
    } else {
      const detectedBatch = await Promise.all(files.map((f) => detectFile(f)));
      setBatchFiles(detectedBatch);
      setState('batch');
    }
  };

  const handleStartConversion = async () => {
    if (!detectedFile || !detectedFile.format || !selectedFormat) return;

    const converter = getConverter(detectedFile.format, selectedFormat);
    if (!converter) {
      setErrorMessage(`No converter available for ${detectedFile.format.toUpperCase()} to ${selectedFormat.toUpperCase()}`);
      setState('failed');
      return;
    }

    setState('processing');
    setProgress({ percent: 5, stage: 'Preparing conversion...' });
    abortRef.current = false;

    try {
      const conversionResult = await converter.convert(
        detectedFile.file,
        selectedFormat,
        options,
        (p) => {
          if (!abortRef.current) {
            setProgress(p);
          }
        }
      );

      if (!abortRef.current) {
        setResult(conversionResult);
        setState('completed');

        // Save to recent files history
        handleAddRecent({
          name: conversionResult.filename,
          size: conversionResult.size,
          format: selectedFormat,
        });
      }
    } catch (err: any) {
      if (!abortRef.current) {
        setErrorMessage(err?.message || 'Conversion failed. Please verify your file is valid and try again.');
        setState('failed');
      }
    }
  };

  const handleCancel = () => {
    abortRef.current = true;
    handleReset();
  };

  const availableTargets = detectedFile?.format ? getAvailableConversions(detectedFile.format) : [];
  const isImageTarget = selectedFormat === 'jpg' || selectedFormat === 'png' || selectedFormat === 'webp';
  const isSpreadsheet = detectedFile?.format === 'xlsx' || detectedFile?.format === 'csv';
  const isTextSource = detectedFile?.format === 'txt' || detectedFile?.format === 'md' || detectedFile?.format === 'html';

  const popularConversions = [
    { label: 'PDF → JPG' },
    { label: 'PDF → DOCX' },
    { label: 'JPG → PNG' },
    { label: 'XLSX → PDF' },
    { label: 'TXT → PDF' },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-indigo-500/30 selection:text-white">
      {/* LEFT COLUMN: Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          handleReset();
        }}
        recentFiles={recentFiles}
        onClearRecent={handleClearRecent}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAbout={() => setAboutOpen(true)}
      />

      {/* Backdrop for mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* RIGHT COLUMN: Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-8 sm:pb-10">
        {/* Top Navbar */}
        <header className="h-14 sm:h-16 border-b border-[#1A2333] px-3.5 sm:px-6 md:px-8 flex items-center justify-between bg-[#0B0F17]/90 backdrop-blur-md sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#141C2E] md:hidden transition-colors cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo on mobile header */}
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-indigo-500/20">
                F
              </div>
              <span className="font-bold text-sm text-white tracking-tight">FileFlow</span>
            </div>

            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:inline">
              FileFlow Workspace
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Info (i) About button */}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#141C2E] hover:bg-[#1A253D] border border-[#1E293B] hover:border-indigo-500/50 text-slate-300 hover:text-white text-[11px] sm:text-xs font-medium transition-all cursor-pointer group shadow-sm"
              title="About FileFlow, Features & Creator"
              aria-label="About FileFlow"
            >
              <div className="w-4 h-4 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-serif italic font-bold text-[11px] group-hover:scale-110 transition-transform">
                i
              </div>
              <span className="hidden sm:inline">About</span>
            </button>

            {/* Privacy Badge */}
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-[#141C2E] border border-[#1E293B] text-slate-300 text-[11px] sm:text-xs">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">Files stay on your device</span>
              <span className="sm:hidden font-medium text-emerald-400">On Device</span>
            </div>
          </div>
        </header>

        {/* Main Work Area */}
        <main className="flex-1 px-3.5 sm:px-6 md:px-8 py-5 sm:py-8 md:py-10 max-w-4xl lg:max-w-5xl w-full mx-auto flex flex-col justify-center">
          {/* TAB 1: FILE CONVERTER */}
          {activeTab === 'converter' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Hero Banner when Idle */}
              {state === 'idle' && (
                <div className="text-center space-y-2.5 sm:space-y-3">
                  <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full bg-[#141C2E] border border-[#1E293B] text-slate-300 text-[11px] sm:text-xs font-medium shadow-sm">
                    <span className="text-sky-400">⚡ Fast</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-emerald-400">🛡 Secure</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-indigo-400">🔒 Private</span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                    Your All-in-One{' '}
                    <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 text-transparent bg-clip-text">
                      File Toolkit
                    </span>
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-400 max-w-md sm:max-w-lg mx-auto leading-relaxed px-2">
                    Convert, compress and resize your files directly in your browser. No uploads. No tracking. No limits.
                  </p>
                </div>
              )}

              {/* State: Idle -> DropZone + Popular Shortcuts + Tool Cards */}
              {state === 'idle' && (
                <div className="space-y-6 sm:space-y-8">
                  <FileDropZone onFileSelect={handleFilesSelected} />

                  {/* Popular Conversions */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-2.5 text-xs text-slate-400">
                    <span className="text-slate-500 font-medium text-[10px] sm:text-[11px] uppercase tracking-wider">
                      Popular Conversions:
                    </span>
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                      {popularConversions.map((pop) => (
                        <span
                          key={pop.label}
                          className="px-2.5 sm:px-3 py-1 rounded-xl bg-[#141C2E] border border-[#1E293B] text-slate-300 font-mono text-[10px] sm:text-[11px] hover:border-indigo-500/50 hover:text-white transition-colors cursor-default"
                        >
                          {pop.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mobile stacked tool rows (matching user mobile reference) */}
                  <div className="space-y-2.5 sm:hidden pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('converter')}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-indigo-500/30 bg-[#141C2E] text-left transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
                          <ArrowLeftRight className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-xs font-bold text-white">File Converter</h2>
                          <p className="text-[11px] text-slate-400">Convert between different file formats</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('compressor')}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[#1E293B] bg-[#141C2E] text-left transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                          <FileArchive className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-xs font-bold text-white">File Compressor</h2>
                          <p className="text-[11px] text-slate-400">Reduce file size without losing quality</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('resizer')}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-[#1E293B] bg-[#141C2E] text-left transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/20 flex items-center justify-center">
                          <Crop className="w-4 h-4" />
                        </div>
                        <div>
                          <h2 className="text-xs font-bold text-white">Image Resizer</h2>
                          <p className="text-[11px] text-slate-400">Resize images to preferred dimensions</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>

                  {/* Tablet/Desktop tool grid cards */}
                  <div className="hidden sm:grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('converter')}
                      className="p-4 sm:p-5 rounded-2xl border border-indigo-500/30 bg-[#141C2E] hover:bg-[#18233A] text-left space-y-2 transition-all group shadow-lg shadow-indigo-950/20"
                    >
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <ArrowLeftRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <h2 className="text-xs sm:text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                        File Converter
                      </h2>
                      <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">
                        Convert between PDF, Images, Excel, CSV, Word, and text formats.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('compressor')}
                      className="p-4 sm:p-5 rounded-2xl border border-[#1E293B] hover:border-emerald-500/40 bg-[#141C2E] hover:bg-[#18233A] text-left space-y-2 transition-all group"
                    >
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <FileArchive className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <h2 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        File Compressor
                      </h2>
                      <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">
                        Reduce file size of images and PDFs without sacrificing quality.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('resizer')}
                      className="col-span-2 md:col-span-1 p-4 sm:p-5 rounded-2xl border border-[#1E293B] hover:border-purple-500/40 bg-[#141C2E] hover:bg-[#18233A] text-left space-y-2 transition-all group"
                    >
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Crop className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <h2 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                        Image Resizer
                      </h2>
                      <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">
                        Scale images to custom pixel dimensions with aspect ratio locking.
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* State: Batch Mode */}
              {state === 'batch' && (
                <BatchConverter files={batchFiles} onReset={handleReset} />
              )}

              {/* State: File Detected / Configuration */}
              {(state === 'file_detected' || state === 'conversion_selected' || state === 'options') && detectedFile && (
                <div className="space-y-4 sm:space-y-6 max-w-2xl mx-auto w-full">
                  <FileCard detectedFile={detectedFile} onRemove={handleReset} />

                  {/* ZIP files handling */}
                  {detectedFile.format === 'zip' && (
                    <ZipBrowser file={detectedFile.file} onReset={handleReset} />
                  )}

                  {/* Non-ZIP conversion flow */}
                  {detectedFile.format !== 'zip' && detectedFile.isValid && (
                    <div className="rounded-2xl sm:rounded-3xl border border-[#1E293B] bg-[#141C2E] p-4 sm:p-6 md:p-7 shadow-xl shadow-black/40 space-y-5 sm:space-y-6">
                      {availableTargets.length > 0 ? (
                        <>
                          <FormatSelector
                            targets={availableTargets}
                            selected={selectedFormat}
                            onSelect={(fmt) => setSelectedFormat(fmt)}
                          />

                          {/* Options per target/source format */}
                          {selectedFormat && (
                            <div className="pt-3 sm:pt-4 border-t border-[#1E293B]">
                              {detectedFile.format && ['jpg', 'png', 'webp'].includes(detectedFile.format) && isImageTarget && (
                                <ImageOptions
                                  targetFormat={selectedFormat}
                                  options={options}
                                  onChange={setOptions}
                                />
                              )}

                              {detectedFile.format === 'pdf' && (
                                <PdfOptions
                                  targetFormat={selectedFormat}
                                  options={options}
                                  onChange={setOptions}
                                />
                              )}

                              {isSpreadsheet && (
                                <SpreadsheetOptions
                                  targetFormat={selectedFormat}
                                  options={options}
                                  onChange={setOptions}
                                />
                              )}

                              {isTextSource && detectedFile.format && (
                                <TextOptions
                                  sourceFormat={detectedFile.format}
                                  targetFormat={selectedFormat}
                                />
                              )}
                            </div>
                          )}

                          {/* Convert CTA button */}
                          <div className="pt-4 sm:pt-5 border-t border-[#1E293B] flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={handleReset}
                              className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-colors text-center cursor-pointer"
                            >
                              Cancel
                            </button>

                            <button
                              type="button"
                              disabled={!selectedFormat}
                              onClick={handleStartConversion}
                              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50 active:scale-[0.98] cursor-pointer"
                            >
                              <span>Convert to {selectedFormat?.toUpperCase()}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="p-4 rounded-2xl bg-[#0E1524] text-center space-y-2">
                          <p className="text-xs text-slate-300">
                            No client-side conversion target is supported for {detectedFile.format?.toUpperCase()}.
                          </p>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="text-xs text-indigo-400 hover:underline font-medium"
                          >
                            Choose another file
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* State: Processing */}
              {state === 'processing' && detectedFile && (
                <div className="max-w-2xl mx-auto w-full">
                  <ConversionProgress
                    progress={progress}
                    filename={detectedFile.name}
                    onCancel={handleCancel}
                  />
                </div>
              )}

              {/* State: Completed */}
              {state === 'completed' && result && (
                <div className="max-w-2xl mx-auto w-full">
                  <ResultView
                    result={result}
                    originalFile={detectedFile}
                    onReset={handleReset}
                  />
                </div>
              )}

              {/* State: Failed / Error */}
              {state === 'failed' && (
                <div className="max-w-2xl mx-auto w-full rounded-2xl sm:rounded-3xl border border-red-500/30 bg-[#141C2E] p-5 sm:p-7 shadow-xl shadow-black/40 space-y-4">
                  <div className="flex items-start gap-3 sm:gap-3.5">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-white">Conversion Failed</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {errorMessage || 'An error occurred during local conversion. Please ensure the file is not corrupted or password-protected.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 flex flex-col sm:flex-row justify-end gap-2.5 border-t border-[#1E293B]">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-[#0E1524] transition-colors text-center cursor-pointer"
                    >
                      Choose Another File
                    </button>
                    <button
                      type="button"
                      onClick={handleStartConversion}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 transition-all text-center cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Try Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: FILE COMPRESSOR */}
          {activeTab === 'compressor' && (
            <FileCompressor onRecentAdd={handleAddRecent} />
          )}

          {/* TAB 3: IMAGE RESIZER */}
          {activeTab === 'resizer' && (
            <ImageResizer onRecentAdd={handleAddRecent} />
          )}
        </main>
      </div>

      {/* About & Feature Breakdown Modal with Creator Portfolio */}
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
