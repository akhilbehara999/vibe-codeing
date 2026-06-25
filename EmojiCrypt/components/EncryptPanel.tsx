import React, { useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { encryptToEmojis } from '../utils/cipher';
import { DEFAULT_MAP } from '../utils/constants';
import { saveToHistory } from '../utils/storage';
import { KeySelector } from './KeySelector';
import { Shimmer } from './animations/Shimmer';
import { useClipboardCleaner } from '../hooks/useClipboardCleaner';
import { useFileHandler } from '../hooks/useFileHandler';
import { useShareHandler } from '../hooks/useShareHandler';
import { ClipboardToast } from './ClipboardToast';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { Copy, Check, Sparkles, KeyRound, MessageSquare, Eye, EyeOff, Share2, AlertTriangle, Shield, Upload, Download, X, QrCode } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { QRModal } from './QRModal';

interface EncryptPanelProps {
  onHistoryUpdate: () => void;
  clipboardSettings: { enabled: boolean; duration: number };
}

export const EncryptPanel: React.FC<EncryptPanelProps> = ({ onHistoryUpdate, clipboardSettings }) => {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [output, setOutput] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState('');
  const [currentMap, setCurrentMap] = useState<string[]>(DEFAULT_MAP);
  const [showQR, setShowQR] = useState(false);
  
  // Animation States
  const [isEncrypting, setIsEncrypting] = useState(false);
  
  // Custom Hooks
  const { copySecurely, cancelCleaning, timeLeft, isCleaning, justCleared } = useClipboardCleaner(clipboardSettings);
  
  const handleCopy = async (content: string) => {
    try {
      await copySecurely(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) { console.error(e); }
  };

  const { fileInputRef, handleFileUpload, triggerFileUpload, downloadFile } = useFileHandler((content) => setText(content));
  const { handleShare } = useShareHandler(handleCopy);

  const handleEncrypt = async () => {
    setError('');
    setIsCopied(false);
    setOutput('');
    setIsEncrypting(false);
    
    if (!text.trim()) {
      setError(t('encrypt.error_text', 'Please enter text to encrypt.'));
      return;
    }
    if (!password.trim()) {
      setError(t('encrypt.error_pass', 'Please enter a password.'));
      return;
    }

    // Trigger lightweight entrance
    setIsEncrypting(true);

    try {
      // Instant execution without fake delay
      const result = encryptToEmojis(text, password, currentMap);
      setOutput(result);
      saveToHistory(result);
      onHistoryUpdate();
      
      await handleCopy(result);

    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleClear = () => {
    setText('');
    setOutput('');
    setError('');
    cancelCleaning();
  };

  return (
    <div className="relative">
      
      <ClipboardToast 
        isVisible={isCleaning || justCleared} 
        type={isCleaning ? 'cleaning' : 'cleared'} 
        timeLeft={timeLeft} 
        totalTime={clipboardSettings.duration}
        onDismiss={cancelCleaning}
      />
      
      <QRModal isOpen={showQR} onClose={() => setShowQR(false)} data={output} />

      {/* Modern Desktop Split Layout via grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Input Panel */}
        <div className="space-y-6 flex flex-col h-full">
          <div className="space-y-2 flex-grow flex flex-col">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {t('encrypt.label', 'Message to Encrypt')}
              </label>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                {text && (
                  <button 
                    onClick={handleClear}
                    className="text-[10px] font-medium px-2 py-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" /> {t('encrypt.clear', 'Clear')}
                  </button>
                )}
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500">
                  {text.length} {t('encrypt.chars', 'chars')}
                </span>
              </div>
            </div>
            
            <div className="relative group flex-grow flex flex-col min-h-[220px]">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('encrypt.placeholder', 'Type a secret message...')}
                className="w-full flex-grow p-6 pb-14 rounded-3xl resize-none text-base transition-all duration-500 outline-none
                  glass-card focus:border-brand-400 dark:focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/20
                  text-slate-900 dark:text-slate-100 placeholder-slate-400 shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.4)]
                  hover:shadow-[inset_0_2px_10px_rgba(0,0,0,0.08)] group-hover:border-white/40"
              />
              
              <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3">
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt" className="hidden" />
                <button 
                  onClick={triggerFileUpload}
                  className="p-2.5 rounded-xl bg-white/80 dark:bg-black/50 shadow-sm hover:shadow-md hover:bg-brand-50 dark:hover:bg-brand-500/20 text-slate-400 hover:text-brand-500 transition-all border border-transparent hover:border-brand-200 dark:hover:border-brand-500/30"
                  title={t('common.upload', 'Upload text file')}
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>

              <div className="absolute bottom-5 right-5 rtl:right-auto rtl:left-5 pointer-events-none opacity-40 group-focus-within:opacity-100 group-focus-within:text-brand-500 transition-all">
                <MessageSquare className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Configuration & Output Panel */}
        <div className="space-y-6 flex flex-col justify-between">
          
          <div className="space-y-5">
            <KeySelector onMapChange={setCurrentMap} />
            
            <div className="relative z-10">
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('encrypt.password_label', 'Encryption Password')}
                  className="w-full pl-12 pr-12 rtl:pr-12 rtl:pl-12 py-5 rounded-2xl text-md transition-all duration-500 outline-none
                    glass-card focus:border-brand-400 dark:focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/20
                    text-slate-900 dark:text-slate-100 placeholder-slate-400 font-mono tracking-wider shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.4)]
                    hover:shadow-[inset_0_2px_10px_rgba(0,0,0,0.08)] group-hover:border-white/40"
                />
                <KeyRound className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-brand-500 transition-colors" />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="mt-2">
                 <PasswordStrengthMeter password={password} />
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  className="flex items-center space-x-3 rtl:space-x-reverse p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm font-medium"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleEncrypt}
              className="relative w-full py-4 rounded-2xl font-bold text-white shadow-[0_10px_40px_rgba(168,85,247,0.4)] hover:shadow-[0_15px_50px_rgba(168,85,247,0.6)] overflow-hidden group transition-shadow duration-500"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-brand-500 via-fuchsia-500 to-indigo-600 group-hover:from-fuchsia-500 group-hover:via-indigo-500 group-hover:to-brand-500 transition-all duration-1000 bg-[length:200%_auto] group-hover:bg-[100%_center]" />
              <div className="absolute inset-[1px] rounded-2xl bg-gradient-to-t from-black/20 to-transparent z-0"></div>
              <div className="relative z-10 flex items-center justify-center space-x-3 rtl:space-x-reverse text-lg tracking-wide">
                <span>{t('encrypt.encrypt_btn', 'Encrypt')}</span>
                <Sparkles className="w-5 h-5 animate-pulse-glow" />
              </div>
            </motion.button>
          </div>

          {/* Result Card inline below actions on desktop */}
          <div className="flex-grow">
            <AnimatePresence>
              {output && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative group h-full mt-4"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-fuchsia-500 via-brand-500 to-indigo-500 rounded-[2rem] blur opacity-40 group-hover:opacity-70 transition duration-1000 animate-pulse-glow"></div>
                  <div className="relative glass-card rounded-[2rem] p-6 shadow-2xl overflow-hidden h-full flex flex-col border border-white/20">
                    <Shimmer />
                    <div className="relative z-20 flex flex-col h-full">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-2 rtl:space-x-reverse text-brand-600 dark:text-brand-400">
                          <Shield className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-wider">{t('encrypt.encrypted_label', 'Cipher')}</span>
                        </div>
                        <div className="flex space-x-1 rtl:space-x-reverse">
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setShowQR(true)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                            <QrCode className="w-4 h-4" />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => downloadFile(output, 'encrypted-message')} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                            <Download className="w-4 h-4" />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleShare(output)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                            <Share2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleCopy(output)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors bg-brand-50 dark:bg-white/5">
                            {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-brand-500 dark:text-brand-400" />}
                          </motion.button>
                        </div>
                      </div>
                      
                      <div className="p-5 rounded-2xl bg-white/30 dark:bg-black/40 border border-white/30 dark:border-white/5 text-center text-xl md:text-2xl leading-loose break-words font-emoji text-slate-800 dark:text-slate-100 shadow-[inset_0_4px_20px_rgba(0,0,0,0.1)] flex-grow flex items-center justify-center min-h-[140px] max-h-[240px] overflow-y-auto custom-scrollbar backdrop-blur-md">
                        {output}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
};
