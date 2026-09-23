import React, { useEffect, useState } from 'react';
import { X, Download, Share2, QrCode, Copy, Check } from 'lucide-react';
// @ts-ignore
import QRCode from 'qrcode';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: string;
}

export const QRModal: React.FC<QRModalProps> = ({ isOpen, onClose, data }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (isOpen && data) {
      QRCode.toDataURL(data, {
        width: 380,
        margin: 2,
        color: {
          dark: '#0B0D10',
          light: '#FFFFFF'
        }
      })
      .then((url: string) => setQrDataUrl(url))
      .catch((err: any) => console.error(err));
    }
  }, [isOpen, data]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `emojicrypt-qr-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyImage = async () => {
    if (!qrDataUrl) return;
    try {
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) {
      handleDownload();
    }
  };

  const handleShare = async () => {
    if (!qrDataUrl) return;
    try {
      const blob = await (await fetch(qrDataUrl)).blob();
      const file = new File([blob], 'emojicrypt-qr.png', { type: 'image/png' });
      
      if (navigator.share) {
        await navigator.share({
          title: 'EmojiCrypt QR',
          text: 'Encrypted Emoji Cipher QR',
          files: [file]
        });
      } else {
        handleDownload();
      }
    } catch (error) {
      handleDownload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />
      
      <div className="w-full max-w-sm bg-[#111419] border border-[#252A32] rounded-xl shadow-2xl relative z-10 p-5 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9299A5]">
            <QrCode className="w-4 h-4 text-[#9B7BFF]" />
            <span className="text-[#F1F3F5]">QR Cipher</span>
          </div>

          <button 
            onClick={onClose}
            className="text-[#626975] hover:text-[#F1F3F5] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Canvas */}
        <div className="bg-white p-3 rounded-lg border border-[#252A32] mb-4">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Cipher QR Code" className="w-56 h-56 object-contain" />
          ) : (
            <div className="w-56 h-56 flex items-center justify-center text-[#626975] text-xs">
              Generating...
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 w-full pt-1">
          <button
            type="button"
            onClick={handleCopyImage}
            className="h-8 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] text-xs text-[#F1F3F5] transition-colors flex items-center justify-center gap-1.5"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-[#43C98B]" /> : <Copy className="w-3.5 h-3.5 text-[#9299A5]" />}
            <span>{isCopied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="h-8 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] text-xs text-[#F1F3F5] transition-colors flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#9299A5]" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="h-8 rounded-md bg-[#15181D] hover:bg-[#191D23] border border-[#252A32] text-xs text-[#F1F3F5] transition-colors flex items-center justify-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5 text-[#9299A5]" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};
