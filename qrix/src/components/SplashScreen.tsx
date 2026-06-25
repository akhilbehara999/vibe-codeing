import React, { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';

const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 500); // Wait for fade out animation
    }, 2500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!visible) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-base transition-opacity duration-500 opacity-0 pointer-events-none">
         <Content />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-base transition-opacity duration-500 opacity-100">
      <Content />
    </div>
  );
};

const Content = () => (
  <div className="flex flex-col items-center space-y-4 animate-in fade-in zoom-in duration-700">
    <div className="relative">
      <div className="absolute inset-0 blur-xl bg-blob-1/50 rounded-full animate-pulse"></div>
      <QrCode size={80} className="relative text-text-primary" />
    </div>
    <h1 className="text-4xl font-bold tracking-tighter text-text-primary">Qrix</h1>
    <p className="text-text-secondary text-sm font-medium tracking-widest uppercase">Scanner & Creator</p>
  </div>
);

export default SplashScreen;
