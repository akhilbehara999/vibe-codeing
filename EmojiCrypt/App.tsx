import React, { useState, useEffect } from 'react';
import { SingleCardStudio } from './components/SingleCardStudio';
import { AboutModal } from './components/AboutModal';
import { ClipboardSettings } from './components/ClipboardSettings';
import { useClipboardCleaner } from './hooks/useClipboardCleaner';
import { 
  Clock, 
  Info 
} from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  
  // Modals
  const [showAbout, setShowAbout] = useState(false);
  const [showClearSettings, setShowClearSettings] = useState(false);
  const [transferCipher, setTransferCipher] = useState('');

  // Auto-Clear Duration state (default 10s, options: 5s, 10s, 30s, 1m, 0/Off)
  const [clearDuration, setClearDuration] = useState<number>(() => {
    const saved = localStorage.getItem('emojicrypt_clear_duration');
    return saved !== null ? Number(saved) : 10000;
  });

  const { copySecurely } = useClipboardCleaner({
    enabled: true,
    duration: clearDuration,
  });

  // Permanently lock into dark theme and clean legacy storage
  useEffect(() => {
    document.documentElement.classList.add('dark');
    localStorage.removeItem('emojicrypt_history_v1');
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F1F3F5] flex flex-col font-sans selection:bg-[#9B7BFF]/20 selection:text-[#F1F3F5]">

      {/* HEADER */}
      <header className="border-b border-[#252A32] bg-[#0B0D10]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          
          {/* Logo & Product Identity */}
          <div className="flex items-center gap-2.5">
            <span className="text-[#9B7BFF] text-base leading-none select-none font-mono">◈</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold text-[#F1F3F5] tracking-tight">EmojiCrypt</span>
              <span className="text-xs text-[#626975] hidden sm:inline">Private emoji encryption</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            
            {/* Clear Timer Action */}
            <button
              type="button"
              onClick={() => setShowClearSettings(true)}
              className="h-8 px-2.5 rounded-md hover:bg-[#15181D] text-xs text-[#9299A5] hover:text-[#F1F3F5] transition-colors flex items-center gap-1.5"
              title="Clear Settings"
            >
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {clearDuration === 0 ? 'Clear (Off)' : `Clear (${clearDuration >= 60000 ? `${clearDuration / 60000}m` : `${clearDuration / 1000}s`})`}
              </span>
            </button>

            {/* About Modal */}
            <button
              type="button"
              onClick={() => setShowAbout(true)}
              className="h-8 w-8 rounded-md hover:bg-[#15181D] text-[#9299A5] hover:text-[#F1F3F5] transition-colors flex items-center justify-center"
              title="About"
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col justify-start">
        
        {/* TAB / NAVIGATION CONTROL */}
        <div className="flex items-center gap-6 border-b border-[#252A32] mb-8 pb-px">
          <button
            type="button"
            onClick={() => setMode('encrypt')}
            className={`pb-2.5 text-sm font-medium transition-colors relative ${
              mode === 'encrypt'
                ? 'text-[#F1F3F5]'
                : 'text-[#626975] hover:text-[#9299A5]'
            }`}
          >
            <span>Encrypt</span>
            {mode === 'encrypt' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9B7BFF]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMode('decrypt')}
            className={`pb-2.5 text-sm font-medium transition-colors relative ${
              mode === 'decrypt'
                ? 'text-[#F1F3F5]'
                : 'text-[#626975] hover:text-[#9299A5]'
            }`}
          >
            <span>Decrypt</span>
            {mode === 'decrypt' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9B7BFF]" />
            )}
          </button>
        </div>

        {/* WORKSPACE */}
        <SingleCardStudio
          mode={mode}
          onCopySecurely={copySecurely}
          initialCipher={transferCipher}
          clearDuration={clearDuration}
        />

      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#252A32] py-4 text-center text-xs text-[#626975]">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
          <span>8 Cipher Engines • Client-Side Encryption</span>
          <span className="font-mono text-[11px]">Zero-Knowledge</span>
        </div>
      </footer>

      {/* Clear Settings Modal */}
      <ClipboardSettings
        isOpen={showClearSettings}
        onClose={() => setShowClearSettings(false)}
        duration={clearDuration}
        setDuration={setClearDuration}
      />

      {/* About Modal */}
      <AboutModal
        isOpen={showAbout}
        onClose={() => setShowAbout(false)}
      />

    </div>
  );
};

export default App;
