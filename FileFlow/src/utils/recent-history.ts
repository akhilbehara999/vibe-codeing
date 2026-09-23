export interface RecentItem {
  id: string;
  name: string;
  size: number;
  format: string;
  timestamp: number;
  outputName?: string;
  outputSize?: number;
}

const STORAGE_KEY = 'fileflow_recent_files';

export function getRecentFiles(): RecentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveRecentFile(item: Omit<RecentItem, 'id' | 'timestamp'>): RecentItem[] {
  try {
    const current = getRecentFiles();
    const newItem: RecentItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
    };
    // Keep max 8 items, deduplicate by name
    const filtered = current.filter((x) => x.name !== item.name);
    const updated = [newItem, ...filtered].slice(0, 8);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentFiles(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
