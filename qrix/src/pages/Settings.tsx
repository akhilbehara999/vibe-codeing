import { useState, useEffect } from 'react';
import {
  Moon, Sun, Monitor, Trash2, Info,
  ChevronRight, Shield, Github, Download, Clock,
  Smartphone, Share, PlusSquare, X, QrCode, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { clearAllHistory } from '../utils/storage';
import { getSettings, saveSettings } from '../utils/settings';
import type { AppSettings } from '../types';
import GoogleScanNotice from '../components/GoogleScanNotice';

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [canInstall, setCanInstall] = useState(!!(window as any).deferredPrompt);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);

    const handleCanInstall = () => setCanInstall(true);
    window.addEventListener('can-install-pwa', handleCanInstall);
    return () => window.removeEventListener('can-install-pwa', handleCanInstall);
  }, []);

  const handleInstallClick = async () => {
    if (canInstall) {
      const promptEvent = (window as any).deferredPrompt;
      if (!promptEvent) return;
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        (window as any).deferredPrompt = null;
        setCanInstall(false);
        setInstallSuccess(true);
        setTimeout(() => setInstallSuccess(false), 5000);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    if (!settings) return;
    const updated = await saveSettings(newSettings);
    setSettings(updated);
  };

  const handleClearHistory = async () => {
    if (confirm('Are you sure you want to clear all history? This cannot be undone.')) {
      await clearAllHistory();
      alert('History cleared successfully.');
    }
  };

  const themeOptions = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'auto', label: 'Auto', icon: Monitor },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 px-2">
      <header>
        <h1 className="text-3xl font-black text-text-primary tracking-tight">Settings</h1>
      </header>

      {/* Appearance */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">Appearance</h3>
        <div className="glass-panel p-1.5 rounded-[24px] flex">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-[18px] transition-all duration-300 ${theme === opt.id ? 'bg-text-primary text-bg-base shadow-lg scale-100' : 'text-text-secondary hover:text-text-primary scale-95 opacity-60'}`}
            >
              <opt.icon size={18} strokeWidth={2.5} />
              <span className="font-bold text-sm">{opt.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* App Installation - ALWAYS VISIBLE */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">App Experience</h3>
        <AnimatePresence mode="wait">
          {installSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full flex items-center space-x-4 p-6 bg-green-500 text-white rounded-[32px] shadow-xl"
            >
              <div className="p-2 bg-white/20 rounded-xl">
                <Check size={28} />
              </div>
              <div>
                <p className="font-black text-xl leading-tight">Qrix Installed!</p>
                <p className="text-xs font-bold opacity-80">Find it on your home screen</p>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="install-btn"
              whileTap={{ scale: 0.98 }}
              onClick={handleInstallClick}
              className="w-full flex items-center justify-between p-6 bg-text-primary text-bg-base rounded-[32px] shadow-xl group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="flex items-center space-x-5 relative z-10">
                <div className="p-3.5 bg-bg-base/10 rounded-2xl">
                  <Smartphone size={28} />
                </div>
                <div className="text-left">
                  <p className="font-black text-xl leading-tight">Install Qrix</p>
                  <p className="text-xs font-bold opacity-70">Get the full app experience</p>
                </div>
              </div>
              <ChevronRight size={24} className="relative z-10 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </motion.button>
          )}
        </AnimatePresence>
      </section>

      {/* Downloads */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">Export Settings</h3>
        <div className="glass-panel rounded-[32px] overflow-hidden p-6 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary">
                <Download size={20} />
              </div>
              <span className="font-bold text-text-primary">Default Format</span>
            </div>
            <select
              value={settings?.downloads.defaultFormat || 'png'}
              onChange={(e) => updateSettings({ downloads: { ...settings!.downloads, defaultFormat: e.target.value as any } })}
              className="bg-text-primary/5 border-none rounded-xl px-4 py-2 text-sm font-black text-text-primary focus:ring-2 focus:ring-text-primary outline-none appearance-none"
            >
              <option value="png">PNG</option>
              <option value="pdf">PDF</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary font-black text-xs w-9 h-9 flex items-center justify-center">
                Px
              </div>
              <span className="font-bold text-text-primary">Default Size</span>
            </div>
            <select
              value={settings?.downloads.defaultSize || 'medium'}
              onChange={(e) => updateSettings({ downloads: { ...settings!.downloads, defaultSize: e.target.value as any } })}
              className="bg-text-primary/5 border-none rounded-xl px-4 py-2 text-sm font-black text-text-primary focus:ring-2 focus:ring-text-primary outline-none appearance-none"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </section>

      {/* History */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">Storage</h3>

        <div className="glass-panel rounded-[32px] overflow-hidden p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary">
                <Clock size={20} />
              </div>
              <span className="font-bold text-text-primary">Auto-delete</span>
            </div>
            <select
              value={settings?.history.autoDeleteDays || 'null'}
              onChange={(e) => updateSettings({ history: { ...settings!.history, autoDeleteDays: e.target.value === 'null' ? null : parseInt(e.target.value) } })}
              className="bg-text-primary/5 border-none rounded-xl px-4 py-2 text-sm font-black text-text-primary focus:ring-2 focus:ring-text-primary outline-none appearance-none"
            >
              <option value="null">Never</option>
              <option value="7">7 Days</option>
              <option value="30">30 Days</option>
            </select>
          </div>

          <button
            onClick={handleClearHistory}
            className="w-full flex items-center justify-between p-4 bg-red-500/10 rounded-2xl hover:bg-red-500/20 transition-all group"
          >
            <div className="flex items-center space-x-4">
              <Trash2 size={20} className="text-red-500" />
              <span className="font-bold text-red-500">Clear All History</span>
            </div>
            <ChevronRight size={18} className="text-red-500/50" />
          </button>
        </div>
      </section>

      {/* About */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">About</h3>
        <div className="glass-panel rounded-[32px] overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary">
                <Info size={20} />
              </div>
              <div>
                <p className="font-bold text-text-primary">Version</p>
                <p className="text-xs font-bold text-text-secondary opacity-60">1.2.0-Aurora</p>
              </div>
            </div>
          </div>

          <a href="#" className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary">
                <Shield size={20} />
              </div>
              <p className="font-bold text-text-primary">Privacy Policy</p>
            </div>
            <ChevronRight size={18} className="text-text-secondary opacity-50" />
          </a>

          <a href="https://github.com" className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-text-primary/10 rounded-xl text-text-primary">
                <Github size={20} />
              </div>
              <p className="font-bold text-text-primary">Source Code</p>
            </div>
            <ChevronRight size={18} className="text-text-secondary opacity-50" />
          </a>
        </div>
      </section>

      {/* Tips */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] px-2">Tips & Help</h3>
        <GoogleScanNotice />
      </section>

      <footer className="text-center py-6">
        <div className="flex items-center justify-center space-x-2 mb-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <p className="text-[10px] text-text-secondary font-black uppercase tracking-[0.2em]">All Systems Offline</p>
        </div>
        <p className="text-[10px] text-text-secondary/40 font-bold uppercase tracking-widest">Designed by Aurora Team</p>
      </footer>

      {/* Install Guide Modal */}
      <AnimatePresence>
        {showInstallGuide && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-8 sm:items-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInstallGuide(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-md glass-panel p-8 rounded-[40px] shadow-2xl space-y-6"
            >
              <button
                onClick={() => setShowInstallGuide(false)}
                className="absolute top-6 right-6 p-2 bg-text-primary/10 rounded-full text-text-primary"
              >
                <X size={20} />
              </button>

              <div className="text-center space-y-2">
                <div className="w-20 h-20 bg-text-primary text-bg-base rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                  <QrCode size={40} />
                </div>
                <h2 className="text-2xl font-black text-text-primary leading-tight">Install Qrix</h2>
                <p className="text-text-secondary font-bold">Follow these steps to add Qrix to your home screen</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start space-x-4 p-4 bg-text-primary/5 rounded-2xl">
                  <div className="w-8 h-8 bg-text-primary/10 rounded-full flex items-center justify-center font-black text-text-primary flex-shrink-0">1</div>
                  <div>
                    <p className="font-bold text-text-primary">Tap the Share button</p>
                    <p className="text-xs text-text-secondary font-medium">Found at the bottom or top of your browser</p>
                    <div className="mt-2 flex items-center space-x-2 text-text-primary/60">
                        <Share size={16} /> <span className="text-[10px] font-black uppercase">Share Icon</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-text-primary/5 rounded-2xl">
                  <div className="w-8 h-8 bg-text-primary/10 rounded-full flex items-center justify-center font-black text-text-primary flex-shrink-0">2</div>
                  <div>
                    <p className="font-bold text-text-primary">Select 'Add to Home Screen'</p>
                    <p className="text-xs text-text-secondary font-medium">Scroll down in the share menu options</p>
                    <div className="mt-2 flex items-center space-x-2 text-text-primary/60">
                        <PlusSquare size={16} /> <span className="text-[10px] font-black uppercase">Add to Home Screen</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowInstallGuide(false)}
                className="w-full py-4 bg-text-primary text-bg-base rounded-[24px] font-black shadow-lg"
              >
                Got it!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Settings;
