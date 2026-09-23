import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Camera, QrCode, Globe, Mail, Wifi, User,
  FileText, ChevronRight, MapPin, Plus,
  Sparkles, ArrowRightLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getScannedHistory } from '../utils/storage';
import type { ScannedQR } from '../types';
import { parseVCard } from '../utils/qrParser';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [recentScans, setRecentScans] = useState<ScannedQR[]>([]);
  const [showInactivityPrompt, setShowInactivityPrompt] = useState(false);
  const inactivityTimerRef = useRef<any>(null);

  useEffect(() => {
    getScannedHistory().then(history => {
      setRecentScans(history.slice(0, 5));
    });

    // Inactivity timer for shimmering prompt
    const resetTimer = () => {
      if (inactivityTimerRef.current) window.clearTimeout(inactivityTimerRef.current);
      setShowInactivityPrompt(false);
      inactivityTimerRef.current = window.setTimeout(() => {
        setShowInactivityPrompt(true);
      }, 10000);
    };

    resetTimer();
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('touchstart', resetTimer);

    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, []);

  const getTypeIcon = (type: string, content: string) => {
    if (type === 'url') {
      try {
        const domain = new URL(content).hostname;
        return (
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
              alt="favicon"
              className="w-6 h-6"
              onError={(e) => {
                (e.target as HTMLImageElement).src = ''; // Fallback to Globe
                (e.target as HTMLImageElement).className = 'hidden';
              }}
            />
            <Globe size={20} className="text-blue-400 absolute" />
          </div>
        );
      } catch (e) {
        return <Globe size={20} className="text-blue-400" />;
      }
    }

    switch (type) {
      case 'email': return <Mail size={20} className="text-red-400" />;
      case 'wifi': return <Wifi size={20} className="text-green-400" />;
      case 'contact':
      case 'vcard': return <User size={20} className="text-purple-400" />;
      case 'geo': return <MapPin size={20} className="text-orange-400" />;
      default: return <FileText size={20} className="text-gray-400" />;
    }
  };

  const formatRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="space-y-8 pb-10">
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-text-primary/10 rounded-2xl">
            <QrCode className="text-text-primary" size={28} />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-text-primary">Qrix</h1>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/tap-card')}
            className="glass-panel p-6 rounded-[32px] flex flex-col items-center justify-center space-y-3 border-white/10 group"
        >
            <div className="w-12 h-12 rounded-2xl bg-text-primary/10 text-text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <User size={24} />
            </div>
            <div className="text-center">
                <p className="font-black text-sm text-text-primary leading-tight">My Tap Card</p>
                <p className="text-[10px] font-bold text-text-secondary opacity-60">Digital Business Card</p>
            </div>
        </motion.button>
        <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/split-bill')}
            className="glass-panel p-6 rounded-[32px] flex flex-col items-center justify-center space-y-3 border-white/10 group"
        >
            <div className="w-12 h-12 rounded-2xl bg-text-primary/10 text-text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowRightLeft size={24} />
            </div>
            <div className="text-center">
                <p className="font-black text-sm text-text-primary leading-tight">Split Bill</p>
                <p className="text-[10px] font-bold text-text-secondary opacity-60">Quick UPI Splitting</p>
            </div>
        </motion.button>
      </div>

      {/* Main Scan CTA */}
      <div className="relative">
        <motion.button
          onClick={() => navigate('/scan')}
          whileTap={{ scale: 0.95 }}
          className="w-full aspect-[4/5] max-h-[380px] rounded-[40px] p-8 flex flex-col items-center justify-center space-y-6 relative overflow-hidden group shadow-2xl glass-panel border-white/20"
        >
          {/* Animated Background blobs */}
          <div className="absolute inset-0 bg-gradient-to-br from-text-primary/10 to-transparent z-0"></div>

          <motion.div
            animate={showInactivityPrompt ? {
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            } : {}}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-0 right-0 w-64 h-64 bg-blob-1/20 blur-3xl rounded-full -mr-32 -mt-32"
          ></motion.div>
          <motion.div
            animate={showInactivityPrompt ? {
                scale: [1, 1.3, 1],
                opacity: [0.2, 0.5, 0.2]
              } : {}}
              transition={{ duration: 3, repeat: Infinity, delay: 1 }}
            className="absolute bottom-0 left-0 w-64 h-64 bg-blob-2/20 blur-3xl rounded-full -ml-32 -mb-32"
          ></motion.div>

          <div className="relative z-20">
            <div className="w-28 h-28 rounded-full bg-text-primary flex items-center justify-center text-bg-base shadow-2xl group-hover:scale-110 transition-transform duration-500">
              <Camera size={48} strokeWidth={2.5} />
            </div>

            <AnimatePresence>
                {showInactivityPrompt && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        className="absolute -top-2 -right-2 bg-amber-400 text-black p-2 rounded-full shadow-lg"
                    >
                        <Sparkles size={20} fill="currentColor" />
                    </motion.div>
                )}
            </AnimatePresence>
          </div>

          <div className="relative z-20 text-center">
            <h2 className="text-3xl font-black text-text-primary">Tap to Scan</h2>
            <p className="text-text-secondary mt-2 font-medium opacity-80">Point at any QR code</p>
          </div>

          {/* Shimmer overlay for prompt */}
          {showInactivityPrompt && (
            <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12 z-10"
            />
          )}
        </motion.button>
      </div>

      {/* Recent Scans */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-black text-text-primary">Recent Scans</h3>
          <Link to="/history" className="text-sm font-bold text-text-secondary hover:text-text-primary flex items-center transition-colors">
            View all <ChevronRight size={18} className="ml-1" />
          </Link>
        </div>

        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {recentScans.length > 0 ? (
              recentScans.map((scan, index) => (
                <motion.div
                  key={scan.id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -50 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  onClick={() => navigate('/result', { state: { scan } })}
                  className="glass-panel p-4 rounded-[28px] flex items-center justify-between cursor-pointer group transition-all hover:translate-x-1 active:scale-98 border-white/10"
                >
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      {getTypeIcon(scan.type, scan.content)}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-text-primary truncate max-w-[160px] text-lg">
                        {(() => {
                          if (scan.type === 'split_bill') {
                            try {
                              const data = JSON.parse(scan.content);
                              return `Split Bill: ₹${data.total}`;
                            } catch (e) { return 'Split Bill'; }
                          }
                          if (scan.type === 'vcard' || scan.type === 'contact') {
                            const vcard = parseVCard(scan.content);
                            return vcard?.name || 'Contact';
                          }
                          return scan.content;
                        })()}
                      </span>
                      <span className="text-[10px] text-text-secondary font-black uppercase tracking-[0.2em] mt-0.5">
                        {scan.type} • {formatRelativeTime(scan.timestamp)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {scan.type === 'vcard' && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate('/result', { state: { scan } });
                            }}
                            className="bg-text-primary/10 hover:bg-text-primary/20 text-text-primary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1"
                        >
                            <Plus size={14} />
                            <span>Add</span>
                        </button>
                    )}
                    <ChevronRight size={22} className="text-text-secondary group-hover:text-text-primary transition-colors" />
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 glass-panel rounded-[32px] border-dashed border-text-primary/20"
              >
                <div className="inline-flex p-4 bg-text-primary/5 rounded-full mb-4">
                    <Camera className="text-text-secondary" size={32} />
                </div>
                <p className="text-text-secondary font-bold italic px-8">
                  No scans yet. Your future scans will appear here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};

export default Home;
