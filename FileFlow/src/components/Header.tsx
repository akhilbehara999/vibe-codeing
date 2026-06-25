'use client';

import React from 'react';
import Link from 'next/link';
import { ConvertIcon, SearchIcon, HistoryIcon } from './Icons';
import { useAppContext } from '../context/AppContext';

interface HeaderProps {
  scrolled?: boolean;
  onSearchOpen?: () => void;
}

const Header: React.FC<HeaderProps> = ({ scrolled = false, onSearchOpen }) => {
  const { historyToolId, setIsHistoryOpen } = useAppContext();

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 will-change-[background-color,height,border-color,box-shadow] md:left-20 ${
        scrolled 
          ? 'bg-m3-level2/95 backdrop-blur-md h-14 border-b border-slate-200/50 dark:border-slate-800/50 shadow-sm shadow-slate-100/5 dark:shadow-black/20' 
          : 'bg-transparent h-20 border-b border-transparent'
      }`}
    >
      <div className="h-full px-6 flex items-center justify-between max-w-5xl mx-auto">
        {/* Left-aligned Brand Title */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="p-2 rounded-2xl bg-primary-600/10 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 group-hover:scale-105 active:scale-95 transition-transform duration-200">
            <ConvertIcon className="w-5 h-5" />
          </div>
          <span className={`font-black tracking-tight transition-all duration-300 ease-[var(--md-sys-motion-easing-emphasized)] ${
            scrolled ? 'text-lg text-slate-800 dark:text-slate-200' : 'text-2xl text-slate-900 dark:text-slate-100'
          }`}>
            FileFlow
          </span>
        </Link>

        {/* Right-aligned Actions */}
        <div className="flex items-center gap-2">
          {/* Search Button */}
          {onSearchOpen && (
            <button
              onClick={onSearchOpen}
              className="p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors focus:outline-none android-native-interactive active:scale-95"
              aria-label="Search tools"
            >
              <SearchIcon className="w-5 h-5" />
            </button>
          )}

          {/* History Button (only shown if a historyToolId is set for the active tool) */}
          {historyToolId && (
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="p-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors focus:outline-none android-native-interactive active:scale-95"
              aria-label="View history"
              title="View tool history"
            >
              <HistoryIcon className="w-5 h-5 text-primary-500" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
