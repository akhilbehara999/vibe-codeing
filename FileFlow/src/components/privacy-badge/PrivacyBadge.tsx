import { Lock } from 'lucide-react';

export function PrivacyBadge() {
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-text-secondary py-3">
      <Lock className="w-3.5 h-3.5" />
      <span>Processed entirely on your device</span>
    </div>
  );
}
