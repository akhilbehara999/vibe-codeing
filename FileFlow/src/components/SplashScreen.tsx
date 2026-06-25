import React from 'react';
import { ConvertIcon } from './Icons';

interface SplashScreenProps {
  isFading: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ isFading }) => {
  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-700 ease-in-out ${
        isFading ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-hidden={isFading}
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-primary-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950" />
      
      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-400/15 rounded-full blur-3xl animate-float-delayed" />
      
      <div className="relative text-center z-10">
        {/* Pulsing rings */}
        <div className="relative inline-block">
          <div className="absolute inset-0 -m-4 rounded-full animate-pulse-glow" />
          <div className="absolute inset-0 -m-8 rounded-full border-2 border-primary-300/30 dark:border-primary-500/20 animate-ping" style={{ animationDuration: '2s' }} />
          <div className="p-5 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-2xl shadow-primary-500/30">
            <ConvertIcon className="w-12 h-12 text-white" />
          </div>
        </div>
        
        <h1 className="mt-8 text-4xl font-extrabold tracking-tight">
          <span className="gradient-text">FileFlow</span>
        </h1>
        
        {/* Loading dots */}
        <div className="mt-6 flex items-center justify-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
