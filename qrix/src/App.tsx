import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import SplashScreen from './components/SplashScreen';
import BottomNav from './components/BottomNav';
import AuroraBackground from './components/AuroraBackground';
import Home from './pages/Home';
import Scan from './pages/Scan';
import Create from './pages/Create';
import Library from './pages/Library';
import Settings from './pages/Settings';
import Result from './pages/Result';
import TapCard from './pages/TapCard';
import SplitBill from './pages/SplitBill';
import { getSettings } from './utils/settings';
import { cleanupHistory, saveScannedQR } from './utils/storage';
import { identifyType } from './utils/qrParser';
import { migrateToCollections } from './utils/migration';
import { categorizeQR } from './utils/categorization';
import type { ScannedQR } from './types';

function App() {
  const [showSplash, setShowSplash] = useState(() => {
    return !sessionStorage.getItem('qrix-splash-shown');
  });

  useEffect(() => {
    const initApp = async () => {
      const settings = await getSettings();
      if (settings.history.autoDeleteDays) {
        await cleanupHistory(settings.history.autoDeleteDays);
      }

      if (!localStorage.getItem('qrix_collections_migrated')) {
        await migrateToCollections();
        localStorage.setItem('qrix_collections_migrated', 'true');
      }
    };
    initApp();

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      (window as any).deferredPrompt = e;
      window.dispatchEvent(new CustomEvent('can-install-pwa'));
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    sessionStorage.setItem('qrix-splash-shown', 'true');
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const data = params.get('data');
    if (data) {
      try {
        const decoded = decodeURIComponent(escape(atob(data)));
        const type = identifyType(decoded);
        const scan: ScannedQR = {
          id: crypto.randomUUID(),
          type,
          content: decoded,
          timestamp: Date.now(),
          collection: categorizeQR({ type, content: decoded }),
          isFavorite: false,
          accessCount: 1,
          lastAccessed: Date.now(),
        };
        saveScannedQR(scan).then(() => {
          navigate('/result', { state: { scan }, replace: true });
          window.history.replaceState({}, document.title, window.location.pathname);
        });
      } catch (e) {
        console.error("Failed to parse deep link data", e);
      }
    }
  }, [navigate]);

  return (
    <div className="relative min-h-screen pb-60">
      <AuroraBackground />
      <main className="container mx-auto px-4 pt-6 max-w-lg">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/scan" element={<Scan />} />
              <Route path="/create" element={<Create />} />
              <Route path="/history" element={<Library />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/result" element={<Result />} />
              <Route path="/tap-card" element={<TapCard />} />
              <Route path="/split-bill" element={<SplitBill />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav />
    </div>
  );
}

export default App;
