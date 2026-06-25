import React from 'react';
import { Info } from 'lucide-react';

interface Props {
  variant?: 'default' | 'compact';
  className?: string;
}

const GoogleScanNotice: React.FC<Props> = ({ variant = 'default', className = '' }) => {
  return (
    <div className={`flex items-start gap-3 p-4 bg-text-primary/5 border-l-4 border-text-primary rounded-xl my-4 animate-in fade-in slide-in-from-bottom-2 duration-500 ${variant === 'compact' ? 'p-3 text-[10px]' : 'text-xs'} ${className}`}>
      <Info size={variant === 'compact' ? 14 : 18} className="text-text-primary shrink-0 mt-0.5" />
      <div className="text-text-secondary leading-relaxed">
        <strong className="text-text-primary font-black uppercase tracking-wider mr-1">Tip:</strong>
        Use Google Lens or your device's camera app for best scanning results
      </div>
    </div>
  );
};

export default GoogleScanNotice;
