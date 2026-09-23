import React from 'react';
import { Clock, Check } from 'lucide-react';

interface ClearToastProps {
  isVisible: boolean;
  type: 'cleaning' | 'cleared';
  timeLeft: number;
  totalTime?: number;
  onDismiss: () => void;
}

export const ClipboardToast: React.FC<ClearToastProps> = ({ 
  isVisible, 
  type, 
  timeLeft, 
  onDismiss 
}) => {
  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2 bg-[#15181D] border border-[#252A32] rounded-lg shadow-xl text-xs text-[#F1F3F5] transition-opacity duration-200"
    >
      <div className="w-5 h-5 rounded flex items-center justify-center bg-[#0B0D10] text-[#9B7BFF]">
        {type === 'cleaning' ? <Clock className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5 text-[#43C98B]" />}
      </div>

      <div className="flex items-center gap-2">
        <span className="font-medium">
          {type === 'cleaning' ? 'Auto-erasing session' : 'Session erased'}
        </span>
        {type === 'cleaning' && (
          <span className="text-[#626975] font-mono">
            ({Math.ceil(timeLeft / 1000)}s)
          </span>
        )}
      </div>

      {type === 'cleaning' && (
        <button 
          onClick={onDismiss} 
          className="text-[11px] text-[#9299A5] hover:text-[#F1F3F5] pl-2 border-l border-[#252A32] transition-colors"
        >
          Cancel
        </button>
      )}
    </div>
  );
};