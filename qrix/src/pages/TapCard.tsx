import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowLeft, Camera, User, Phone, Mail,
  Instagram, Linkedin, Github, Globe,
  Download, Share2, Copy, Save, Edit3, X,
  Briefcase, MessageSquare, Check, Plus, Trash2, Link as LinkIcon
} from 'lucide-react';
import { getTapCard, saveTapCard } from '../utils/storage';
import { generateVCard, getWrappedTapCardURL } from '../utils/vcardGenerator';
import type { TapCard } from '../types';
import GoogleScanNotice from '../components/GoogleScanNotice';
import { saveAs } from 'file-saver';

const TapCardPage: React.FC = () => {
  const navigate = useNavigate();
  const [tapCard, setTapCard] = useState<TapCard | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<TapCard>>({});
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadTapCard();
  }, []);

  const loadTapCard = async () => {
    const card = await getTapCard();
    if (card) {
      setTapCard(card);
      setFormData(card);
    } else {
      setIsEditing(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData({ ...formData, profilePhoto: event.target?.result as string });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!formData.fullName) return;
    const now = Date.now();
    const newCard: TapCard = {
      id: tapCard?.id || crypto.randomUUID(),
      fullName: formData.fullName || '',
      profilePhoto: formData.profilePhoto,
      tagline: formData.tagline,
      phone: formData.phone,
      email: formData.email,
      whatsappNumber: formData.whatsappNumber,
      instagram: formData.instagram,
      linkedin: formData.linkedin,
      github: formData.github,
      website: formData.website,
      bio: formData.bio,
      company: formData.company,
      customLinks: formData.customLinks || [],
      createdAt: tapCard?.createdAt || now,
      updatedAt: now,
      scans: tapCard?.scans || 0,
    };
    await saveTapCard(newCard);
    setTapCard(newCard);
    setIsEditing(false);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      if (ctx) {
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height + 60;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.drawImage(canvas, 0, 0);
        ctx.fillStyle = '#005461';
        ctx.font = 'bold 16px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${tapCard?.fullName}'s Tap Card`, tempCanvas.width / 2, canvas.height + 25);
        ctx.font = '12px Inter, sans-serif';
        ctx.fillText('Scan to save contact • Powered by Qrix', tempCanvas.width / 2, canvas.height + 45);

        tempCanvas.toBlob((blob) => {
          if (blob) saveAs(blob, `${tapCard?.fullName.replace(/\s+/g, '-')}-tapcard.png`);
        });
      }
    }
  };

  const handleCopyVCard = () => {
    if (tapCard) {
      const vcard = generateVCard(tapCard);
      navigator.clipboard.writeText(vcard);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const vcardData = tapCard ? generateVCard(tapCard) : '';
  const wrappedURL = tapCard ? getWrappedTapCardURL(vcardData) : '';

  if (isEditing) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10 px-2">
        <header className="flex items-center space-x-4">
          <button onClick={() => tapCard ? setIsEditing(false) : navigate(-1)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X size={24} />
          </button>
          <h1 className="text-2xl font-black">Create Tap Card</h1>
        </header>

        <div className="space-y-8">
          {/* Photo Upload */}
          <div className="flex flex-col items-center">
             <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-text-primary/10 flex items-center justify-center overflow-hidden border-2 border-dashed border-text-primary/30">
                  {formData.profilePhoto ? (
                    <img src={formData.profilePhoto} className="w-full h-full object-cover" />
                  ) : (
                    <User size={48} className="text-text-primary/40" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-3 bg-text-primary text-bg-base rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform">
                    <Camera size={20} />
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
             </div>
             <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary mt-4 opacity-60">Profile Photo</p>
          </div>

          <div className="glass-panel rounded-[32px] p-6 space-y-6">
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-text-secondary px-2">Basic Information</h3>
              <input
                name="fullName"
                placeholder="Full Name *"
                value={formData.fullName || ''}
                onChange={handleInputChange}
                className="w-full bg-text-primary/5 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-text-primary/20 font-bold"
              />
              <input
                name="tagline"
                placeholder="Tagline (e.g. Software Engineer)"
                value={formData.tagline || ''}
                onChange={handleInputChange}
                className="w-full bg-text-primary/5 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-text-primary/20"
              />
              <textarea
                name="bio"
                placeholder="Brief Bio"
                value={formData.bio || ''}
                onChange={handleInputChange}
                className="w-full bg-text-primary/5 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-text-primary/20 h-24 resize-none"
              />
              <input
                name="company"
                placeholder="Company/Organization"
                value={formData.company || ''}
                onChange={handleInputChange}
                className="w-full bg-text-primary/5 rounded-2xl p-4 outline-none focus:ring-2 focus:ring-text-primary/20"
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-text-secondary px-2">Contact Links</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Phone size={18} className="text-text-secondary" />
                    <input name="phone" placeholder="Phone Number" value={formData.phone || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Mail size={18} className="text-text-secondary" />
                    <input name="email" type="email" placeholder="Email Address" value={formData.email || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <MessageSquare size={18} className="text-text-secondary" />
                    <input name="whatsappNumber" placeholder="WhatsApp Number" value={formData.whatsappNumber || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Custom Links</h3>
                <button
                    type="button"
                    onClick={() => setFormData({ ...formData, customLinks: [...(formData.customLinks || []), { label: '', url: '' }] })}
                    className="p-1.5 bg-text-primary/10 rounded-lg text-text-primary"
                >
                    <Plus size={16} />
                </button>
              </div>
              <div className="space-y-3">
                {(formData.customLinks || []).map((link, idx) => (
                  <div key={idx} className="bg-text-primary/5 rounded-3xl p-4 space-y-3 border border-white/5 relative group">
                    <button
                        type="button"
                        onClick={() => {
                            const newLinks = [...(formData.customLinks || [])];
                            newLinks.splice(idx, 1);
                            setFormData({ ...formData, customLinks: newLinks });
                        }}
                        className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Trash2 size={14} />
                    </button>
                    <div className="flex items-center space-x-3">
                        <label className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center cursor-pointer overflow-hidden border border-dashed border-white/20">
                            {link.icon ? (
                                <img src={link.icon} className="w-full h-full object-cover" />
                            ) : (
                                <LinkIcon size={18} className="text-text-secondary opacity-40" />
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    if (e.target.files?.[0]) {
                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                            const newLinks = [...(formData.customLinks || [])];
                                            newLinks[idx] = { ...newLinks[idx], icon: event.target?.result as string };
                                            setFormData({ ...formData, customLinks: newLinks });
                                        };
                                        reader.readAsDataURL(e.target.files[0]);
                                    }
                                }}
                            />
                        </label>
                        <input
                            placeholder="Link Label (e.g. Portfolio)"
                            value={link.label}
                            onChange={(e) => {
                                const newLinks = [...(formData.customLinks || [])];
                                newLinks[idx] = { ...newLinks[idx], label: e.target.value };
                                setFormData({ ...formData, customLinks: newLinks });
                            }}
                            className="bg-transparent flex-1 outline-none font-bold text-sm"
                        />
                    </div>
                    <input
                        placeholder="URL (https://...)"
                        value={link.url}
                        onChange={(e) => {
                            const newLinks = [...(formData.customLinks || [])];
                            newLinks[idx] = { ...newLinks[idx], url: e.target.value };
                            setFormData({ ...formData, customLinks: newLinks });
                        }}
                        className="w-full bg-white/5 rounded-xl p-3 text-xs outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-text-secondary px-2">Social & Web</h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Instagram size={18} className="text-text-secondary" />
                    <input name="instagram" placeholder="Instagram Username" value={formData.instagram || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Linkedin size={18} className="text-text-secondary" />
                    <input name="linkedin" placeholder="LinkedIn Profile URL" value={formData.linkedin || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Github size={18} className="text-text-secondary" />
                    <input name="github" placeholder="GitHub Username" value={formData.github || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
                <div className="flex items-center space-x-3 bg-text-primary/5 rounded-2xl px-4 py-3">
                    <Globe size={18} className="text-text-secondary" />
                    <input name="website" placeholder="Website/Portfolio URL" value={formData.website || ''} onChange={handleInputChange} className="bg-transparent flex-1 outline-none" />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!formData.fullName}
            className="w-full bg-text-primary text-bg-base py-5 rounded-[28px] font-black text-xl shadow-2xl flex items-center justify-center space-x-3 disabled:opacity-50 active:scale-95 transition-all"
          >
            <Save size={24} />
            <span>Generate My QR Card</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 px-2">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-black">My Tap Card</h1>
        <button onClick={() => setIsEditing(true)} className="p-2 hover:bg-white/5 rounded-full transition-colors text-text-primary">
          <Edit3 size={24} />
        </button>
      </header>

      {tapCard && (
        <>
          <div className="flex flex-col items-center space-y-8">
            <div ref={qrRef} className="p-6 bg-white rounded-[48px] shadow-2xl relative group">
                <QRCodeCanvas
                    value={wrappedURL}
                    size={280}
                    level="H"
                    includeMargin={true}
                    fgColor="#005461"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-text-primary/80 backdrop-blur-sm p-4 rounded-3xl text-bg-base flex flex-col items-center">
                        <Share2 size={32} className="mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Show to scan</span>
                    </div>
                </div>
            </div>

            <div className="text-center space-y-2">
                <div className="flex items-center justify-center space-x-4 mb-4">
                  {tapCard.profilePhoto ? (
                    <img src={tapCard.profilePhoto} className="w-20 h-20 rounded-3xl object-cover shadow-xl border-4 border-white" />
                  ) : (
                    <div className="w-20 h-20 rounded-3xl bg-text-primary/10 flex items-center justify-center text-text-primary shadow-xl border-4 border-white">
                        <User size={32} />
                    </div>
                  )}
                </div>
                <h2 className="text-3xl font-black text-text-primary tracking-tight">{tapCard.fullName}</h2>
                {tapCard.tagline && <p className="text-text-secondary font-bold uppercase tracking-widest text-xs opacity-70">{tapCard.tagline}</p>}
                {tapCard.company && (
                  <div className="flex items-center justify-center space-x-1.5 text-text-secondary/60 text-sm font-medium">
                    <Briefcase size={14} />
                    <span>{tapCard.company}</span>
                  </div>
                )}
            </div>

            <div className="w-full max-w-sm grid grid-cols-2 gap-4">
                <button
                  onClick={downloadQR}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-[28px] flex flex-col items-center justify-center space-y-2 transition-all active:scale-95"
                >
                    <Download size={24} className="text-text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary">Download</span>
                </button>
                <button
                  onClick={handleCopyVCard}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-[28px] flex flex-col items-center justify-center space-y-2 transition-all active:scale-95"
                >
                    {copied ? <Check size={24} className="text-green-500" /> : <Copy size={24} className="text-text-primary" />}
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary">{copied ? 'Copied' : 'Copy vCard'}</span>
                </button>
            </div>
          </div>

          <GoogleScanNotice className="mx-2" />
        </>
      )}
    </div>
  );
};

export default TapCardPage;
