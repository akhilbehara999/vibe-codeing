import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EncryptPanel } from './components/EncryptPanel';
import { DecryptPanel } from './components/DecryptPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { AboutModal } from './components/AboutModal';
import { useLanguage } from './contexts/LanguageContext';
import { Lock, Unlock, Moon, Sun, Sparkles, Info } from 'lucide-react';

const App: React.FC = () => {
  const { t, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [isDark, setIsDark] = useState(true);
  const [historyTrigger, setHistoryTrigger] = useState(0);
  const [showAbout, setShowAbout] = useState(false);
  
  // Mouse tracking context for the background
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className={`min-h-screen relative flex flex-col items-center py-8 px-4 sm:px-6 lg:px-8 overflow-hidden font-sans
      ${isDark ? 'bg-appbg-dark' : 'bg-appbg-light'}`} dir={dir}>
      
      {/* Animated Background Orbs - Much richer and more dynamic */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
         <motion.div 
           animate={{ x: mousePosition.x / 25, y: mousePosition.y / 25 }}
           transition={{ type: 'spring', damping: 60, stiffness: 40 }}
           className={`absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] opacity-40 animate-blob mix-blend-screen
           ${isDark ? 'bg-brand-700/40' : 'bg-brand-300/50'}`}></motion.div>
         <motion.div 
           animate={{ x: mousePosition.x / -30, y: mousePosition.y / -30 }}
           transition={{ type: 'spring', damping: 50, stiffness: 50 }}
           className={`absolute top-[20%] right-[-10%] w-[500px] h-[500px] rounded-full blur-[120px] opacity-30 animate-blob animation-delay-2000 mix-blend-screen
           ${isDark ? 'bg-fuchsia-800/30' : 'bg-fuchsia-200/50'}`}></motion.div>
         <motion.div 
           animate={{ x: mousePosition.x / 40, y: mousePosition.y / -40 }}
           transition={{ type: 'spring', damping: 70, stiffness: 30 }}
           className={`absolute bottom-[-20%] left-[10%] w-[800px] h-[800px] rounded-full blur-[150px] opacity-20 animate-blob animation-delay-4000 mix-blend-screen
           ${isDark ? 'bg-cyan-900/40' : 'bg-cyan-200/40'}`}></motion.div>
      </div>

      <div className="w-full max-w-5xl z-10 flex flex-col items-center relative">
        
        {/* Header */}
        <header className="w-full max-w-2xl flex justify-between items-center mb-10 px-2 mx-auto">
           <div className="flex items-center space-x-4 rtl:space-x-reverse group cursor-default">
              <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 via-fuchsia-500 to-indigo-600 shadow-[0_0_40px_rgba(168,85,247,0.4)] group-hover:shadow-[0_0_60px_rgba(168,85,247,0.6)] transition-all duration-500">
                 <div className="absolute inset-[1px] rounded-2xl bg-gradient-to-br from-white/20 to-transparent backdrop-blur-sm z-0"></div>
                 <Sparkles className="w-6 h-6 text-white relative z-10 animate-pulse-glow" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-2xl tracking-tighter text-slate-900 dark:text-white leading-tight">
                  {t('app.title', 'Emoji')}<span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-fuchsia-500">Crypt</span>
                </h1>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-[0.2em] mt-0.5 opacity-80">{t('app.subtitle', 'Secure & Playful')}</p>
              </div>
           </div>
           
           <div className="flex items-center space-x-3 rtl:space-x-reverse">

             <button
              onClick={() => setIsDark(!isDark)}
              className="relative p-3 rounded-2xl bg-white/40 dark:bg-white/5 border border-white/20 dark:border-white/10 shadow-lg backdrop-blur-xl hover:bg-white/60 dark:hover:bg-white/10 hover:-translate-y-0.5 transition-all overflow-hidden"
             >
               <AnimatePresence mode="wait">
                 {isDark ? (
                   <motion.div key="moon" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Moon className="w-5 h-5 text-indigo-300" />
                   </motion.div>
                 ) : (
                   <motion.div key="sun" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Sun className="w-5 h-5 text-orange-500" />
                   </motion.div>
                 )}
               </AnimatePresence>
             </button>
           </div>
        </header>

        {/* Tactile Tab Switcher */}
        <div className="relative p-1.5 rounded-2xl glass-card flex w-full max-w-md mx-auto mb-10 shadow-xl overflow-hidden group">
           <motion.div 
             className="absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-r from-brand-500 to-fuchsia-500 shadow-lg z-0"
             initial={false}
             animate={{ 
               left: dir === 'rtl' 
                 ? (activeTab === 'encrypt' ? 'calc(50% + 0px)' : '6px')
                 : (activeTab === 'encrypt' ? '6px' : '50%'),
               width: 'calc(50% - 6px)',
             }}
             transition={{ type: 'spring', stiffness: 400, damping: 30 }}
           />

           <button onClick={() => setActiveTab('encrypt')} className="relative z-10 flex-1 flex items-center justify-center py-3.5 text-sm font-bold text-center transition-all duration-300 rounded-xl">
              <span className={`flex items-center space-x-2 rtl:space-x-reverse ${activeTab === 'encrypt' ? 'text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
                <Lock className={`w-4 h-4 ${activeTab === 'encrypt' ? 'animate-pulse' : ''}`} />
                <span>{t('tabs.encrypt', 'Encrypt')}</span>
              </span>
           </button>
           <button onClick={() => setActiveTab('decrypt')} className="relative z-10 flex-1 flex items-center justify-center py-3.5 text-sm font-bold text-center transition-all duration-300 rounded-xl">
              <span className={`flex items-center space-x-2 rtl:space-x-reverse ${activeTab === 'decrypt' ? 'text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
                <Unlock className={`w-4 h-4 ${activeTab === 'decrypt' ? 'animate-pulse' : ''}`} />
                <span>{t('tabs.decrypt', 'Decrypt')}</span>
              </span>
           </button>
        </div>

        {/* Main Card */}
        <motion.div 
          layout
          className="w-full relative glass-card rounded-[2.5rem]"
        >
          <div className="relative p-6 sm:p-10">
            <AnimatePresence mode="wait">
                {activeTab === 'encrypt' ? (
                 <motion.div key="encrypt" initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(10px)', y: -20 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
                    <EncryptPanel 
                      onHistoryUpdate={() => setHistoryTrigger(prev => prev + 1)} 
                      clipboardSettings={{ enabled: true, duration: 120000 }}
                    />
                 </motion.div>
               ) : (
                 <motion.div key="decrypt" initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(10px)', y: -20 }} transition={{ duration: 0.3, ease: 'easeOut' }}>
                    <DecryptPanel 
                      clipboardSettings={{ enabled: true, duration: 120000 }}
                    />
                 </motion.div>
               )}
            </AnimatePresence>
          </div>
        </motion.div>

        <HistoryPanel refreshTrigger={historyTrigger} />
        
        {/* Footer */}
        <footer className="mt-4 mb-8 text-center opacity-60 hover:opacity-100 transition-opacity">
           <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em]">
             {t('app.footer', 'Built with AI & React')}
           </p>
        </footer>

      </div>

      {/* Floating Info Button */}
      <button
        onClick={() => setShowAbout(true)}
        className="fixed bottom-8 right-8 rtl:right-auto rtl:left-8 z-40 p-4 rounded-2xl glass-card shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_8px_30px_rgba(168,85,247,0.3)] text-slate-600 hover:text-brand-500 dark:text-slate-300 dark:hover:text-brand-400 transition-all hover:scale-105 active:scale-95 group overflow-hidden"
        aria-label="About App"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-fuchsia-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <Info className="w-6 h-6 relative z-10 group-hover:animate-float" />
      </button>

      <AboutModal isOpen={showAbout} onClose={() => setShowAbout(false)} />
    </div>
  );
};

export default App;
