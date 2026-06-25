'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import BottomNav from './BottomNav';
import NavRail from './NavRail';
import SearchOverlay from './SearchOverlay';
import ToolHistoryPanel from './ToolHistoryPanel';
import { useAppContext } from '../context/AppContext';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import { useGlobalRipple } from '../hooks/useRipple';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ children }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { isHistoryOpen, setIsHistoryOpen, historyToolId } = useAppContext();

  // Initialize M3 Touch Ripples globally
  useGlobalRipple();

  // Handle window scroll behavior for App Bar (M3)
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useKeyboardShortcut([
    { key: 'k', modifiers: ['ctrl'], handler: () => setIsSearchOpen(true) },
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-m3-level0 text-slate-900 dark:text-slate-100 transition-colors duration-300 overscroll-elastic">
      {/* Side Navigation Rail (Tablet/Desktop) */}
      <NavRail />

      <div className="flex-grow flex flex-col md:pl-20">
        <Header scrolled={scrolled} onSearchOpen={() => setIsSearchOpen(true)} />
        
        {/* Page Container with Shared Axis Motion */}
        <main 
          key={pathname}
          className="flex-grow container mx-auto px-4 pt-24 pb-28 md:pt-32 md:pb-12 animate-m3-shared-axis"
        >
          {children}
        </main>

        <div className="hidden md:block">
          <Footer />
        </div>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <BottomNav />

      {/* Search overlay dialog */}
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Tool-specific History Drawer */}
      {historyToolId && (
        <ToolHistoryPanel 
          isOpen={isHistoryOpen} 
          onClose={() => setIsHistoryOpen(false)} 
          toolId={historyToolId} 
        />
      )}
    </div>
  );
};

export default LayoutWrapper;
