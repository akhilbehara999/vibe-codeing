import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QrScanner from 'qr-scanner';
import { scanImageData as zbarScan } from '@undecaf/zbar-wasm';
import { X, Zap, Upload, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { saveScannedQR } from '../utils/storage';
import type { ScannedQR } from '../types';
import { identifyType, unwrapQRContent } from '../utils/qrParser';
import { categorizeQR } from '../utils/categorization';

const Scan: React.FC = () => {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [isZBarActive, setIsZBarActive] = useState(false);
  const [hasFlash, setHasFlash] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [scanningMethod, setScanningMethod] = useState<'Nimiq' | 'ZBar'>('Nimiq');

  // Fallback timer
  const fallbackTimerRef = useRef<any>(null);
  // Refocus timer
  const refocusTimerRef = useRef<any>(null);

  useEffect(() => {
    // Add active scanner class to body for UI feedback
    document.body.classList.add('scanner-active');

    const startNimiqScanner = async () => {
      if (!videoRef.current) return;

      try {
        const scanner = new QrScanner(
          videoRef.current,
          (result) => onScanSuccess(result.data),
          {
            onDecodeError: () => {
              // Ignore frequent failures
            },
            highlightScanRegion: true,
            highlightCodeOutline: true,
          }
        );

        scannerRef.current = scanner;
        await scanner.start();
        setIsCameraReady(true);

        const hasTorch = await scanner.hasFlash();
        setHasFlash(hasTorch);

        // Check for multiple cameras
        const cameras = await QrScanner.listCameras(true);
        setHasMultipleCameras(cameras.length > 1);

        // Start fallback timer (10s)
        fallbackTimerRef.current = window.setTimeout(() => {
          console.log('Switching to ZBar fallback...');
          switchToZBar();
        }, 10000);

        // Start refocus timer (3s)
        startRefocusInterval();

      } catch (err) {
        console.error("Scanner error:", err);
        setError("Camera access denied or not available.");
      }
    };

    startNimiqScanner();

    return () => {
      document.body.classList.remove('scanner-active');
      if (scannerRef.current) {
        scannerRef.current.destroy();
      }
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      if (refocusTimerRef.current) clearInterval(refocusTimerRef.current);
    };
  }, []);

  const startRefocusInterval = () => {
    if (refocusTimerRef.current) window.clearInterval(refocusTimerRef.current);
    refocusTimerRef.current = window.setInterval(async () => {
      if (scannerRef.current) {
        try {
          const stream = (scannerRef.current as any).$video.srcObject as MediaStream;
          const track = stream.getVideoTracks()[0];
          const capabilities = track.getCapabilities() as any;
          if (capabilities.focusMode && capabilities.focusMode.includes('continuous')) {
            await track.applyConstraints({
              advanced: [{ focusMode: 'continuous' }] as any
            });
          }
        } catch (e) {
          // Refocus might fail on some devices, ignore
        }
      }
    }, 3000);
  };

  const switchToZBar = async () => {
    if (scannerRef.current) {
      // Keep the video running but stop the Nimiq engine if possible,
      // or just overlay ZBar logic. QrScanner.stop() stops the stream too.
      // So we'll keep it running and just use the video element.
      setScanningMethod('ZBar');
      setIsZBarActive(true);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const processZBarFrame = async () => {
        if (!isZBarActive || !videoRef.current || !ctx) return;

        try {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          ctx.drawImage(videoRef.current, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

          const results = await zbarScan(imageData);
          if (results.length > 0) {
            onScanSuccess(results[0].decode());
            return;
          }
        } catch (e) {
          console.error('ZBar error:', e);
        }

        if (scanningMethod === 'ZBar') {
          requestAnimationFrame(processZBarFrame);
        }
      };

      processZBarFrame();
    }
  };

  const onScanSuccess = async (decodedText: string) => {
    // Stop all timers and scanner
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    if (refocusTimerRef.current) clearInterval(refocusTimerRef.current);

    if (scannerRef.current) {
      scannerRef.current.destroy();
    }

    // Haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(100);
    }

    const unwrappedContent = unwrapQRContent(decodedText);
    const type = identifyType(unwrappedContent);
    const newScan: ScannedQR = {
      id: crypto.randomUUID(),
      type,
      content: unwrappedContent,
      timestamp: Date.now(),
      collection: categorizeQR({ type, content: unwrappedContent }),
      isFavorite: false,
      accessCount: 1,
      lastAccessed: Date.now(),
    };

    await saveScannedQR(newScan);
    navigate('/result', { state: { scan: newScan } });
  };

  const toggleFlash = async () => {
    if (!scannerRef.current || !hasFlash) return;
    try {
      await scannerRef.current.toggleFlash();
      setIsFlashOn(scannerRef.current.isFlashOn());
    } catch (err) {
      console.error("Flash error:", err);
    }
  };

  const flipCamera = async () => {
    // QrScanner handles camera switching better if we list and pick
    if (!scannerRef.current) return;
    // For simplicity with qr-scanner, we can just destroy and restart with opposite facing mode
    // but qr-scanner usually picks environment by default.
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      try {
        const result = await QrScanner.scanImage(file);
        onScanSuccess(typeof result === 'string' ? result : (result as any).data);
      } catch (err) {
        // Try ZBar for image too
        try {
            const img = new Image();
            img.src = URL.createObjectURL(file);
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

            const results = await zbarScan(imageData);
            if (results.length > 0) {
                onScanSuccess(results[0].decode());
                return;
            }
        } catch (e2) {}
        setError("Could not find a QR code in this image.");
        window.setTimeout(() => setError(null), 3000);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-40 flex flex-col">
      <header className="p-4 flex items-center justify-between text-white bg-black/50 backdrop-blur-md z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full">
          <X size={24} />
        </button>
        <div className="flex flex-col items-center">
            <h2 className="text-lg font-semibold">Scan QR Code</h2>
            {isCameraReady && (
                <span className="text-[10px] uppercase tracking-widest opacity-60">
                    Engine: {scanningMethod}
                </span>
            )}
        </div>
        <div className="flex space-x-2 w-10">
          {hasFlash && (
            <button
              onClick={toggleFlash}
              className={`p-2 rounded-full ${isFlashOn ? 'bg-yellow-400 text-black' : 'hover:bg-white/10 text-white'}`}
            >
              <Zap size={24} />
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 relative flex items-center justify-center overflow-hidden bg-black">
        <video ref={videoRef} className="w-full h-full object-cover"></video>

        {!error && isCameraReady && (
          <>
            {/* Darkened overlay around the scan area */}
            <div className="absolute inset-0 bg-black/40 pointer-events-none">
              <div className="absolute inset-0" style={{
                clipPath: 'polygon(0% 0%, 0% 100%, 50% 100%, 50% calc(50% - 140px), calc(50% - 140px) calc(50% - 140px), calc(50% - 140px) calc(50% + 140px), calc(50% + 140px) calc(50% + 140px), calc(50% + 140px) calc(50% - 140px), 50% calc(50% - 140px), 50% 100%, 100% 100%, 100% 0%)'
              }}></div>
            </div>

            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-[280px] h-[280px] relative">
                {/* Corners with glow */}
                <div className="absolute top-0 left-0 w-12 h-12 border-t-[6px] border-l-[6px] border-text-primary rounded-tl-3xl shadow-[0_0_15px_rgba(243,244,244,0.5)]"></div>
                <div className="absolute top-0 right-0 w-12 h-12 border-t-[6px] border-r-[6px] border-text-primary rounded-tr-3xl shadow-[0_0_15px_rgba(243,244,244,0.5)]"></div>
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-[6px] border-l-[6px] border-text-primary rounded-bl-3xl shadow-[0_0_15px_rgba(243,244,244,0.5)]"></div>
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-[6px] border-r-[6px] border-text-primary rounded-br-3xl shadow-[0_0_15px_rgba(243,244,244,0.5)]"></div>

                {/* Scanning animation line */}
                <div className="absolute top-0 left-2 right-2 h-1 bg-gradient-to-r from-transparent via-text-primary to-transparent shadow-[0_0_15px_var(--text-primary)] animate-scan-line"></div>
              </div>

              <div className="absolute bottom-[15%] left-0 right-0 text-center px-6">
                <p className="text-white/80 text-sm font-medium tracking-wide animate-pulse">
                  Align QR code within the frame to scan
                </p>
              </div>
            </div>
          </>
        )}

        {!isCameraReady && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-4">
                <Loader2 size={40} className="animate-spin text-text-primary" />
                <p className="text-sm font-medium opacity-60">Initializing camera...</p>
            </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
            <div className="bg-red-500/20 backdrop-blur-md p-6 rounded-3xl border border-red-500/50 max-w-xs">
              <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
              <p className="text-white font-medium">{error}</p>
            </div>
          </div>
        )}
      </div>

      <footer className="p-8 pb-32 flex items-center justify-center space-x-8 bg-black/50 backdrop-blur-md z-10">
        <label className="flex flex-col items-center space-y-2 cursor-pointer group">
          <div className="w-14 h-14 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center transition-colors">
            <Upload size={24} className="text-white" />
          </div>
          <span className="text-xs text-white/70 font-medium">Upload</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
        </label>

        {hasMultipleCameras && (
          <button onClick={flipCamera} className="flex flex-col items-center space-y-2 group">
            <div className="w-14 h-14 rounded-full bg-white/10 group-hover:bg-white/20 flex items-center justify-center transition-colors">
              <RefreshCw size={24} className="text-white" />
            </div>
            <span className="text-xs text-white/70 font-medium">Flip</span>
          </button>
        )}
      </footer>

      <style>{`
        @keyframes scan-line {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          50% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 2s ease-in-out infinite;
        }
        video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .qr-scanner-hl {
            border: 2px solid var(--text-primary) !important;
            border-radius: 12px !important;
            box-shadow: 0 0 20px rgba(var(--text-primary-rgb), 0.5) !important;
        }
      `}</style>
    </div>
  );
};

export default Scan;
