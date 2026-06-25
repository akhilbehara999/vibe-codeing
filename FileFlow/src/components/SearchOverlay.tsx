'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ALL_TOOLS, TOOL_COLOR_MAP } from '../data/toolRegistry';
import { SearchIcon, XMarkIcon } from './Icons';
import * as Icons from './Icons';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    if (!query.trim()) return ALL_TOOLS.slice(0, 8);
    const q = query.toLowerCase();
    return ALL_TOOLS.filter(
      tool =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags.some(tag => tag.includes(q))
    );
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (path: string) => {
    router.push(path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex].path);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] md:pt-[15vh] animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg mx-4 glass rounded-2xl shadow-2xl shadow-black/20 overflow-hidden animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200/60 dark:border-slate-700/40">
          <SearchIcon className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-slate-800 dark:text-slate-100 text-base font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
            placeholder="Search tools..."
          />
          <div className="flex items-center gap-1.5">
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
              ESC
            </kbd>
            <button onClick={onClose} className="md:hidden p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <XMarkIcon className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {results.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-slate-400 dark:text-slate-500">
              No tools found for "{query}"
            </div>
          ) : (
            results.map((tool, i) => {
              const colors = TOOL_COLOR_MAP[tool.color];
              const Icon = (Icons as Record<string, React.FC<{ className?: string }>>)[tool.iconName] || Icons.ConvertIcon;
              return (
                <button
                  key={tool.id}
                  onClick={() => handleSelect(tool.path)}
                  className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-colors duration-100 ${
                    i === selectedIndex
                      ? 'bg-primary-500/10 dark:bg-primary-500/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className={`p-2 rounded-xl bg-gradient-to-br ${colors.gradient} flex-shrink-0`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{tool.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{tool.shortDesc}</p>
                  </div>
                  {tool.isNew && (
                    <span className="px-1.5 py-0.5 text-[9px] font-bold text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30 rounded-full">
                      NEW
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer hint */}
        <div className="hidden md:flex items-center gap-4 px-5 py-2.5 border-t border-slate-200/60 dark:border-slate-700/40 text-[10px] text-slate-400 dark:text-slate-500">
          <span><kbd className="font-semibold">↑↓</kbd> navigate</span>
          <span><kbd className="font-semibold">↵</kbd> select</span>
          <span><kbd className="font-semibold">esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;
