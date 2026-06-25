import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { decryptFromEmojis } from '../utils/cipher';
import { DEFAULT_MAP } from '../utils/constants';
import { KeySelector } from './KeySelector';
import { Shake } from './animations/Shake';
import { Confetti } from './animations/Confetti';
import { useClipboardCleaner } from '../hooks/useClipboardCleaner';
import { useFileHandler } from '../hooks/useFileHandler';
import { useShareHandler } from '../hooks/useShareHandler';
import { ClipboardToast } from './ClipboardToast';
import { Unlock, KeyRound, MessageSquare, Eye, EyeOff, AlertTriangle, CheckCircle2, Upload, Download, Copy, Check, QrCode, Share2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { QRScanner } from './QRScanner';

interface DecryptPanelProps {
  clipboardSettings: { enabled: boolean; duration: number };
}

export const DecryptPanel: React.FC<DecryptPanelProps> = ({ clipboardSettings }) => {
  const { t } = useLanguage();
  const [emojiText, setEmojiText] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [currentMap, setCurrentMap] = useState<string[]>(DEFAULT_MAP);
  const [isCopied, setIsCopied] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  
  // Animation Triggers
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [confettiTrigger, setConfettiTrigger] = useState(false);

  // Custom Hooks
  const { copySecurely, cancelCleaning, timeLeft, isCleaning, justCleared } = useClipboardCleaner(clipboardSettings);
  
  const handleCopy = async (content: string) => {
    try {
      await copySecurely(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) { console.error(e); }
  };

  const { fileInputRef, handleFileUpload, triggerFileUpload, downloadFile } = useFileHandler((content) => setEmojiText(content));
  const { handleShare } = useShareHandler(handleCopy);

  const handleDecrypt = () => {
    setError('');
    setOutput('');
    setConfettiTrigger(false);

    if (!emojiText.trim()) {
      setError(t('decrypt.error_text', 'Please enter emoji cipher.'));
      setShakeTrigger(prev => prev + 1);
      return;
    }
    if (!password.trim()) {
      setError(t('decrypt.error_pass', 'Please enter a password.'));
      setShakeTrigger(prev => prev + 1);
      return;
    }

    try {
      // Instant execution without fake delay
      const result = decryptFromEmojis(emojiText, password, currentMap);
      setOutput(result);
      setConfettiTrigger(true); // Success!
    } catch (err: any) {
      setError(t('decrypt.failed', 'Decryption failed. Checked password or key.'));
      setShakeTrigger(prev => prev + 1);
    }
  };

  const handleScan = (data: string) => {
    setEmojiText(data);
  };

  return (
    <div className="relative">
      <Confetti active={confettiTrigger} />
      
      <ClipboardToast 
        isVisible={isCleaning || justCleared} 
        type={isCleaning ? 'cleaning' : 'cleared'} 
        timeLeft={timeLeft} 
        totalTime={clipboardSettings.duration}
        onDismiss={cancelCleaning}
      />

      <QRScanner isOpen={showScanner} onClose={() => setShowScanner(false)} onScan={handleScan} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Emoji Input */}
        <div className="space-y-6 flex flex-col h-full">
          <div className="space-y-2 flex-grow flex flex-col">
            <div className="flex justify-between items-center px-1">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {t('decrypt.label', 'Encrypted Emoji Cipher')}
              </label>
              {emojiText && (
                <button 
                  onClick={() => {setEmojiText(''); setOutput(''); setError(''); cancelCleaning();}}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors"
                >
                  {t('decrypt.clear', 'Clear')}
                </button>
              )}
            </div>
            
            <div className="relative group flex-grow flex flex-col min-h-[220px]">
              <textarea
                value={emojiText}
                onChange={(e) => setEmojiText(e.target.value)}
                placeholder={t('decrypt.placeholder', 'Paste emoji cipher here...')}
                className="w-full flex-grow p-6 pb-14 rounded-3xl resize-none font-emoji text-xl tracking-widest transition-all duration-500 outline-none
                  glass-card focus:border-emerald-400 dark:focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-500/20
                  text-slate-900 dark:text-slate-100 placeholder-slate-400 custom-scrollbar shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.4)]
                  hover:shadow-[inset_0_2px_10px_rgba(0,0,0,0.08)] group-hover:border-white/40"
              />
              
              <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3 flex flex-col gap-2">
                <button 
                  onClick={() => setShowScanner(true)}
                  className="p-2.5 rounded-xl bg-white/80 dark:bg-black/50 shadow-sm hover:shadow-md hover:bg-emerald-50 dark:hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-500 transition-all border border-transparent hover:border-emerald-200 dark:hover:border-emerald-500/30"
                  title={t('qr.scan_btn', 'Scan QR Code')}
                >
                  <QrCode className="w-4 h-4" />
                </button>
                
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".txt" className="hidden" />
                <button 
                  onClick={triggerFileUpload}
                  className="p-2.5 rounded-xl bg-white/80 dark:bg-black/50 shadow-sm hover:shadow-md hover:bg-emerald-50 dark:hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-500 transition-all border border-transparent hover:border-emerald-200 dark:hover:border-emerald-500/30"
                  title={t('common.upload', 'Upload file')}
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>

              <div className="absolute bottom-5 right-5 rtl:right-auto rtl:left-5 pointer-events-none opacity-40 group-focus-within:opacity-100 group-focus-within:text-emerald-500 transition-all">
                <MessageSquare className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Configuration & Decryption */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <KeySelector onMapChange={setCurrentMap} disableGeneration={false} />

            <Shake trigger={shakeTrigger}>
              <div className="relative group z-10">
                <motion.input
                  animate={error ? { borderColor: ["#ef4444", "rgba(239, 68, 68, 0.2)", "rgba(255,255,255,0.1)"] } : {}}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('decrypt.password_label', 'Decryption Password')}
                  className={`w-full pl-12 pr-12 rtl:pr-12 rtl:pl-12 py-5 rounded-2xl text-md transition-all duration-500 outline-none
                    glass-card ${error ? 'border-red-500/50 text-red-500 ring-4 ring-red-500/20' : 'focus:border-emerald-400 dark:focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-500/20'}
                    ${error ? 'text-red-900 dark:text-red-200 cursor-not-allowed' : 'text-slate-900 dark:text-slate-100'} placeholder-slate-400 font-mono tracking-wider shadow-[inset_0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.4)]
                    hover:shadow-[inset_0_2px_10px_rgba(0,0,0,0.08)] group-hover:border-white/40`}
                />
                <KeyRound className={`absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${error ? 'text-red-400' : 'text-slate-400 group-focus-within:text-emerald-500'}`} />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-slate-400 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Shake>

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
              onClick={handleDecrypt}
              className="relative w-full py-4 rounded-2xl font-bold text-white shadow-[0_10px_40px_rgba(16,185,129,0.4)] hover:shadow-[0_15px_50px_rgba(16,185,129,0.6)] overflow-hidden group transition-shadow duration-500"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 group-hover:from-cyan-500 group-hover:via-teal-500 group-hover:to-emerald-500 transition-all duration-1000 bg-[length:200%_auto] group-hover:bg-[100%_center]" />
              <div className="absolute inset-[1px] rounded-2xl bg-gradient-to-t from-black/20 to-transparent z-0"></div>
              <div className="relative z-10 flex items-center justify-center space-x-3 rtl:space-x-reverse text-lg tracking-wide">
                <span>{t('decrypt.decrypt_btn', 'Decrypt')}</span>
                <Unlock className="w-5 h-5 animate-pulse-glow" />
              </div>
            </motion.button>
          </div>

          <div className="flex-grow">
            <AnimatePresence>
              {output && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative mt-4 h-full"
                >
                  <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent"></div>
                  <div className="pt-6 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="text-sm font-bold uppercase tracking-wider">{t('decrypt.success_label', 'Restored Message')}</span>
                      </div>
                      <div className="flex space-x-1 rtl:space-x-reverse">
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => downloadFile(output, 'decrypted-message')} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                          <Download className="w-4 h-4" />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleShare(output)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors">
                          <Share2 className="w-4 h-4" />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => handleCopy(output)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 transition-colors bg-emerald-50 dark:bg-white/5">
                          {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                        </motion.button>
                      </div>
                    </div>
                    
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
                      className="w-full p-6 rounded-3xl bg-emerald-50/60 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-500/30 
                        text-left text-lg font-medium text-slate-800 dark:text-slate-100 shadow-[inset_0_4px_20px_rgba(16,185,129,0.1)] flex-grow flex items-start justify-start whitespace-pre-wrap min-h-[140px] max-h-[240px] overflow-y-auto custom-scrollbar backdrop-blur-md"
                    >
                      {output}
                    </motion.div>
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
