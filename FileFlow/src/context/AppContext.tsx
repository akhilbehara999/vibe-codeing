'use client';

import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Theme, ConversionHistoryItem, AppContextType } from '../types';
import ToastContainer from '../components/Toast';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(Theme.Dark);
  const [history, setHistory] = useState<ConversionHistoryItem[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // History Drawer state
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyToolId, setHistoryToolId] = useState<'converter' | 'resizer' | 'compressor' | null>(null);

  useEffect(() => {
    setIsMounted(true);
    // Force Dark Mode theme
    setTheme(Theme.Dark);
    localStorage.setItem('theme', Theme.Dark);

    const savedHistory = localStorage.getItem('conversionHistory');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    document.documentElement.classList.add('dark');
  }, [isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('conversionHistory', JSON.stringify(history));
  }, [history, isMounted]);

  const toggleTheme = useCallback(() => {
    // Theme is locked to Dark Mode
  }, []);

  const addToHistory = useCallback((item: Omit<ConversionHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: ConversionHistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev].slice(0, 50));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const clearToolHistory = useCallback((toolId: 'converter' | 'resizer' | 'compressor') => {
    setHistory((prev) => prev.filter((item) => {
      const itemToolId = item.toolId || 'converter';
      return itemToolId !== toolId;
    }));
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  }, []);

  return (
    <AppContext.Provider value={{ 
      theme, 
      toggleTheme, 
      history, 
      addToHistory, 
      clearHistory, 
      clearToolHistory, 
      showToast,
      isHistoryOpen,
      setIsHistoryOpen,
      historyToolId,
      setHistoryToolId
    }}>
      {children}
      {toast && <ToastContainer message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
