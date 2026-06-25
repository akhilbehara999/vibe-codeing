'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConvertIcon, ArrowsPointingOutIcon, CompressIcon } from './Icons';

const railItems = [
  { to: '/', label: 'Converter', Icon: ConvertIcon },
  { to: '/resize', label: 'Resizer', Icon: ArrowsPointingOutIcon },
  { to: '/compress', label: 'Compressor', Icon: CompressIcon },
];

const NavRail: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col items-center justify-between fixed left-0 top-0 bottom-0 w-20 py-6 bg-m3-level2 border-r border-slate-200/50 dark:border-slate-800/50 z-40">
      <div className="flex flex-col items-center gap-8 w-full">
        {/* Brand Logo inside M3 style circular avatar placeholder */}
        <Link href="/" className="w-12 h-12 rounded-full bg-primary-600/10 dark:bg-primary-500/15 flex items-center justify-center text-primary-600 dark:text-primary-400 font-black text-xl hover:scale-105 active:scale-95 transition-transform">
          FF
        </Link>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-6 w-full items-center">
          {railItems.map(({ to, label, Icon }) => {
            const isActive = to === '/' 
              ? pathname === '/' 
              : pathname.startsWith(to);

            return (
              <Link
                key={to}
                href={to}
                className="flex flex-col items-center gap-1 group w-full android-native-interactive py-1"
              >
                <div className="relative flex items-center justify-center w-14 h-8">
                  {/* Active Indicator Pill */}
                  <div className={`absolute inset-0 rounded-full transition-all duration-300 ease-[var(--md-sys-motion-easing-emphasized)] ${
                    isActive 
                      ? 'bg-primary-500/15 dark:bg-primary-500/20 scale-100 opacity-100' 
                      : 'bg-primary-500/0 scale-75 opacity-0 group-hover:bg-primary-500/5 group-hover:scale-95 group-hover:opacity-100'
                  }`} />
                  
                  {/* Icon */}
                  <Icon className={`w-5 h-5 relative z-10 transition-colors duration-200 ${
                    isActive 
                      ? 'text-primary-600 dark:text-primary-400' 
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                  }`} />
                </div>
                {/* Label */}
                <span className={`text-[10px] font-bold tracking-wide transition-colors duration-200 ${
                  isActive 
                    ? 'text-primary-600 dark:text-primary-400' 
                    : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                }`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer copyright indicator or mini icon */}
      <span className="text-[10px] text-slate-400 font-bold tracking-wider">v1.0</span>
    </aside>
  );
};

export default NavRail;
