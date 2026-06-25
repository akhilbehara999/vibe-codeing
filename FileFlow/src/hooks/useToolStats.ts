import { useState, useEffect, useCallback } from 'react';

const STATS_KEY = 'fileflow_tool_stats';
const FAVORITES_KEY = 'fileflow_favorites';

interface ToolStats {
  usageCount: number;
  lastUsed: number;
}

export const useToolStats = () => {
  const [stats, setStats] = useState<Record<string, ToolStats>>({});
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedStats = localStorage.getItem(STATS_KEY);
      if (savedStats) {
        setStats(JSON.parse(savedStats));
      }
      const savedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (savedFavorites) {
        setFavorites(new Set(JSON.parse(savedFavorites)));
      }
    } catch (e) {
      console.error('Failed to load tool stats', e);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    }
  }, [stats, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
    }
  }, [favorites, isLoaded]);

  const recordUsage = useCallback((toolId: string) => {
    setStats(prev => ({
      ...prev,
      [toolId]: {
        usageCount: (prev[toolId]?.usageCount ?? 0) + 1,
        lastUsed: Date.now(),
      },
    }));
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(toolId)) {
        next.delete(toolId);
      } else {
        next.add(toolId);
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((toolId: string) => favorites.has(toolId), [favorites]);

  const getUsageCount = useCallback((toolId: string) => stats[toolId]?.usageCount ?? 0, [stats]);

  const recentToolIds = (Object.entries(stats) as [string, ToolStats][])
    .sort((a, b) => b[1].lastUsed - a[1].lastUsed)
    .slice(0, 6)
    .map(([id]) => id);

  const topToolIds = (Object.entries(stats) as [string, ToolStats][])
    .sort((a, b) => b[1].usageCount - a[1].usageCount)
    .slice(0, 6)
    .map(([id]) => id);

  return { recordUsage, toggleFavorite, isFavorite, getUsageCount, recentToolIds, topToolIds, favorites, isLoaded };
};
