'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Tool } from '../types';
import { TOOL_COLOR_MAP } from '../data/toolRegistry';
import { StarIcon, StarSolidIcon } from './Icons';
import * as Icons from './Icons';

interface ToolCardProps {
  tool: Tool;
  isFavorite: boolean;
  usageCount: number;
  onToggleFavorite: (id: string) => void;
  onUse: (id: string) => void;
  index?: number;
}

const ToolCard: React.FC<ToolCardProps> = ({ tool, isFavorite, usageCount, onToggleFavorite, onUse, index = 0 }) => {
  const router = useRouter();
  const colors = TOOL_COLOR_MAP[tool.color];

  // Dynamic icon lookup
  const IconComponent = (Icons as Record<string, React.FC<{ className?: string }>>)[tool.iconName] || Icons.ConvertIcon;

  const handleClick = () => {
    onUse(tool.id);
    router.push(tool.path);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(tool.id);
  };

  return (
    <div
      onClick={handleClick}
      className="group relative flex flex-col h-full bg-m3-level1 rounded-[24px] p-5 cursor-pointer border border-slate-200/50 dark:border-slate-800/50 transition-all duration-300 hover:border-slate-300 dark:hover:border-slate-700 hover:scale-[1.01] hover:shadow-md hover:shadow-primary-500/5 dark:hover:shadow-black/20 active:scale-[0.97] android-native-interactive overflow-hidden"
      style={{ animationDelay: `${index * 40}ms` }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      {/* Monet Tonal hover overlay */}
      <div className="absolute inset-0 bg-primary-600/5 dark:bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Favorite button */}
      <button
        onClick={handleFavorite}
        className="absolute top-3 right-3 p-1.5 rounded-full bg-m3-level2/80 dark:bg-m3-level2/80 hover:bg-m3-level3 dark:hover:bg-m3-level3 text-slate-500 dark:text-slate-400 z-10 transition-transform duration-200 active:scale-90"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        {isFavorite ? (
          <StarSolidIcon className="w-3.5 h-3.5 text-amber-400 animate-scale-in" />
        ) : (
          <StarIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
        )}
      </button>

      {/* New badge */}
      {tool.isNew && (
        <div className="absolute top-3 left-3 px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-white bg-primary-600 dark:bg-primary-500 rounded-full shadow-sm z-10">
          New
        </div>
      )}

      {/* Icon - M3 styled circular container */}
      <div className={`w-12 h-12 flex items-center justify-center shrink-0 rounded-full bg-gradient-to-br ${colors.gradient} shadow-sm mb-3.5 group-hover:scale-105 transition-transform duration-200`}>
        <IconComponent className="w-5 h-5 text-white" />
      </div>

      {/* Content */}
      <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1 leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">{tool.name}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{tool.shortDesc}</p>

      {/* Stats */}
      {usageCount > 0 && (
        <div className="mt-auto pt-3 border-t border-slate-150 dark:border-slate-800/40 flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
          <span className="text-[10px] font-bold uppercase tracking-wider">
            Used {usageCount}×
          </span>
        </div>
      )}
    </div>
  );
};

export default ToolCard;
