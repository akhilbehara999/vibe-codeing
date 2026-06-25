export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export interface ConversionHistoryItem {
  id: string;
  fileName: string;
  fromFormat: string;
  toFormat: string;
  timestamp: number;
  fileUrl: string;
  fileSize: number;
  toolId?: 'converter' | 'resizer' | 'compressor';
}

export type AppContextType = {
  theme: Theme;
  toggleTheme: () => void;
  history: ConversionHistoryItem[];
  addToHistory: (item: Omit<ConversionHistoryItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
  clearToolHistory: (toolId: 'converter' | 'resizer' | 'compressor') => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  isHistoryOpen: boolean;
  setIsHistoryOpen: (open: boolean) => void;
  historyToolId: 'converter' | 'resizer' | 'compressor' | null;
  setHistoryToolId: (toolId: 'converter' | 'resizer' | 'compressor' | null) => void;
};

export interface FormatOption {
  value: string;
  label: string;
  mime: string;
}

export interface FormatCategory {
  label: string;
  options: FormatOption[];
}

export type ConversionOptions = {
  [key: string]: FormatCategory;
};

export type ToolCategory = 'convert' | 'image' | 'text' | 'generators' | 'developer' | 'converters';

export type ToolColor =
  | 'indigo'
  | 'violet'
  | 'pink'
  | 'rose'
  | 'orange'
  | 'amber'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'sky'
  | 'blue'
  | 'purple';

export interface Tool {
  id: string;
  name: string;
  description: string;
  shortDesc: string;
  path: string;
  iconName: string;
  category: ToolCategory;
  color: ToolColor;
  tags: string[];
  isNew?: boolean;
  isPro?: boolean;
}

