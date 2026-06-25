'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConvertIcon, ArrowsPointingOutIcon, CompressIcon } from './Icons';

const tabs = [
  { to: '/', label: 'Converter', Icon: ConvertIcon },
  { to: '/resize', label: 'Resizer', Icon: ArrowsPointingOutIcon },
  { to: '/compress', label: 'Compressor', Icon: CompressIcon },
];

const BottomNav: React.FC = () => {
  const pathname = usePathname();

  // Find active index based on route
  const activeIndex = tabs.findIndex(tab => {
    if (tab.to === '/') return pathname === '/';
    return pathname.startsWith(tab.to);
  });

  const [prevIndex, setPrevIndex] = useState(0);
  const [isStretching, setIsStretching] = useState(false);
  const [stretchDirection, setStretchDirection] = useState<'left' | 'right' | null>(null);

  useEffect(() => {
    const currentActive = activeIndex >= 0 ? activeIndex : 0;
    if (currentActive !== prevIndex) {
      setIsStretching(true);
      setStretchDirection(currentActive > prevIndex ? 'right' : 'left');

      const timer = setTimeout(() => {
        setIsStretching(false);
        setStretchDirection(null);
        setPrevIndex(currentActive);
      }, 300); // Matches var(--md-sys-motion-duration-medium2)
      return () => clearTimeout(timer);
    }
  }, [activeIndex, prevIndex]);

  const safeActiveIndex = activeIndex >= 0 ? activeIndex : 0;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-m3-level2 border-t border-slate-200/50 dark:border-slate-800/50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="relative flex items-center justify-around h-20 px-2 max-w-lg mx-auto">
        {/* Sliding Pill Indicator behind active tab */}
        <div
          className={`absolute h-8 rounded-full bg-primary-500/15 dark:bg-primary-500/20 transition-all duration-300 will-change-transform ease-[var(--md-sys-motion-easing-emphasized)] ${
            isStretching 
              ? stretchDirection === 'right'
                ? 'w-24 origin-left'
                : 'w-24 origin-right'
              : 'w-16'
          }`}
          style={{
            left: `calc(${safeActiveIndex * 33.33}% + 16.66% - ${isStretching ? '48px' : '32px'})`,
          }}
        />

        {tabs.map(({ to, label, Icon }) => {
          const isActive = to === '/' 
            ? pathname === '/' 
            : pathname.startsWith(to);

          return (
            <Link
              key={to}
              href={to}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full group android-native-interactive relative z-10"
            >
              {/* Icon wrapper */}
              <div className="flex items-center justify-center h-8 w-16 relative">
                <Icon
                  className={`w-5 h-5 transition-colors duration-200 ${
                    isActive
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                  }`}
                />
              </div>
              {/* Label */}
              <span
                className={`text-[10px] font-bold tracking-wide transition-colors duration-200 ${
                  isActive
                    ? 'text-primary-600 dark:text-primary-400 font-extrabold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
