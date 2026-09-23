import React, { useState, useEffect, useRef } from 'react';
import { encryptToEmojis, decryptFromEmojis, CipherAlgorithm } from '../utils/cipher';
import { DEFAULT_MAP } from '../utils/constants';
import { KeySelector } from './KeySelector';
import { CipherSelector } from './CipherSelector';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { QRModal } from './QRModal';
import { QRScanner } from './QRScanner';
import { ClipboardToast } from './ClipboardToast';
import { useFileHandler } from '../hooks/useFileHandler';
import { useShareHandler } from '../hooks/useShareHandler';
import { 
  Eye, 
  EyeOff, 
  Upload, 
  ClipboardPaste, 
  X, 
  Copy, 
  Check, 
  QrCode, 
  Download, 
  Share2, 
  AlertCircle,
  Clock
} from 'lucide-react';

interface SingleCardStudioProps {
  mode: 'encrypt' | 'decrypt';
  onCopySecurely: (text: string) => Promise<void>;
  initialCipher?: string;
  clearDuration: number;
}

export const SingleCardStudio: React.FC<SingleCardStudioProps> = ({
  mode,
  onCopySecurely,
  initialCipher = '',
  clearDuration,
}) => {
  // Input & configuration state
  const [inputText, setInputText] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [currentMap, setCurrentMap] = useState<string[]>(DEFAULT_MAP);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<CipherAlgorithm>('AES');

  // Output & feedback state
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // Auto-clear typed text timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [justErased, setJustErased] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Modals
  const [showQRModal, setShowQRModal] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const cancelClearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsTimerActive(false);
    setTimeLeft(0);
  };

  const startClearTimer = (durationMs: number) => {
    cancelClearTimer();
    setIsTimerActive(true);
    setTimeLeft(durationMs);
    const startTime = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, durationMs - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, 100);

    timerRef.current = setTimeout(() => {
      setInputText('');
      setPassword('');
      setOutput('');
      setError('');
      setShowQRModal(false);
      setShowScanner(false);
      setIsTimerActive(false);
      setTimeLeft(0);
      setJustErased(true);
      setTimeout(() => setJustErased(false), 3000);
    }, durationMs);
  };

  useEffect(() => {
    return () => cancelClearTimer();
  }, []);

  useEffect(() => {
    if (initialCipher) {
      setInputText(initialCipher);
      setOutput('');
      setError('');
      cancelClearTimer();
    }
  }, [initialCipher]);

  const handleCopy = async (content: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        await onCopySecurely(content);
      }
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy to clipboard', e);
    }
  };

  const { fileInputRef, handleFileUpload, triggerFileUpload, downloadFile } = useFileHandler((content) => {
    setInputText(content);
    cancelClearTimer();
  });
  const { handleShare } = useShareHandler(handleCopy);

  const handleGeneratePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    let generated = '';
    const array = new Uint32Array(14);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < 14; i++) {
      generated += chars[array[i] % chars.length];
    }
    setPassword(generated);
    setShowPassword(true);
  };

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText) {
        setInputText(clipText);
        cancelClearTimer();
      }
    } catch (e) {
      console.warn('Clipboard access denied', e);
    }
  };

  const handleClear = () => {
    setInputText('');
    setOutput('');
    setError('');
    cancelClearTimer();
  };

  const handleExecute = () => {
    setError('');
    setOutput('');
    cancelClearTimer();

    if (!inputText.trim()) {
      setError(mode === 'encrypt' ? 'Enter a message to encrypt.' : 'Paste an emoji cipher to decrypt.');
      return;
    }
    if (!password.trim()) {
      setError('Enter a secret passphrase.');
      return;
    }

    if (mode === 'encrypt') {
      try {
        const result = encryptToEmojis(inputText, password, currentMap, selectedAlgorithm);
        setOutput(result);

        // Start auto-erasing timer strictly AFTER encryption executes
        if (clearDuration > 0) {
          startClearTimer(clearDuration);
        }
      } catch (err: any) {
        setError(err.message || 'Encryption failed.');
      }
    } else {
      try {
        const result = decryptFromEmojis(inputText, password, currentMap, selectedAlgorithm);
        setOutput(result);

        // Start auto-erasing timer strictly AFTER decryption executes
        if (clearDuration > 0) {
          startClearTimer(clearDuration);
        }
      } catch (err: any) {
        setError(err.message || 'Decryption failed. Ensure the password and cipher mapping are correct.');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleExecute();
    }
  };

  return (
    <div className="w-full space-y-6" onKeyDown={handleKeyDown}>
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt" className="hidden" />
      
      {/* Auto-Clear Countdown Toast */}
      <ClipboardToast
        isVisible={isTimerActive || justErased}
        type={isTimerActive ? 'cleaning' : 'cleared'}
        timeLeft={timeLeft}
        totalTime={clearDuration}
        onDismiss={cancelClearTimer}
      />

      <QRModal isOpen={showQRModal} onClose={() => setShowQRModal(false)} data={output} />
      <QRScanner 
        isOpen={showScanner} 
        onClose={() => setShowScanner(false)} 
        onScan={(data) => {
          setInputText(data);
          cancelClearTimer();
        }} 
      />

      {/* Main Form Fields Container */}
      <div className="space-y-5">
        
        {/* SECTION 1: MESSAGE */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>{mode === 'encrypt' ? 'Message' : 'Encrypted Cipher'}</span>
              {isTimerActive && (
                <span className="text-[10px] text-[#9B7BFF] font-mono lowercase flex items-center gap-1 font-normal">
                  <Clock className="w-3 h-3 animate-spin" />
                  <span>erasing in {Math.ceil(timeLeft / 1000)}s</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 lowercase font-normal">
              {inputText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="hover:text-[#F1F3F5] transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={handlePaste}
                className="hover:text-[#F1F3F5] transition-colors"
              >
                Paste
              </button>
              {mode === 'decrypt' && (
                <button
                  type="button"
                  onClick={() => setShowScanner(true)}
                  className="hover:text-[#F1F3F5] transition-colors"
                >
                  Scan QR
                </button>
              )}
              <button
                type="button"
                onClick={triggerFileUpload}
                className="hover:text-[#F1F3F5] transition-colors"
              >
                Upload
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              rows={5}
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                if (isTimerActive) cancelClearTimer();
              }}
              placeholder={
                mode === 'encrypt'
                  ? 'Enter your confidential message...'
                  : 'Paste encrypted emoji cipher here...'
              }
              className={`w-full p-3.5 pb-7 bg-[#111419] border border-[#252A32] focus:border-[#9B7BFF] focus:outline-none rounded-lg text-sm text-[#F1F3F5] placeholder-[#626975] leading-relaxed resize-y min-h-[120px] transition-colors ${
                mode === 'decrypt' ? 'font-emoji text-base tracking-wider' : 'font-sans'
              }`}
            />
            <div className="absolute bottom-2.5 right-3 text-[11px] text-[#626975] font-mono pointer-events-none">
              {inputText.length} / 5000
            </div>
          </div>
        </div>

        {/* SECTION 2: ENCRYPTION CONFIGURATION */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
            Encryption
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#9299A5] mb-1.5 font-medium">
                Mapping method
              </label>
              <KeySelector onMapChange={setCurrentMap} />
            </div>

            <div>
              <label className="block text-xs text-[#9299A5] mb-1.5 font-medium">
                Cipher algorithm
              </label>
              <CipherSelector
                selectedAlgorithm={selectedAlgorithm}
                onSelectAlgorithm={setSelectedAlgorithm}
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: PASSPHRASE */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
            <span>Passphrase</span>
            {mode === 'encrypt' && (
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="hover:text-[#F1F3F5] lowercase font-normal transition-colors flex items-center gap-1"
              >
                <span>Generate key</span>
              </button>
            )}
          </div>

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter encryption passphrase..."
              className="w-full h-10 pl-3.5 pr-10 bg-[#111419] border border-[#252A32] focus:border-[#9B7BFF] focus:outline-none rounded-lg text-sm text-[#F1F3F5] placeholder-[#626975] font-mono transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#626975] hover:text-[#F1F3F5] transition-colors"
              title={showPassword ? 'Hide passphrase' : 'Show passphrase'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {mode === 'encrypt' && password && (
            <PasswordStrengthMeter password={password} />
          )}
        </div>

        {/* ERROR MESSAGE (Minimalist) */}
        {error && (
          <div className="p-3 rounded-lg bg-[#E06C75]/10 border border-[#E06C75]/25 text-[#E06C75] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* PRIMARY ACTION BUTTON */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleExecute}
            className="w-full h-10 px-4 bg-[#9B7BFF] hover:bg-[#AC91FF] active:bg-[#8B6BEF] text-[#FFFFFF] text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {mode === 'encrypt' ? (
              <span>Encrypt</span>
            ) : (
              <span>Decrypt</span>
            )}
          </button>

          <div className="flex items-center justify-center gap-3 text-xs text-[#626975] mt-2.5">
            <span>🔒 Everything happens locally</span>
            {clearDuration > 0 && (
              <>
                <span>•</span>
                <span>Auto-erase: {clearDuration >= 60000 ? `${clearDuration / 60000}m` : `${clearDuration / 1000}s`}</span>
              </>
            )}
          </div>
        </div>

      </div>

      {/* SECTION 4: ENCRYPTED / DECRYPTED OUTPUT */}
      {output && (
        <div className="pt-4 border-t border-[#252A32] space-y-3">
          
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#626975] uppercase tracking-wider">
            <span>{mode === 'encrypt' ? 'Encrypted Message' : 'Decrypted Message'}</span>
            <span className="font-mono lowercase text-[#43C98B] font-normal">
              secured
            </span>
          </div>

          {/* Emoji Output Display Area */}
          <div className="p-4 bg-[#111419] border border-[#252A32] rounded-lg">
            <div className={`select-all break-words leading-relaxed max-h-60 overflow-y-auto ${
              mode === 'encrypt'
                ? 'font-emoji text-2xl tracking-widest text-[#F1F3F5] py-2'
                : 'font-sans text-sm text-[#F1F3F5] whitespace-pre-wrap'
            }`}>
              {output}
            </div>
          </div>

          {/* Action Toolbar & Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
            <div className="flex items-center gap-2 text-[11px] text-[#626975] font-mono">
              <span className="text-[#9299A5]">{selectedAlgorithm}</span>
              <span>•</span>
              <span>Emoji Mapping</span>
              <span>•</span>
              <span>Local</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(output)}
                className="h-8 px-3 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] hover:border-[#353B46] text-xs font-medium text-[#F1F3F5] transition-colors flex items-center gap-1.5"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-[#43C98B]" /> : <Copy className="w-3.5 h-3.5 text-[#9299A5]" />}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>

              {mode === 'encrypt' && (
                <button
                  type="button"
                  onClick={() => setShowQRModal(true)}
                  className="h-8 px-2.5 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] hover:border-[#353B46] text-xs text-[#9299A5] hover:text-[#F1F3F5] transition-colors"
                  title="Display QR code"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => downloadFile(output, mode === 'encrypt' ? 'emojicrypt-cipher' : 'decrypted-message')}
                className="h-8 px-2.5 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] hover:border-[#353B46] text-xs text-[#9299A5] hover:text-[#F1F3F5] transition-colors"
                title="Download text file"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleShare(output)}
                className="h-8 px-2.5 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] hover:border-[#353B46] text-xs text-[#9299A5] hover:text-[#F1F3F5] transition-colors"
                title="Share"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
