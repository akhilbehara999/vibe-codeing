import { Tool, ToolCategory, ToolColor } from '../types';

export const TOOL_COLOR_MAP: Record<ToolColor, { gradient: string; bg: string; text: string; border: string }> = {
  indigo:  { gradient: 'from-indigo-500 to-indigo-700',   bg: 'bg-indigo-500/10 dark:bg-indigo-500/15',   text: 'text-indigo-600 dark:text-indigo-400',   border: 'border-indigo-200 dark:border-indigo-800/50' },
  violet:  { gradient: 'from-violet-500 to-violet-700',   bg: 'bg-violet-500/10 dark:bg-violet-500/15',   text: 'text-violet-600 dark:text-violet-400',   border: 'border-violet-200 dark:border-violet-800/50' },
  pink:    { gradient: 'from-pink-500 to-pink-700',       bg: 'bg-pink-500/10 dark:bg-pink-500/15',       text: 'text-pink-600 dark:text-pink-400',       border: 'border-pink-200 dark:border-pink-800/50' },
  rose:    { gradient: 'from-rose-500 to-rose-700',       bg: 'bg-rose-500/10 dark:bg-rose-500/15',       text: 'text-rose-600 dark:text-rose-400',       border: 'border-rose-200 dark:border-rose-800/50' },
  orange:  { gradient: 'from-orange-500 to-orange-700',   bg: 'bg-orange-500/10 dark:bg-orange-500/15',   text: 'text-orange-600 dark:text-orange-400',   border: 'border-orange-200 dark:border-orange-800/50' },
  amber:   { gradient: 'from-amber-400 to-amber-600',     bg: 'bg-amber-500/10 dark:bg-amber-500/15',     text: 'text-amber-600 dark:text-amber-400',     border: 'border-amber-200 dark:border-amber-800/50' },
  emerald: { gradient: 'from-emerald-500 to-emerald-700', bg: 'bg-emerald-500/10 dark:bg-emerald-500/15', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800/50' },
  teal:    { gradient: 'from-teal-500 to-teal-700',       bg: 'bg-teal-500/10 dark:bg-teal-500/15',       text: 'text-teal-600 dark:text-teal-400',       border: 'border-teal-200 dark:border-teal-800/50' },
  cyan:    { gradient: 'from-cyan-500 to-cyan-700',       bg: 'bg-cyan-500/10 dark:bg-cyan-500/15',       text: 'text-cyan-600 dark:text-cyan-400',       border: 'border-cyan-200 dark:border-cyan-800/50' },
  sky:     { gradient: 'from-sky-500 to-sky-700',         bg: 'bg-sky-500/10 dark:bg-sky-500/15',         text: 'text-sky-600 dark:text-sky-400',         border: 'border-sky-200 dark:border-sky-800/50' },
  blue:    { gradient: 'from-blue-500 to-blue-700',       bg: 'bg-blue-500/10 dark:bg-blue-500/15',       text: 'text-blue-600 dark:text-blue-400',       border: 'border-blue-200 dark:border-blue-800/50' },
  purple:  { gradient: 'from-purple-500 to-purple-700',   bg: 'bg-purple-500/10 dark:bg-purple-500/15',   text: 'text-purple-600 dark:text-purple-400',   border: 'border-purple-200 dark:border-purple-800/50' },
};

export const ALL_TOOLS: Tool[] = [
  // === CONVERT ===
  {
    id: 'convert',
    name: 'File Converter',
    description: 'Convert between images, documents, audio, video and more formats. Entirely in your browser.',
    shortDesc: 'Images, docs, audio, video',
    path: '/',
    iconName: 'ConvertIcon',
    category: 'convert',
    color: 'indigo',
    tags: ['convert', 'image', 'pdf', 'audio', 'video', 'document'],
  },
  {
    id: 'compress',
    name: 'Image Compressor',
    description: 'Reduce image file sizes while preserving visual quality. Adjust quality from 5–100%.',
    shortDesc: 'Reduce image file size',
    path: '/compress',
    iconName: 'CompressIcon',
    category: 'image',
    color: 'orange',
    tags: ['compress', 'image', 'optimize', 'png', 'jpeg', 'webp'],
  },
  {
    id: 'resize',
    name: 'Image Resizer',
    description: 'Resize images to exact pixel dimensions. Use presets for social media or enter custom sizes.',
    shortDesc: 'Resize to exact dimensions',
    path: '/resize',
    iconName: 'ArrowsPointingOutIcon',
    category: 'image',
    color: 'sky',
    tags: ['resize', 'image', 'dimensions', 'scale'],
  },
];

export const CATEGORIES: { id: ToolCategory | 'all'; label: string; emoji: string }[] = [
  { id: 'all',        label: 'All Tools',  emoji: '✦' },
  { id: 'convert',    label: 'Convert',    emoji: '🔄' },
  { id: 'image',      label: 'Image',      emoji: '🖼️' },
];
