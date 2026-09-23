import React from 'react';
import { X, Check } from 'lucide-react';

interface ClearSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  duration: number; // in ms, 0 = off
  setDuration: (val: number) => void;
}

export const CLEAR_OPTIONS = [
  { label: '5 sec', value: 5000 },
  { label: '10 sec', value: 10000 },
  { label: '30 sec', value: 30000 },
  { label: '1 min', value: 60000 },
  { label: 'Off', value: 0 },
];

export const ClipboardSettings: React.FC<ClearSettingsProps> = ({
  isOpen,
  onClose,
  duration,
  setDuration,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />

      {/* Modal Card */}
      <div className="w-full max-w-xs bg-[#111419] border border-[#252A32] rounded-xl shadow-2xl relative z-10 overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-[#252A32] flex items-center justify-between">
          <div className="text-sm font-semibold text-[#F1F3F5]">
            Clear
          </div>
          <button 
            onClick={onClose} 
            className="text-[#626975] hover:text-[#F1F3F5] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options List */}
        <div className="p-3 space-y-1">
          {CLEAR_OPTIONS.map((option) => {
            const isSelected = duration === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setDuration(option.value);
                  localStorage.setItem('emojicrypt_clear_duration', String(option.value));
                }}
                className={`w-full px-3.5 py-2.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                  isSelected
                    ? 'bg-[#15181D] text-[#F1F3F5] font-medium border border-[#252A32]'
                    : 'text-[#9299A5] hover:bg-[#15181D]/60 hover:text-[#F1F3F5] border border-transparent'
                }`}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#9B7BFF]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-3 border-t border-[#252A32] text-[11px] text-[#626975] bg-[#0E1014] text-center">
          Erases message, password, and cipher after timeout.
        </div>

      </div>
    </div>
  );
};
