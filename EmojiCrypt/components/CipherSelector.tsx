import React, { useState } from 'react';
import { CIPHER_ALGORITHMS, CipherAlgorithm } from '../utils/cipher';
import { ChevronDown, Check, Shield } from 'lucide-react';

interface CipherSelectorProps {
  selectedAlgorithm: CipherAlgorithm;
  onSelectAlgorithm: (algorithm: CipherAlgorithm) => void;
}

export const CipherSelector: React.FC<CipherSelectorProps> = ({
  selectedAlgorithm,
  onSelectAlgorithm,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const currentCipher =
    CIPHER_ALGORITHMS.find((c) => c.id === selectedAlgorithm) || CIPHER_ALGORITHMS[0];

  const handleSelect = (algo: CipherAlgorithm) => {
    onSelectAlgorithm(algo);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-10 px-3.5 flex items-center justify-between bg-[#111419] border border-[#252A32] hover:border-[#353B46] focus:border-[#9B7BFF] rounded-lg text-sm text-[#F1F3F5] transition-colors"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="font-mono font-medium">{currentCipher.name}</span>
          <span className="text-[11px] text-[#626975] font-mono">({currentCipher.keySize})</span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#626975] shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 right-0 mt-1 z-40 p-1 bg-[#15181D] border border-[#252A32] rounded-lg shadow-xl max-h-72 overflow-y-auto">
            <div className="px-2.5 py-1 text-[10px] font-semibold text-[#626975] uppercase tracking-wider">
              Select Cipher ({CIPHER_ALGORITHMS.length} Algorithms)
            </div>
            {CIPHER_ALGORITHMS.map((cipher) => {
              const isSelected = selectedAlgorithm === cipher.id;
              return (
                <button
                  key={cipher.id}
                  type="button"
                  onClick={() => handleSelect(cipher.id)}
                  className={`w-full px-3 py-2 flex items-center justify-between text-xs rounded-md text-left transition-colors ${
                    isSelected
                      ? 'bg-[#191D23] text-[#F1F3F5] font-medium'
                      : 'text-[#9299A5] hover:bg-[#191D23] hover:text-[#F1F3F5]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 text-[#9B7BFF] shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[#F1F3F5]">{cipher.name}</span>
                        <span className="text-[10px] px-1 py-0.2 rounded bg-[#20252D] text-[#626975] font-mono">
                          {cipher.category}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#626975] truncate">
                        {cipher.description}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-[#626975] shrink-0 ml-2">
                    {cipher.keySize}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
