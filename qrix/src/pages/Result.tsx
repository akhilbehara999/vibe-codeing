import { useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Copy, Share2, ExternalLink, Mail,
  Wifi, User, FileText, Globe, Check, Phone, Download,
  IndianRupee, CreditCard, Instagram, Linkedin, Github, MessageSquare
} from 'lucide-react';
import type { ScannedQR } from '../types';
import { parseWiFi, parseMailto, parseVCard } from '../utils/qrParser';
import { generateUPILink } from '../utils/splitBillGenerator';

const SplitBillResult = ({ data, onCopy }: { data: any, onCopy: () => void }) => {
  const handlePayNow = () => {
    const upiLink = generateUPILink(
      data.upi,
      data.amount,
      data.payee,
      data.note
    );
    window.location.href = upiLink;
  };

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center space-y-2 py-4">
          <div className="inline-flex p-3 bg-text-primary/10 rounded-2xl text-text-primary mb-2">
            <IndianRupee size={32} />
          </div>
          <h2 className="text-3xl font-black text-text-primary tracking-tight">Split Bill</h2>
          {data.note && <p className="text-text-secondary font-bold uppercase tracking-widest text-xs opacity-60">{data.note}</p>}
      </div>

      <div className="glass-panel p-8 rounded-[40px] border-text-primary/20 text-center space-y-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary">Your Share</p>
          <p className="text-5xl font-black text-text-primary">₹ {data.amount}</p>
          <div className="pt-4 border-t border-text-primary/10 flex justify-center space-x-8">
              <div>
                  <p className="text-[10px] font-bold text-text-secondary uppercase">Total</p>
                  <p className="font-black text-text-primary">₹ {data.total}</p>
              </div>
              <div>
                  <p className="text-[10px] font-bold text-text-secondary uppercase">Split</p>
                  <p className="font-black text-text-primary">{data.split} people</p>
              </div>
          </div>
      </div>

      <div className="bg-text-primary/5 p-6 rounded-[32px] space-y-4">
          <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-secondary">Pay to</span>
              <span className="font-black text-text-primary">{data.payee || 'Organizer'}</span>
          </div>
          <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-secondary">UPI ID</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-bold text-text-primary">{data.upi}</span>
                <button onClick={onCopy} className="p-1.5 bg-text-primary/10 rounded-lg text-text-primary transition-transform active:scale-90"><Copy size={14}/></button>
              </div>
          </div>
      </div>

      <button
        onClick={handlePayNow}
        className="w-full bg-text-primary text-bg-base py-5 rounded-[28px] font-black text-xl shadow-2xl flex items-center justify-center space-x-3 active:scale-95 transition-all"
      >
        <CreditCard size={24} />
        <span>Pay with UPI</span>
      </button>
    </div>
  );
};

