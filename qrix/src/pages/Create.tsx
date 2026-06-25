import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Type, Globe, Mail, Wifi, User, Settings,
  FileImage, FileText as FilePdf,
  Check, Palette, ArrowRightLeft
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { saveAs } from 'file-saver';
import { saveCreatedQR } from '../utils/storage';
import type { CreatedQR } from '../types';
import GoogleScanNotice from '../components/GoogleScanNotice';

type QRType = 'text' | 'url' | 'email' | 'wifi' | 'contact' | 'vcard';

const Create: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const editItem = location.state?.edit as CreatedQR | undefined;

  const [type, setType] = useState<QRType>((editItem?.type as QRType) || 'text');
  const [formData, setFormData] = useState<any>(editItem?.inputData || {});
  const [customization, setCustomization] = useState({
    size: editItem?.customization?.size || 'medium' as 'small' | 'medium' | 'large',
    errorCorrection: (editItem?.customization?.errorCorrection as 'L' | 'M' | 'Q' | 'H') || 'H',
    foregroundColor: editItem?.customization?.foregroundColor || '#000000',
    backgroundColor: editItem?.customization?.backgroundColor || '#ffffff',
    logo: editItem?.customization?.logo || '',
    includeMargin: editItem?.customization?.includeMargin ?? true,
  });
  const [showCustom, setShowCustom] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editItem) {
      setType(editItem.type as QRType);
      setFormData(editItem.inputData);
      setCustomization({
        size: editItem.customization.size,
        errorCorrection: editItem.customization.errorCorrection,
        foregroundColor: editItem.customization.foregroundColor,
        backgroundColor: editItem.customization.backgroundColor,
        logo: editItem.customization.logo || '',
        includeMargin: editItem.customization.includeMargin ?? true,
      });
    }
  }, [editItem]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getQRContent = () => {
    switch (type) {
      case 'url':
        if (!formData.url) return '';
        return formData.url.match(/^https?:\/\//i) ? formData.url : `https://${formData.url}`;
      case 'email':
        if (!formData.email) return '';
        return `mailto:${formData.email}?subject=${encodeURIComponent(formData.subject || '')}&body=${encodeURIComponent(formData.body || '')}`;
      case 'wifi':
        if (!formData.ssid) return '';
        return `WIFI:T:${formData.encryption || 'WPA'};S:${formData.ssid};P:${formData.password || ''};H:${formData.hidden ? 'true' : 'false'};;`;
      case 'contact':
      case 'vcard': {
        const phoneType = formData.phoneType || 'CELL';
        const fullName = formData.name || '';
        const nameParts = fullName.trim().split(/\s+/);
        let lastName = '';
        let firstName = '';

        if (nameParts.length > 1) {
          lastName = nameParts[nameParts.length - 1];
          firstName = nameParts.slice(0, -1).join(' ');
        } else {
          firstName = nameParts[0] || '';
        }

        const vcardLines = [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${fullName}`,
          `N:${lastName || ''};${firstName || ''};;;`,
          formData.title ? `TITLE:${formData.title}` : null,
          formData.organization ? `ORG:${formData.organization}` : null,
          formData.phone ? `TEL;TYPE=${phoneType},VOICE:${formData.phone}` : null,
          formData.email ? `EMAIL;TYPE=internet,work:${formData.email}` : null,
          'END:VCARD'
        ];
        return vcardLines.filter(line => line !== null).join('\r\n');
      }
      default: return formData.text || '';
    }
  };

  const getWrappedQRContent = (content: string) => {
    if (!content) return '';
    try {
      const encoded = btoa(unescape(encodeURIComponent(content)));
      return `https://qr-qrix.netlify.app/?data=${encoded}`;
    } catch (e) {
      return content;
    }
  };

  const rawContent = getQRContent();
  const qrContent = getWrappedQRContent(rawContent);

  const [hasSaved, setHasSaved] = useState(false);

  // Reset hasSaved when form data or customization changes
  useEffect(() => {
    setHasSaved(false);
  }, [formData, customization, type]);

  const getSizeValue = () => {
    switch (customization.size) {
      case 'small': return 200;
      case 'large': return 400;
      default: return 300;
    }
  };

  const downloadPNG = async () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      if (ctx) {
        const textHeight = 40;
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height + textHeight;

        ctx.fillStyle = customization.backgroundColor;
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.drawImage(canvas, 0, 0);

        ctx.fillStyle = customization.foregroundColor;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Tip: Use Google Lens or Device Camera for best results', tempCanvas.width / 2, canvas.height + 20);

        const dataUrl = tempCanvas.toDataURL('image/png');
        saveAs(dataUrl, `qrix-qr-${type}-${Date.now()}.png`);
        if (!hasSaved) saveToHistory(dataUrl);
      }
    }
  };

  const downloadPDF = async () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      pdf.setFontSize(16);
      pdf.text(`Qrix QR Code - ${type.toUpperCase()}`, 105, 20, { align: 'center' });
      pdf.addImage(dataUrl, 'PNG', 55, 40, 100, 100);

      pdf.setFontSize(10);
      pdf.setTextColor(100);
      pdf.text('Tip: Use Google Lens or your device\'s camera app for best scanning results', 105, 145, { align: 'center' });

      pdf.setTextColor(0);
      pdf.text(`Content: ${rawContent.substring(0, 50)}${rawContent.length > 50 ? '...' : ''}`, 105, 160, { align: 'center' });
      pdf.save(`qrix-qr-${type}-${Date.now()}.pdf`);
      if (!hasSaved) saveToHistory(dataUrl);
    }
  };

  const saveToHistory = async (qrImage: string) => {
    if (!qrContent || hasSaved) return;
    const newQR: CreatedQR = {
      id: crypto.randomUUID(),
      type: type as any,
      content: qrContent,
      inputData: formData,
      customization: {
        ...customization,
      },
      qrImage,
      timestamp: Date.now(),
    };
    await saveCreatedQR(newQR);
    setHasSaved(true);
  };

  const renderForm = () => {
    switch (type) {
      case 'url':
        return (
          <input
            name="url"
            placeholder="https://example.com"
            value={formData.url || ''}
            onChange={handleInputChange}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30"
          />
        );
      case 'email':
        return (
          <div className="space-y-3">
            <input name="email" type="email" placeholder="Email Address" value={formData.email || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            <input name="subject" placeholder="Subject (Optional)" value={formData.subject || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            <textarea name="body" placeholder="Body (Optional)" value={formData.body || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30 h-24 resize-none" />
          </div>
        );
      case 'wifi':
        return (
          <div className="space-y-3">
            <input name="ssid" placeholder="Network Name (SSID)" value={formData.ssid || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            <input name="password" type="password" placeholder="Password" value={formData.password || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            <div className="flex space-x-2">
              <select name="encryption" value={formData.encryption || 'WPA'} onChange={handleInputChange} className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30">
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None</option>
              </select>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, hidden: !formData.hidden })}
                className={`px-4 rounded-2xl border transition-all text-[10px] font-bold uppercase ${formData.hidden ? 'bg-text-primary text-bg-base border-text-primary' : 'bg-white/5 text-text-secondary border-white/10'}`}
              >
                Hidden
              </button>
            </div>
          </div>
        );
      case 'contact':
      case 'vcard':
        return (
          <div className="space-y-3">
            <input name="name" placeholder="Full Name" value={formData.name || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            <div className="grid grid-cols-2 gap-3">
              <input name="title" placeholder="Job Title" value={formData.title || ''} onChange={handleInputChange} className="bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
              <input name="organization" placeholder="Organization" value={formData.organization || ''} onChange={handleInputChange} className="bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
            </div>
            <div className="flex space-x-2">
              <input name="phone" placeholder="Phone Number" value={formData.phone || ''} onChange={handleInputChange} className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
              <select name="phoneType" value={formData.phoneType || 'CELL'} onChange={handleInputChange} className="w-1/3 bg-white/5 border border-white/10 rounded-2xl px-2 py-4 outline-none focus:border-text-primary/30 text-[10px] font-bold uppercase">
                <option value="CELL">Mobile</option>
                <option value="WORK">Work</option>
                <option value="HOME">Home</option>
              </select>
            </div>
            <input name="email" type="email" placeholder="Email Address" value={formData.email || ''} onChange={handleInputChange} className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30" />
          </div>
        );
      default:
        return (
          <textarea
            name="text"
            placeholder="Enter any text..."
            value={formData.text || ''}
            onChange={handleInputChange}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-text-primary/30 h-32 resize-none"
          />
        );
    }
  };

  const types: { id: QRType, icon: any, label: string }[] = [
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'url', icon: Globe, label: 'URL' },
    { id: 'email', icon: Mail, label: 'Email' },
    { id: 'wifi', icon: Wifi, label: 'WiFi' },
    { id: 'contact', icon: User, label: 'Contact' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <header>
        <h1 className="text-2xl font-bold">Create QR Code</h1>
      </header>

      {/* Type Selector */}
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
        {types.map((t) => (
          <button
            key={t.id}
            onClick={() => setType(t.id)}
            className={`flex flex-col items-center justify-center min-w-[80px] p-4 rounded-2xl transition-all ${type === t.id ? 'bg-text-primary text-bg-base' : 'bg-white/5 text-text-secondary hover:bg-white/10'}`}
          >
            <t.icon size={24} />
            <span className="text-[10px] font-bold mt-2 uppercase tracking-tighter">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest">Enter Details</h3>
        {renderForm()}
      </div>

      {/* Customization Toggle */}
      <button
        onClick={() => setShowCustom(!showCustom)}
        className="w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-2xl"
      >
        <div className="flex items-center space-x-2">
          <Palette size={20} className="text-text-secondary" />
          <span className="font-bold">Customize Appearance</span>
        </div>
        <Settings size={20} className={`text-text-secondary transition-transform ${showCustom ? 'rotate-90' : ''}`} />
      </button>

      {showCustom && (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6 animate-in slide-in-from-top-4 duration-300">
          <div className="space-y-3">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Size</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'small', label: 'Small (200px)' },
                { id: 'medium', label: 'Medium (300px)' },
                { id: 'large', label: 'Large (400px)' }
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setCustomization({ ...customization, size: s.id as any })}
                  className={`py-2 rounded-xl text-[10px] font-bold capitalize transition-all ${customization.size === s.id ? 'bg-text-primary text-bg-base' : 'bg-white/5 text-text-secondary'}`}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Scan Reliability</label>
            <div className="grid grid-cols-4 gap-2">
              {['L', 'M', 'Q', 'H'].map((level) => (
                <button
                  key={level}
                  onClick={() => setCustomization({ ...customization, errorCorrection: level as any })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${customization.errorCorrection === level ? 'bg-text-primary text-bg-base' : 'bg-white/5 text-text-secondary'}`}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-text-secondary">Higher reliability (H) makes the QR easier to scan when blurred or in low light.</p>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Aesthetic Presets</label>
            <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
              {[
                { fg: '#000000', bg: '#ffffff', label: 'Classic' },
                { fg: '#005461', bg: '#f3f4f4', label: 'Aurora' },
                { fg: '#6366f1', bg: '#ffffff', label: 'Indigo' },
                { fg: '#ec4899', bg: '#ffffff', label: 'Pink' },
                { fg: '#ffffff', bg: '#000000', label: 'Inverted' },
              ].map((preset, i) => (
                <button
                  key={i}
                  onClick={() => setCustomization({ ...customization, foregroundColor: preset.fg, backgroundColor: preset.bg })}
                  className="flex-shrink-0 w-12 h-12 rounded-full border-2 border-white/10 flex items-center justify-center transition-transform active:scale-90 overflow-hidden"
                  style={{ background: preset.bg }}
                >
                  <div className="w-6 h-6 rounded-sm" style={{ background: preset.fg }}></div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Include Margin</p>
              <p className="text-[10px] text-text-secondary/60">Adds a white border for better scanning</p>
            </div>
            <button
              onClick={() => setCustomization({ ...customization, includeMargin: !customization.includeMargin })}
              className={`w-12 h-6 rounded-full transition-colors relative ${customization.includeMargin ? 'bg-text-primary' : 'bg-white/10'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${customization.includeMargin ? 'right-1 bg-bg-base' : 'left-1 bg-white/40'}`}></div>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Foreground</label>
              <div className="flex items-center space-x-2 bg-black/20 p-2 rounded-xl">
                <input
                  type="color"
                  value={customization.foregroundColor}
                  onChange={(e) => setCustomization({...customization, foregroundColor: e.target.value})}
                  className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer"
                />
                <span className="text-xs font-mono">{customization.foregroundColor}</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-text-secondary uppercase tracking-widest">Background</label>
              <div className="flex items-center space-x-2 bg-black/20 p-2 rounded-xl">
                <input
                  type="color"
                  value={customization.backgroundColor}
                  onChange={(e) => setCustomization({...customization, backgroundColor: e.target.value})}
                  className="w-8 h-8 rounded-lg bg-transparent border-none cursor-pointer"
                />
                <span className="text-xs font-mono">{customization.backgroundColor}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview */}
      <div className="flex flex-col items-center justify-center p-8 bg-white/5 border border-white/10 rounded-3xl space-y-6 mx-auto w-full max-w-sm">
        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest text-center">Live Preview</h3>
        <div className="flex flex-col items-center w-full">
          <div ref={qrRef} className="p-4 bg-white rounded-2xl shadow-2xl w-fit">
            {qrContent ? (
              <QRCodeCanvas
                value={qrContent}
                size={getSizeValue()}
                fgColor={customization.foregroundColor}
                bgColor={customization.backgroundColor}
                level={customization.errorCorrection as any}
                includeMargin={customization.includeMargin}
                style={{ width: '100%', height: 'auto', maxWidth: '250px' }}
              />
            ) : (
              <div className="w-[200px] h-[200px] flex items-center justify-center border-2 border-dashed border-gray-200 text-gray-400">
                <QrCode size={48} className="opacity-20" />
              </div>
            )}
          </div>
          <GoogleScanNotice variant="compact" className="mt-6 w-full" />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={downloadPNG}
          disabled={!qrContent}
          className="bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <FileImage size={20} />
          <span>PNG</span>
        </button>
        <button
          onClick={downloadPDF}
          disabled={!qrContent}
          className="bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          <FilePdf size={20} />
          <span>PDF</span>
        </button>
      </div>

      <button
        onClick={async () => {
          if (qrContent) {
             const canvas = qrRef.current?.querySelector('canvas');
             if (canvas) await saveToHistory(canvas.toDataURL());
             navigate('/history');
          }
        }}
        disabled={!qrContent}
        className="w-full bg-text-primary text-bg-base py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        <Check size={20} />
        <span>{hasSaved ? 'Saved to History' : 'Save to History'}</span>
      </button>

    </div>
  );
};

const QrCode = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="10" height="10" x="3" y="3" rx="2" /><rect width="10" height="10" x="11" y="11" rx="2" /><rect width="10" height="10" x="3" y="11" rx="2" /><rect width="10" height="10" x="11" y="3" rx="2" />
  </svg>
);

export default Create;
