import { Shield } from 'lucide-react';

export function Header({ onReset }: { onReset?: () => void }) {
  return (
    <header className="border-b border-border">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
            <span className="text-white text-xs font-bold">F</span>
          </div>
          <span className="text-sm font-semibold text-text-primary tracking-tight">
            FileFlow
          </span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Shield className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Files stay on your device</span>
        </div>
      </div>
    </header>
  );
}
