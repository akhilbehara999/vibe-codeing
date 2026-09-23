import {
  ArrowLeftRight,
  FileArchive,
  Crop,
  Clock,
  ShieldCheck,
  FileText,
  Image as ImageIcon,
  Table,
  File,
  Trash2,
  X,
} from 'lucide-react';
import type { RecentItem } from '../../utils/recent-history';
import { formatFileSize } from '../../utils/file-size';

export type NavTab = 'converter' | 'compressor' | 'resizer';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  recentFiles: RecentItem[];
  onClearRecent: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  onOpenAbout?: () => void;
}

export function Sidebar({
  activeTab,
  onTabChange,
  recentFiles,
  onClearRecent,
  isOpenMobile,
  onCloseMobile,
  onOpenAbout,
}: SidebarProps) {
  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <FileText className="w-3.5 h-3.5 text-rose-400" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'webp':
        return <ImageIcon className="w-3.5 h-3.5 text-sky-400" />;
      case 'xlsx':
      case 'csv':
        return <Table className="w-3.5 h-3.5 text-emerald-400" />;
      case 'zip':
        return <FileArchive className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <File className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const navItems = [
    {
      id: 'converter' as NavTab,
      label: 'File Converter',
      icon: <ArrowLeftRight className="w-4 h-4" />,
    },
    {
      id: 'compressor' as NavTab,
      label: 'File Compressor',
      icon: <FileArchive className="w-4 h-4" />,
    },
    {
      id: 'resizer' as NavTab,
      label: 'Image Resizer',
      icon: <Crop className="w-4 h-4" />,
    },
  ];

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] md:w-64 lg:w-72 bg-[#0E131F] border-r border-[#1A2333] flex flex-col justify-between transition-transform duration-300 ease-in-out md:static md:translate-x-0 shadow-2xl md:shadow-none
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
    >
      <div className="flex flex-col flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Brand Header + Mobile Close Button */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-lg shadow-indigo-500/20 shrink-0">
              F
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-white tracking-tight">FileFlow</h1>
              <p className="text-[10px] sm:text-[11px] text-slate-400">Convert • Compress • Resize</p>
            </div>
          </div>

          {/* Close button for mobile drawer */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#141C2E] md:hidden transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="space-y-1.5" aria-label="Main Navigation">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  onCloseMobile?.();
                }}
                className={`
                  w-full flex items-center gap-3 px-3.5 py-3 md:py-2.5 rounded-xl text-xs sm:text-sm md:text-xs font-semibold transition-all duration-200 cursor-pointer
                  ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#141C2E]'
                  }
                `}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Recent Files Section */}
        <div className="pt-3 border-t border-[#1A2333]/80 space-y-3">
          <div className="flex items-center justify-between px-2 text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Recent</span>
            </div>
            {recentFiles.length > 0 && (
              <button
                type="button"
                onClick={onClearRecent}
                className="text-[11px] text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                title="Clear recent history"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {recentFiles.length === 0 ? (
              <p className="px-2 py-3 text-[11px] text-slate-600 italic">No recent conversions</p>
            ) : (
              recentFiles.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-[#141C2E]/60 border border-[#1A2438]/50 text-xs hover:bg-[#182238] transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1 rounded bg-[#0B0F17] shrink-0">
                      {getFormatIcon(item.format)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-slate-200 truncate font-mono text-[11px]">{item.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {formatFileSize(item.size)} • {item.format.toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Privacy Card & About (i) Button */}
      <div className="p-4 border-t border-[#1A2333]/80 space-y-2">
        <button
          type="button"
          onClick={() => {
            onOpenAbout?.();
            onCloseMobile?.();
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#141C2E] hover:bg-[#1A253D] border border-[#1E293B] text-slate-300 hover:text-white transition-all text-xs font-semibold cursor-pointer group shadow-sm"
        >
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="font-serif italic font-bold text-xs">i</span>
            </div>
            <span>About FileFlow</span>
          </div>
          <span className="text-[10px] text-indigo-400 group-hover:translate-x-0.5 transition-transform">→</span>
        </button>

        <div className="p-3 rounded-2xl bg-gradient-to-b from-[#141C2E] to-[#101726] border border-[#1E293B] space-y-1.5 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-400">
            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold text-slate-200">100% Local Processing</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed pl-1">
            Your files never leave your browser memory.
          </p>
        </div>
      </div>
    </aside>
  );
}
