'use client';

import React, { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { formatBytes } from '../utils/fileUtils';
import { DownloadIcon, HistoryIcon, TrashIcon, DocumentIcon, XMarkIcon } from './Icons';

interface ToolHistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  toolId: 'converter' | 'resizer' | 'compressor';
}

const ToolHistoryPanel: React.FC<ToolHistoryPanelProps> = ({ isOpen, onClose, toolId }) => {
  const { history, clearToolHistory } = useAppContext();

  // Prevent background scrolling when panel is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const toolHistory = history.filter(item => {
    if (item.toolId) return item.toolId === toolId;
    return toolId === 'converter'; // Legacy items default to converter
  });

  const handleClear = () => {
    if (clearToolHistory) {
      clearToolHistory(toolId);
    }
  };

  const getToolDisplayName = () => {
    switch (toolId) {
      case 'converter': return 'Converter';
      case 'resizer': return 'Resizer';
      case 'compressor': return 'Compressor';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity animate-fade-in" 
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col h-full shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-primary-400" />
            <h2 className="text-lg font-bold">{getToolDisplayName()} History</h2>
          </div>
          <div className="flex items-center gap-2">
            {toolHistory.length > 0 && (
              <button
                onClick={handleClear}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg text-red-400 bg-red-950/20 hover:bg-red-900/40 transition-colors active:scale-95"
                title="Clear Tool History"
              >
                <TrashIcon className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              aria-label="Close panel"
            >
              <XMarkIcon className="w-5 h-5 text-slate-400 hover:text-slate-200" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {toolHistory.length === 0 ? (
            <div className="text-center py-20 space-y-4">
              <div className="inline-flex p-4 rounded-2xl bg-slate-800">
                <HistoryIcon className="w-10 h-10 text-slate-500" />
              </div>
              <div>
                <p className="font-semibold text-slate-300">No history yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Completed operations for the {getToolDisplayName()} will show up here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {toolHistory.map((item, index) => (
                <div 
                  key={item.id} 
                  className="bg-slate-850 border border-slate-800/80 rounded-xl p-4 flex flex-col gap-3 hover:border-slate-700/80 transition-colors"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* File name & Icon */}
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 rounded-lg bg-primary-500/10 shrink-0 mt-0.5">
                      <DocumentIcon className="w-4 h-4 text-primary-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-slate-200 truncate" title={item.fileName}>
                        {item.fileName}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Formats and size info */}
                  <div className="flex items-center justify-between mt-1 pt-2 border-t border-slate-800/60">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-primary-400 bg-primary-950/30 px-1.5 py-0.5 rounded border border-primary-900/30">
                        {item.fromFormat.toUpperCase()}
                      </span>
                      <span className="text-slate-600 text-xs">→</span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/30 px-1.5 py-0.5 rounded border border-emerald-900/30">
                        {item.toFormat.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500 ml-1.5 tabular-nums">
                        {formatBytes(item.fileSize)}
                      </span>
                    </div>

                    <a
                      href={item.fileUrl}
                      download={item.fileName.replace(/\.[^/.]+$/, "") + '.' + item.toFormat}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg text-white bg-primary-600 hover:bg-primary-500 shadow-md shadow-primary-500/10 active:scale-95 transition-all"
                    >
                      <DownloadIcon className="w-3.5 h-3.5" />
                      Download
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToolHistoryPanel;
