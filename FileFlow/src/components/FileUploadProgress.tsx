import React, { useState, useEffect } from 'react';

interface FileUploadProgressProps {
  fileName: string;
  onComplete: () => void;
}

const FileUploadProgress: React.FC<FileUploadProgressProps> = ({ fileName, onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 200);
          return 100;
        }
        const increment = prev < 20 || prev > 80 ? 15 : 5;
        return Math.min(prev + increment, 100);
      });
    }, 60);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="w-full max-w-lg mx-auto my-8 animate-fade-in-up">
      <div className="glass rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate pr-4 text-sm">{fileName}</p>
          <p className="font-bold text-primary-600 dark:text-primary-400 text-sm tabular-nums">{Math.round(progress)}%</p>
        </div>
        <div className="w-full bg-slate-200/80 rounded-full h-2 dark:bg-slate-700/80 overflow-hidden">
          <div 
            className="relative h-2 rounded-full bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 shimmer rounded-full" />
          </div>
        </div>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {progress < 100 ? 'Preparing your file(s)...' : 'Ready!'}
        </p>
      </div>
    </div>
  );
};

export default FileUploadProgress;
