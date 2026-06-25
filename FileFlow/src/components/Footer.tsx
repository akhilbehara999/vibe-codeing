import React from 'react';
import { ShieldCheckIcon, BoltIcon } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/60 dark:border-slate-800/60 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-500" />
              <span>100% Private — Files never leave your browser</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BoltIcon className="w-3.5 h-3.5 text-amber-500" />
              <span>Instant Processing</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-600">
            &copy; {new Date().getFullYear()} FileFlow. Built with ❤️
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
