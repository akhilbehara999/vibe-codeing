import React, { createContext, useContext, ReactNode } from 'react';
import { translations } from '../utils/translations';

type LanguageContextType = {
  t: (key: string, fallback?: string) => string;
  dir: 'ltr' | 'rtl';
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const dir: 'ltr' | 'rtl' = 'ltr';

  const t = (path: string, fallback?: string): string => {
    const keys = path.split('.');
    let current: any = translations;
    
    for (const key of keys) {
      if (current[key] === undefined) {
        console.warn(`Missing translation for key: ${path}`);
        return fallback || path;
      }
      current = current[key];
    }
    
    return (current as string) || fallback || path;
  };

  return (
    <LanguageContext.Provider value={{ t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};