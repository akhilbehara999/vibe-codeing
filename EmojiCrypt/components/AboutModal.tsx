import React, { useState } from 'react';
import { X, ExternalLink, ChevronDown, Check, Cpu, Sparkles, AlertCircle } from 'lucide-react';
import { CIPHER_DETAILS, CipherDetail } from '../utils/cipherDetails';
import { CipherAlgorithm } from '../utils/cipher';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  const [selectedId, setSelectedId] = useState<CipherAlgorithm>('AES');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  if (!isOpen) return null;

  const currentCipher: CipherDetail =
    CIPHER_DETAILS.find((c) => c.id === selectedId) || CIPHER_DETAILS[0];

  const getRatingBadge = (rating: CipherDetail['securityRating']) => {
    switch (rating) {
      case 'Military Grade':
        return 'text-[#43C98B] bg-[#43C98B]/10 border-[#43C98B]/30';
      case 'High Security':
        return 'text-[#9B7BFF] bg-[#9B7BFF]/10 border-[#9B7BFF]/30';
      case 'Legacy Standard':
        return 'text-[#E5C07B] bg-[#E5C07B]/10 border-[#E5C07B]/30';
      case 'Historical / Academic':
        return 'text-[#626975] bg-[#626975]/10 border-[#626975]/30';
      default:
        return 'text-[#9299A5] bg-[#252A32] border-[#353B46]';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Card */}
      <div className="w-full max-w-2xl bg-[#111419] border border-[#252A32] rounded-xl shadow-2xl relative z-10 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:px-6 border-b border-[#252A32] flex items-center justify-between shrink-0 bg-[#0B0D10]/80">
          <div className="flex items-center gap-2.5">
            <span className="text-[#9B7BFF] font-semibold text-lg leading-none font-mono">◈</span>
            <div>
              <div className="text-sm font-semibold text-[#F1F3F5] tracking-tight">EmojiCrypt Cryptographic Engine Guide</div>
              <div className="text-[11px] text-[#626975]">Zero-knowledge architecture & algorithm reference</div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-[#626975] hover:text-[#F1F3F5] p-1 rounded-md hover:bg-[#191D23] transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto text-xs text-[#9299A5]">
          
          {/* Brief Overview */}
          <div className="p-3.5 rounded-lg bg-[#0B0D10] border border-[#252A32] leading-relaxed text-[#F1F3F5]/90">
            EmojiCrypt encrypts confidential messages into deterministic emoji ciphers entirely on your device. Choose any of our 8 built-in cryptographic engines below to explore their internal architecture, why they are useful, and how they secure your data.
          </div>

          {/* ALGORITHM SELECTOR DROPDOWN */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
              <span>Select Algorithm to Inspect</span>
              <span className="font-mono text-[#9B7BFF] lowercase font-normal">{CIPHER_DETAILS.length} ciphers available</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-full h-11 px-4 flex items-center justify-between bg-[#15181D] border border-[#252A32] hover:border-[#353B46] focus:border-[#9B7BFF] rounded-lg text-sm text-[#F1F3F5] transition-colors"
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-2 h-2 rounded-full bg-[#9B7BFF]" />
                  <span className="font-mono font-medium">{currentCipher.name}</span>
                  <span className="text-xs text-[#626975] hidden sm:inline">— {currentCipher.fullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded border font-mono ${getRatingBadge(currentCipher.securityRating)}`}>
                    {currentCipher.securityRating}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[#626975] transition-transform duration-150 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsDropdownOpen(false)} />
                  <div className="absolute left-0 right-0 mt-1.5 z-40 p-1.5 bg-[#15181D] border border-[#252A32] rounded-lg shadow-2xl max-h-72 overflow-y-auto space-y-1">
                    {CIPHER_DETAILS.map((cipher) => {
                      const isSelected = selectedId === cipher.id;
                      return (
                        <button
                          key={cipher.id}
                          type="button"
                          onClick={() => {
                            setSelectedId(cipher.id);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 rounded-md flex items-center justify-between text-left transition-colors ${
                            isSelected
                              ? 'bg-[#191D23] text-[#F1F3F5]'
                              : 'text-[#9299A5] hover:bg-[#191D23] hover:text-[#F1F3F5]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            {isSelected ? (
                              <Check className="w-3.5 h-3.5 text-[#9B7BFF] shrink-0" />
                            ) : (
                              <span className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <div className="truncate">
                              <div className="font-mono font-medium text-xs text-[#F1F3F5] flex items-center gap-2">
                                <span>{cipher.name}</span>
                                <span className="text-[10px] text-[#626975] font-sans">({cipher.category})</span>
                              </div>
                              <div className="text-[11px] text-[#626975] truncate">{cipher.summary}</div>
                            </div>
                          </div>

                          <span className={`text-[10px] ml-2 shrink-0 px-1.5 py-0.5 rounded border font-mono ${getRatingBadge(cipher.securityRating)}`}>
                            {cipher.securityRating}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* DETAILED CIPHER CARD */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#0B0D10] border border-[#252A32] space-y-4">
            
            {/* Card Top / Title */}
            <div className="border-b border-[#252A32] pb-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-base font-semibold text-[#F1F3F5] font-mono flex items-center gap-2">
                    <span>{currentCipher.name}</span>
                    <span className="text-xs text-[#9299A5] font-sans font-normal">— {currentCipher.fullName}</span>
                  </div>
                  <div className="text-[11px] text-[#626975] mt-0.5">
                    Designed by {currentCipher.designer} ({currentCipher.year})
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-[#15181D] border border-[#252A32] font-mono text-[10px] text-[#9299A5]">
                    {currentCipher.category}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#15181D] border border-[#252A32] font-mono text-[10px] text-[#9299A5]">
                    Key: {currentCipher.keySize}
                  </span>
                  {currentCipher.blockSize && (
                    <span className="px-2 py-0.5 rounded bg-[#15181D] border border-[#252A32] font-mono text-[10px] text-[#9299A5]">
                      Block: {currentCipher.blockSize}
                    </span>
                  )}
                  {currentCipher.rounds && (
                    <span className="px-2 py-0.5 rounded bg-[#15181D] border border-[#252A32] font-mono text-[10px] text-[#9299A5]">
                      {currentCipher.rounds}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-xs text-[#F1F3F5]/85 leading-relaxed pt-1">
                {currentCipher.summary}
              </p>
            </div>

            {/* SECTION: WHY IT'S USEFUL */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#9B7BFF] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Why It's Useful & Real-World Use Cases</span>
              </div>
              <ul className="space-y-1.5 pl-1">
                {currentCipher.whyUseful.map((point, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[#D0D4DC]">
                    <span className="text-[#9B7BFF] font-mono text-sm leading-none mt-0.5">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* SECTION: HOW IT WORKS */}
            <div className="space-y-2 pt-2 border-t border-[#1C2027]">
              <div className="text-[11px] font-semibold text-[#43C98B] uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                <span>How It Works (Cryptographic Mechanism)</span>
              </div>
              <ol className="space-y-2 pl-1">
                {currentCipher.howItWorks.map((step, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#D0D4DC]">
                    <span className="w-4 h-4 rounded bg-[#15181D] border border-[#252A32] text-[10px] font-mono flex items-center justify-center text-[#43C98B] shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* SECTION: SECURITY & BEST PRACTICE NOTE */}
            <div className="p-3 rounded-lg bg-[#15181D] border border-[#252A32] flex items-start gap-2.5 text-[11px] text-[#9299A5]">
              <AlertCircle className="w-4 h-4 text-[#9B7BFF] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#F1F3F5] mr-1">Security Profile:</span>
                <span>{currentCipher.securityNote}</span>
              </div>
            </div>

          </div>

          {/* EMOJICRYPT SYSTEM ARCHITECTURE SPECS */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
              Zero-Knowledge System Specifications
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-lg bg-[#0B0D10] border border-[#252A32] space-y-1">
                <div className="text-[10px] text-[#626975] uppercase font-mono">Key Derivation</div>
                <div className="text-xs font-mono font-medium text-[#F1F3F5]">PBKDF2 / Salted</div>
                <div className="text-[10px] text-[#9299A5]">Derives cryptographic keys using random OpenSSL salt to resist dictionary attacks.</div>
              </div>

              <div className="p-3 rounded-lg bg-[#0B0D10] border border-[#252A32] space-y-1">
                <div className="text-[10px] text-[#626975] uppercase font-mono">Mapping Space</div>
                <div className="text-xs font-mono font-medium text-[#F1F3F5]">65 Bijective Tokens</div>
                <div className="text-[10px] text-[#9299A5]">Maps Base64 ciphertext into unicode emojis with 100% reversible determinism.</div>
              </div>

              <div className="p-3 rounded-lg bg-[#0B0D10] border border-[#252A32] space-y-1">
                <div className="text-[10px] text-[#626975] uppercase font-mono">Execution</div>
                <div className="text-xs font-mono font-medium text-[#43C98B]">100% Client-Side</div>
                <div className="text-[10px] text-[#9299A5]">Zero telemetry, zero servers, zero cookies. Data never leaves your device.</div>
              </div>
            </div>
          </div>

          {/* DEVELOPER ATTRIBUTION & LINKS */}
          <div className="pt-2 border-t border-[#252A32] flex flex-wrap items-center justify-between gap-3 text-xs text-[#626975]">
            <span>Developed by Pondara Akhil Behara</span>
            <a
              href="https://akhil-portfolio-rho.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#9B7BFF] hover:text-[#AC91FF] inline-flex items-center gap-1 font-medium transition-colors"
            >
              <span>Portfolio</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
};
