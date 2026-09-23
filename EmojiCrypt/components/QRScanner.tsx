import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, AlertTriangle } from 'lucide-react';
// @ts-ignore
import jsQR from 'jsqr';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (data: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ isOpen, onClose, onScan }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string>('');
  const requestRef = useRef<number>();
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError('');
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          requestRef.current = requestAnimationFrame(scan);
        };
      }
    } catch (err) {
      console.error(err);
      setError('Camera permission denied or camera not found.');
    }
  };

  const stopCamera = () => {
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const scan = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data) {
        onScan(code.data);
        onClose();
        return; 
      }
    }
    requestRef.current = requestAnimationFrame(scan);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0D10] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[#252A32] flex items-center justify-between z-20 bg-[#111419]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F1F3F5]">
          <Camera className="w-4 h-4 text-[#9B7BFF]" />
          <span>Scan QR Cipher</span>
        </div>
        <button 
          onClick={onClose} 
          className="text-[#626975] hover:text-[#F1F3F5] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Camera View */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black">
        {error ? (
          <div className="text-center p-6 max-w-xs mx-auto text-xs text-[#E06C75] space-y-2">
            <AlertTriangle className="w-6 h-6 mx-auto opacity-80" />
            <div className="font-semibold text-sm">Camera Unavailable</div>
            <p className="text-[#9299A5]">{error}</p>
          </div>
        ) : (
          <>
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Minimal Target Frame */}
            <div className="relative z-10 w-64 h-64 border border-[#9B7BFF]/70 rounded-xl shadow-[0_0_0_1000px_rgba(0,0,0,0.6)]">
              <div className="absolute -top-7 left-0 right-0 text-center text-[11px] text-[#9299A5] font-mono">
                Align QR code within frame
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
