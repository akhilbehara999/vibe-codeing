'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TOOL_COLOR_MAP } from '../data/toolRegistry';
import { ToolColor } from '../types';
import * as Icons from './Icons';
import { useAppContext } from '../context/AppContext';

interface ToolPageLayoutProps {
  title: string;
  description: string;
  iconName: string;
  color: ToolColor;
  historyToolId?: 'converter' | 'resizer' | 'compressor';
  children: React.ReactNode;
}

export default function ToolPageLayout({ 
  title, 
  description, 
  iconName, 
  color, 
  historyToolId,
  children 
}: ToolPageLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const colors = TOOL_COLOR_MAP[color];
  const IconComponent = (Icons as Record<string, React.FC<{ className?: string }>>)[iconName] || Icons.ConvertIcon;
  const { setHistoryToolId, setIsHistoryOpen } = useAppContext();

  // Register active tool's history ID with the global context
  useEffect(() => {
    if (historyToolId) {
      setHistoryToolId(historyToolId);
    }
    return () => {
      setHistoryToolId(null);
    };
  }, [historyToolId, setHistoryToolId]);

  // Ensure history drawer is closed on route transition
  useEffect(() => {
    setIsHistoryOpen(false);
  }, [pathname, setIsHistoryOpen]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back + Breadcrumb */}
      {pathname !== '/' && (
        <div className="flex items-center gap-2 text-sm animate-fade-in">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1 text-slate-400 dark:text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
            Home
          </button>
          <span className="text-slate-300 dark:text-slate-600">/</span>
          <span className="text-slate-650 dark:text-slate-300 font-semibold">{title}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
        <div className="flex items-start gap-4">
          <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${colors.gradient} shadow-lg flex-shrink-0`}>
            <IconComponent className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {children}
      </div>
    </div>
  );
}