const TapCardResult = ({ contact, onSave, onCall }: { contact: any, onSave: () => void, onCall: () => void }) => {
  const getSocialIcon = (url: string) => {
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('instagram.com')) return <Instagram size={24} />;
    if (lowerUrl.includes('linkedin.com')) return <Linkedin size={24} />;
    if (lowerUrl.includes('github.com')) return <Github size={24} />;
    if (lowerUrl.includes('wa.me') || lowerUrl.includes('whatsapp.com')) return <MessageSquare size={24} />;
    return <Globe size={24} />;
  };

  const socialLinks = useMemo(() => {
    const links: string[] = [];
    if (contact.url) links.push(contact.url);
    return links;
  }, [contact.url]);

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700 pb-10">
      <div className="flex flex-col items-center pt-8 pb-4 space-y-4">
        <div className="w-32 h-32 rounded-[40px] bg-gradient-to-br from-text-primary to-text-primary/60 flex items-center justify-center text-bg-base text-5xl font-black shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
          {contact.name ? contact.name.charAt(0).toUpperCase() : '?'}
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-3xl font-black text-text-primary tracking-tight">{contact.name || 'Anonymous'}</h2>
          {contact.title && <p className="text-text-secondary font-bold uppercase tracking-[0.2em] text-xs opacity-70">{contact.title}</p>}
          {contact.org && <p className="text-text-secondary/60 text-sm font-medium">{contact.org}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 px-2">
          <button
            onClick={onCall}
            disabled={!contact.tel}
            className="bg-text-primary text-bg-base py-5 rounded-[32px] flex flex-col items-center justify-center space-y-2 shadow-xl active:scale-95 transition-all disabled:opacity-50"
          >
            <Phone size={24} />
            <span className="text-[10px] font-black uppercase tracking-widest">Call Now</span>
          </button>
          <button
            onClick={onSave}
            className="glass-panel text-text-primary py-5 rounded-[32px] flex flex-col items-center justify-center space-y-2 border-text-primary/20 active:scale-95 transition-all"
          >
            <User size={24} />
            <span className="text-[10px] font-black uppercase tracking-widest">Save Contact</span>
          </button>
      </div>

      {socialLinks.length > 0 && (
        <div className="flex flex-wrap justify-center gap-6 py-4">
          {socialLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.startsWith('http') ? link : `https://${link}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-text-primary hover:bg-text-primary hover:text-bg-base transition-all shadow-lg hover:-translate-y-1 active:scale-90"
            >
              {getSocialIcon(link)}
            </a>
          ))}
        </div>
      )}

      {contact.email && (
        <div className="px-2">
            <a
                href={`mailto:${contact.email}`}
                className="w-full glass-panel p-5 rounded-[28px] flex items-center space-x-4 border-white/10 hover:bg-white/10 transition-colors"
            >
                <div className="p-3 bg-red-500/10 rounded-2xl text-red-500">
                    <Mail size={20} />
                </div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-[10px] font-black uppercase tracking-widest text-text-secondary opacity-60">Email Address</p>
                    <p className="font-bold text-text-primary truncate">{contact.email}</p>
                </div>
                <ChevronRight size={20} className="text-text-secondary opacity-30" />
            </a>
        </div>
      )}
    </div>
  );
};

const Result: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const scan = location.state?.scan as ScannedQR || null;
  const [copied, setCopied] = useState(false);

  const parsedData = useMemo(() => {
    if (!scan) return null;
    if (scan.type === 'wifi') return parseWiFi(scan.content);
    if (scan.type === 'email') return parseMailto(scan.content);
    if (scan.type === 'contact' || scan.type === 'vcard') return parseVCard(scan.content);
    return null;
  }, [scan]);

  if (!scan) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <p className="text-text-secondary">No scan result found.</p>
        <button onClick={() => navigate('/')} className="text-text-primary font-bold">Return Home</button>
      </div>
    );
  }

  const splitBillData = useMemo(() => {
    if (scan?.type === 'split_bill') {
        try {
            return JSON.parse(scan.content);
        } catch (e) {
            return null;
        }
    }
    return null;
  }, [scan]);

  const handleCopy = () => {
    navigator.clipboard.writeText(scan.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadText = () => {
    const blob = new Blob([scan.content], { type: 'text/plain;charset=utf-8' });
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `qr-text-${timestamp}.txt`;
    link.click();
  };

  const handleSaveContact = () => {
    const blob = new Blob([scan.content], { type: 'text/vcard' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contact-${Date.now()}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    let shareText = scan.content;

    // For vCards, share a formatted readable version instead of raw
    if (scan.type === 'vcard' || scan.type === 'contact') {
      const contact = parsedData as any;
      if (contact) {
        shareText = `Contact Information:
Name: ${contact.name || 'N/A'}
${contact.tel ? `Phone: ${contact.tel}` : ''}
${contact.email ? `Email: ${contact.email}` : ''}
${contact.org ? `Organization: ${contact.org}` : ''}
${contact.url ? `Website: ${contact.url}` : ''}
Shared via Qrix`;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'QR Code Result',
          text: shareText,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'url': return <Globe size={24} className="text-blue-400" />;
      case 'email': return <Mail size={24} className="text-red-400" />;
      case 'wifi': return <Wifi size={24} className="text-green-400" />;
      case 'contact':
      case 'vcard': return <User size={24} className="text-purple-400" />;
      case 'split_bill': return <IndianRupee size={24} className="text-amber-500" />;
      default: return <FileText size={24} className="text-gray-400" />;
    }
  };

  const renderContentAction = () => {
    if (scan.type === 'url') {
      return (
        <a
          href={scan.content.startsWith('http') ? scan.content : `https://${scan.content}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-text-primary text-bg-base py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-transform"
        >
          <ExternalLink size={20} />
          <span>Open Link</span>
        </a>
      );
    }
    const emailData = parsedData as { email: string; subject: string | null };
    if (scan.type === 'email' && emailData?.email) {
      return (
        <a
          href={`mailto:${emailData.email}${emailData.subject ? `?subject=${encodeURIComponent(emailData.subject)}` : ''}`}
          className="flex-1 bg-text-primary text-bg-base py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-transform"
        >
          <Mail size={20} />
          <span>Send Email</span>
        </a>
      );
    }
    const contactData = parsedData as { tel?: string };
    if ((scan.type === 'contact' || scan.type === 'vcard') && contactData?.tel) {
      return (
        <a
          href={`tel:${contactData.tel}`}
          className="flex-1 bg-text-primary text-bg-base py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-transform"
        >
          <Phone size={20} />
          <span>Call Contact</span>
        </a>
      );
    }
    return null;
  };

  const renderStructuredData = () => {
    if (!parsedData) return null;

    if (scan.type === 'wifi') {
      const wifi = parsedData as { ssid: string; password?: string; type?: string };
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl">
            <span className="text-text-secondary text-sm">Network Name (SSID)</span>
            <span className="font-mono font-bold text-blue-400">{wifi.ssid}</span>
          </div>
          {wifi.password && (
            <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl">
              <span className="text-text-secondary text-sm">Password</span>
              <span className="font-mono font-bold">{wifi.password}</span>
            </div>
          )}
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl">
            <span className="text-text-secondary text-sm">Encryption</span>
            <span className="font-bold">{wifi.type || 'None'}</span>
          </div>
        </div>
      );
    }

    if (scan.type === 'email') {
      const email = parsedData as { email: string; subject?: string; body?: string };
      return (
        <div className="space-y-3">
          <div className="bg-white/5 p-4 rounded-2xl space-y-1">
            <p className="text-text-secondary text-xs font-bold uppercase tracking-wider">Recipient</p>
            <p className="font-bold">{email.email}</p>
          </div>
          {email.subject && (
            <div className="bg-white/5 p-4 rounded-2xl space-y-1">
              <p className="text-text-secondary text-xs font-bold uppercase tracking-wider">Subject</p>
              <p className="font-bold">{email.subject}</p>
            </div>
          )}
          {email.body && (
            <div className="bg-white/5 p-4 rounded-2xl space-y-1">
              <p className="text-text-secondary text-xs font-bold uppercase tracking-wider">Message Body</p>
              <p className="text-sm whitespace-pre-wrap">{email.body}</p>
            </div>
          )}
        </div>
      );
    }

    if (scan.type === 'contact' || scan.type === 'vcard') {
      const contact = parsedData as { name?: string; tel?: string; email?: string; org?: string; title?: string; url?: string };
      return (
        <div className="space-y-4">
          <div className="flex flex-col items-center py-6 space-y-3">
             <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white text-3xl font-black shadow-xl">
               {contact.name ? contact.name.charAt(0).toUpperCase() : '?'}
             </div>
             <div className="text-center">
               <h2 className="text-2xl font-black text-text-primary">{contact.name || 'Anonymous'}</h2>
               {contact.title && <p className="text-text-secondary font-bold text-xs uppercase tracking-[0.2em]">{contact.title}</p>}
               {contact.org && <p className="text-text-secondary/60 text-xs font-medium">{contact.org}</p>}
             </div>
          </div>

          <div className="grid gap-3">
            {contact.tel && (
              <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl border border-white/10 overflow-hidden">
                <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400 shrink-0">
                  <Phone size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-[10px] font-black uppercase tracking-widest">Phone</p>
                  <p className="font-bold text-text-primary truncate">{contact.tel}</p>
                </div>
                <a href={`tel:${contact.tel}`} className="p-2 bg-text-primary/10 rounded-full text-text-primary active:scale-90 transition-transform shrink-0">
                  <Phone size={16} />
                </a>
              </div>
            )}
            {contact.email && (
              <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl border border-white/10 overflow-hidden">
                <div className="p-3 bg-red-500/20 rounded-xl text-red-400 shrink-0">
                  <Mail size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text-secondary text-[10px] font-black uppercase tracking-widest">Email</p>
                  <p className="font-bold text-text-primary truncate">{contact.email}</p>
                </div>
                <a href={`mailto:${contact.email}`} className="p-2 bg-text-primary/10 rounded-full text-text-primary active:scale-90 transition-transform shrink-0">
                  <Mail size={16} />
                </a>
              </div>
            )}
            {contact.url && (
              <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
                  <Globe size={20} />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-text-secondary text-[10px] font-black uppercase tracking-widest">Website</p>
                  <p className="font-bold text-text-primary truncate">{contact.url}</p>
                </div>
                <a href={contact.url.startsWith('http') ? contact.url : `https://${contact.url}`} target="_blank" rel="noreferrer" className="p-2 bg-text-primary/10 rounded-full text-text-primary active:scale-90 transition-transform">
                  <ExternalLink size={16} />
                </a>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveContact}
            className="w-full bg-text-primary text-bg-base py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 shadow-lg active:scale-[0.98] transition-all mt-4"
          >
            <User size={20} />
            <span>Add to Contacts</span>
          </button>
        </div>
      );
    }

    return null;
  };

  const isTapCard = scan?.type === 'vcard' && scan.content.includes('URL;');

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
      <header className="flex items-center space-x-4">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <ChevronLeft size={28} />
        </button>
        <h1 className="text-2xl font-bold">Scan Result</h1>
      </header>

      {splitBillData ? (
          <SplitBillResult data={splitBillData} onCopy={handleCopy} />
      ) : isTapCard ? (
          <TapCardResult
            contact={parsedData}
            onSave={handleSaveContact}
            onCall={() => {
                const tel = (parsedData as any)?.tel;
                if (tel) window.location.href = `tel:${tel}`;
            }}
          />
      ) : (
      <>
      {/* Metadata Card */}
      <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/5 rounded-xl">
              {getTypeIcon(scan.type)}
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-widest font-bold">Type</p>
              <p className="font-semibold capitalize">{scan.type}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-secondary uppercase tracking-widest font-bold">Scanned At</p>
            <p className="font-semibold">{new Date(scan.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>

        <div className="h-px bg-white/10 w-full"></div>

        <div className="space-y-4">
          <p className="text-xs text-text-secondary uppercase tracking-widest font-bold">Content</p>

          {parsedData ? (
            renderStructuredData()
          ) : (
            <div className="space-y-2">
              <div className="bg-black/20 rounded-2xl p-4 min-h-[100px] break-all whitespace-pre-wrap font-mono text-sm">
                {scan.content}
              </div>
              <div className="flex justify-between items-center px-2">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary opacity-50">Stats</span>
                <span className="text-[10px] font-bold text-text-secondary">{scan.content.length} characters</span>
              </div>
            </div>
          )}

          {parsedData && scan.type !== 'vcard' && scan.type !== 'contact' && (
            <details className="group">
              <summary className="text-xs text-text-secondary uppercase tracking-widest font-bold cursor-pointer hover:text-text-primary transition-colors flex items-center space-x-1 list-none">
                <span>Raw Content</span>
                <ChevronLeft size={12} className="-rotate-90 group-open:rotate-90 transition-transform" />
              </summary>
              <div className="bg-black/20 rounded-2xl p-4 mt-2 break-all whitespace-pre-wrap font-mono text-xs opacity-60">
                {scan.content}
              </div>
            </details>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={handleCopy}
          className="bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all"
        >
          {copied ? <Check size={20} className="text-green-400" /> : <Copy size={20} />}
          <span>{copied ? 'Copied' : 'Copy Text'}</span>
        </button>
        <button
          onClick={handleShare}
          className="bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all"
        >
          <Share2 size={20} />
          <span>Share</span>
        </button>
      </div>

      <div className="flex w-full space-x-4">
        {renderContentAction()}
        {scan.type === 'text' && (
          <button
            onClick={handleDownloadText}
            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 active:scale-[0.98] transition-all"
          >
            <Download size={20} />
            <span>Save as .txt</span>
          </button>
        )}
        {!renderContentAction() && scan.type !== 'text' && (
           <button
           disabled
           className="flex-1 bg-white/5 text-text-secondary py-4 rounded-2xl flex items-center justify-center font-bold space-x-2 opacity-50 cursor-not-allowed"
         >
           <FileText size={20} />
           <span>Text Content</span>
         </button>
        )}
      </div>
      </>
      )}
    </div>
  );
};

export default Result;
