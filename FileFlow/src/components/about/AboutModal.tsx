import { useState, useEffect } from 'react';
import {
  X,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  Crop,
  FileArchive,
  ArrowLeftRight,
  Lock,
  Layers,
  Heart,
  Globe,
  CheckCircle2,
} from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface FeatureInfo {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconBg: string;
  whyUseful: string;
  howItWorks: string;
  highlights: string[];
}

export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const [openAccordion, setOpenAccordion] = useState<string | null>('converter');

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const features: FeatureInfo[] = [
    {
      id: 'converter',
      title: 'In-Browser File Converter',
      subtitle: 'Universal client-side document & media translation',
      icon: <ArrowLeftRight className="w-5 h-5 text-indigo-400" />,
      iconBg: 'bg-indigo-500/10 border-indigo-500/20',
      whyUseful:
        'Converts PDF documents, images (PNG, JPG, WebP), Excel spreadsheets (XLSX, XLS), CSV tables, and formatted text/markdown without upload queues, rate limits, or server bottlenecks.',
      howItWorks:
        'Leverages WebAssembly-compiled libraries (PDF.js, SheetJS, jsPDF, Marked) and DOM sanitizers directly inside the browser thread. Files are read as binary ArrayBuffers and transformed locally into target formats.',
      highlights: [
        'Multi-sheet Excel & CSV with cell data preservation',
        'PDF to page images with selectable DPI (96 to 300 DPI)',
        'Markdown & HTML to styled PDF with custom styling',
        'Automatic MIME detection with magic-number validation',
      ],
    },
    {
      id: 'compressor',
      title: 'Smart File Compressor',
      subtitle: 'Dynamic size optimization with live MB projections',
      icon: <FileArchive className="w-5 h-5 text-emerald-400" />,
      iconBg: 'bg-emerald-500/10 border-emerald-500/20',
      whyUseful:
        'Shrinks large PNG, JPG, WebP images and multi-page PDFs to save storage space and bandwidth while maintaining high visual clarity.',
      howItWorks:
        'Uses HTML5 OffscreenCanvas DCT/WebP encoders and PDF page rasterization with custom quality compression matrices. As you drag the compression slider, it computes real-time estimated download size in MB.',
      highlights: [
        'Real-time live projected download size in MB',
        'Instant post-compression visual preview for PNG/JPG/WebP',
        'PDF optimization with page-by-page raster compression',
        'Dedicated re-upload button for rapid file swapping',
      ],
    },
    {
      id: 'resizer',
      title: 'Pixel-Perfect Image Resizer',
      subtitle: 'Bicubic dimension scaling with locked aspect ratios',
      icon: <Crop className="w-5 h-5 text-purple-400" />,
      iconBg: 'bg-purple-500/10 border-purple-500/20',
      whyUseful:
        'Resizes photos, social media graphics, and wallpapers to exact pixel dimensions or standard resolution presets (1080p, 720p, 50%, etc.) without distortion.',
      howItWorks:
        'Draws bitmap pixels onto an OffscreenCanvas with bicubic resampling filters. Automatically calculates proportional height/width when aspect ratio lock is enabled.',
      highlights: [
        'Quick presets: 25%, 50%, 75%, 100%, 1080p, 720p',
        'Format transcode (PNG, JPG, WebP) during resize',
        'State-locking control protection once resized',
        'Instant visual preview with resolution and size indicators',
      ],
    },
    {
      id: 'batch',
      title: 'Batch Processing & ZIP Engine',
      subtitle: 'Multi-file parallel processing and client archiving',
      icon: <Layers className="w-5 h-5 text-amber-400" />,
      iconBg: 'bg-amber-500/10 border-amber-500/20',
      whyUseful:
        'Allows dropping multiple files simultaneously to convert them all to a common format in one click and download as a neat ZIP archive.',
      howItWorks:
        'Processes queued files asynchronously in client memory using JSZip, generating the final archive as an in-memory binary Blob ready for instant download.',
      highlights: [
        'Bulk conversion queue with per-file progress tracking',
        '1-click ZIP archive packaging and download',
        'In-memory ZIP archive browser and selective extractor',
        'Zero file limits and zero cloud uploads',
      ],
    },
    {
      id: 'privacy',
      title: '100% On-Device Privacy Architecture',
      subtitle: 'Zero servers, zero tracking, zero API keys',
      icon: <Lock className="w-5 h-5 text-sky-400" />,
      iconBg: 'bg-sky-500/10 border-sky-500/20',
      whyUseful:
        'Protects sensitive business contracts, financial statements, personal ID photos, and private spreadsheets from third-party server exposure, data harvesting, or cloud leaks.',
      howItWorks:
        'Operates entirely in isolated client sandbox memory using Web APIs (FileReader, OffscreenCanvas, Web Workers). No network packets containing user files are ever transmitted.',
      highlights: [
        'Zero backend dependencies — runs even offline',
        'No account creation or API keys required',
        'Automatic memory cleanup and garbage collection',
        'Verified client-side execution on all modern browsers',
      ],
    },
  ];

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-2xl bg-[#0E131F] border border-[#1E293B] rounded-2xl sm:rounded-3xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col max-h-[90vh] z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#1A2333] flex items-center justify-between bg-[#141C2E]/70 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/25 shrink-0">
              F
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">About FileFlow</h2>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] font-semibold">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-slate-400">100% In-Browser Privacy-First File Toolkit</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
            aria-label="Close about dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Quick Intro Banner */}
          <div className="p-4 rounded-2xl bg-[#141C2E] border border-[#1E293B] space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>True Zero-Knowledge Architecture</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              FileFlow converts, compresses, and resizes files entirely inside your browser memory.
              No files are ever uploaded to any server, database, or third-party cloud.
            </p>
          </div>

          {/* Features Accordion List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Feature Breakdown & Architecture
              </h3>
              <span className="text-[11px] text-slate-500">Click any feature to explore</span>
            </div>

            <div className="space-y-2.5">
              {features.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? 'border-indigo-500/40 bg-[#141C2E] shadow-lg shadow-indigo-950/30'
                        : 'border-[#1A2338] bg-[#0E1524] hover:border-[#243048] hover:bg-[#121B2D]'
                    }`}
                  >
                    {/* Accordion Toggle Header */}
                    <button
                      type="button"
                      onClick={() => toggleAccordion(item.id)}
                      className="w-full flex items-center justify-between p-3.5 sm:p-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${item.iconBg}`}
                        >
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="p-1 rounded-lg text-slate-400 shrink-0 ml-2">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-indigo-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500" />
                        )}
                      </div>
                    </button>

                    {/* Collapsible Details Body */}
                    {isOpen && (
                      <div className="px-3.5 sm:px-4 pb-4 pt-1 border-t border-[#1A2338]/80 space-y-3.5 text-xs text-slate-300">
                        {/* Why Useful */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                            Why it's useful
                          </span>
                          <p className="text-slate-300 leading-relaxed">{item.whyUseful}</p>
                        </div>

                        {/* How it works */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                            How it works under the hood
                          </span>
                          <p className="text-slate-300 leading-relaxed font-sans">{item.howItWorks}</p>
                        </div>

                        {/* Key Highlights */}
                        <div className="pt-2 border-t border-[#1E293B]/70 space-y-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Key Capabilities
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {item.highlights.map((highlight, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                <span>{highlight}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Creator & Portfolio Section */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-[#141C2E] to-purple-950/30 border border-indigo-500/25 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
                  <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                  <span>Created with passion by Akhil Behara</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Crafted for high performance, absolute privacy, and seamless browser-native media processing.
                </p>
              </div>

              {/* Portfolio Link Button */}
              <a
                href="https://akhil-portfolio-rho.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.98] shrink-0"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Visit Portfolio</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Direct URL verification */}
            <div className="pt-2 border-t border-[#1E293B]/70 flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-2">
              <span className="font-mono text-indigo-300/80">https://akhil-portfolio-rho.vercel.app/</span>
              <span className="text-slate-500 font-mono">React 19 • TypeScript • Tailwind</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 border-t border-[#1A2333] bg-[#0B0F17] flex items-center justify-between px-4 sm:px-6">
          <span className="text-[11px] text-slate-500 font-mono">
            FileFlow • Open In-Browser Media Suite
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#141C2E] hover:bg-[#1E293B] text-slate-300 text-xs font-medium transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
