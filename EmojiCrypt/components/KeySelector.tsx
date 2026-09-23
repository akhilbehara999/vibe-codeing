import React, { useState, useEffect } from 'react';
import { PRESETS, DEFAULT_MAP } from '../utils/constants';
import { ChevronDown, Check } from 'lucide-react';

interface KeySelectorProps {
  onMapChange: (map: string[]) => void;
}

export const KeySelector: React.FC<KeySelectorProps> = ({ onMapChange }) => {
  const [selectedPreset, setSelectedPreset] = useState('emojis');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    onMapChange(DEFAULT_MAP);
  }, []);

  const handleSelect = (id: string) => {
    setSelectedPreset(id);
    const preset = PRESETS.find((p) => p.id === id);
    if (preset) onMapChange(preset.map);
    setIsOpen(false);
  };

  const currentPreset = PRESETS.find((p) => p.id === selectedPreset) || PRESETS[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 px-3.5 flex items-center justify-between bg-[#111419] border border-[#252A32] hover:border-[#353B46] focus:border-[#9B7BFF] rounded-lg text-sm text-[#F1F3F5] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span>{currentPreset.name.replace(/^\d+\.\s*/, '')}</span>
          <span className="text-xs text-[#626975] font-emoji">({currentPreset.map.slice(0, 3).join('')})</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#626975] transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 right-0 mt-1 z-40 p-1 bg-[#15181D] border border-[#252A32] rounded-lg shadow-lg">
            {PRESETS.map((p) => {
              const isSelected = selectedPreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p.id)}
                  className={`w-full px-3 py-2 flex items-center justify-between text-xs rounded-md text-left transition-colors ${
                    isSelected ? 'bg-[#191D23] text-[#F1F3F5] font-medium' : 'text-[#9299A5] hover:bg-[#191D23] hover:text-[#F1F3F5]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#9B7BFF]" />}
                    <span className={isSelected ? '' : 'pl-5.5'}>{p.name.replace(/^\d+\.\s*/, '')}</span>
                  </div>
                  <span className="text-xs font-emoji opacity-60">{p.map.slice(0, 3).join('')}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
