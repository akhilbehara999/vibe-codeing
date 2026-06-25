import React, { useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, InformationCircleIcon } from './Icons';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onDismiss: () => void;
}

const ToastContainer: React.FC<ToastProps> = ({ message, type, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const config = {
    success: {
      bg: 'bg-emerald-500',
      icon: CheckCircleIcon,
    },
    error: {
      bg: 'bg-red-500',
      icon: XCircleIcon,
    },
    info: {
      bg: 'bg-primary-500',
      icon: InformationCircleIcon,
    },
  };

  const { bg, icon: Icon } = config[type];

  return (
    <div
      className={`fixed top-5 right-5 z-[200] flex items-center gap-3 px-5 py-3.5 text-white ${bg} rounded-2xl shadow-2xl shadow-black/20 animate-slide-down max-w-sm`}
      role="alert"
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="text-sm font-medium flex-1">{message}</span>
      <button
        type="button"
        className="ml-1 p-1 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
        onClick={onDismiss}
        aria-label="Close"
      >
        <svg className="w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6" />
        </svg>
      </button>
      {/* Auto-dismiss progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl overflow-hidden">
        <div className={`h-full bg-white/40 animate-progress-bar`} />
      </div>
    </div>
  );
};

export default ToastContainer;
