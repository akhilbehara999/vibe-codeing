import { useEffect } from 'react';

type Modifier = 'ctrl' | 'meta' | 'shift' | 'alt';

interface ShortcutConfig {
  key: string;
  modifiers?: Modifier[];
  handler: () => void;
}

export const useKeyboardShortcut = (shortcuts: ShortcutConfig[]) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();
        const modifiers = shortcut.modifiers ?? [];

        const ctrlMatch = modifiers.includes('ctrl') ? e.ctrlKey : !e.ctrlKey;
        const metaMatch = modifiers.includes('meta') ? e.metaKey : !e.metaKey;
        const shiftMatch = modifiers.includes('shift') ? e.shiftKey : !e.shiftKey;
        const altMatch = modifiers.includes('alt') ? e.altKey : !e.altKey;

        // Allow either ctrl or meta for cross-platform
        const cmdOrCtrl = modifiers.includes('ctrl') || modifiers.includes('meta');
        const hasCmdOrCtrl = e.ctrlKey || e.metaKey;

        if (keyMatch) {
          if (cmdOrCtrl) {
            if (hasCmdOrCtrl && shiftMatch && altMatch) {
              e.preventDefault();
              shortcut.handler();
              return;
            }
          } else if (ctrlMatch && metaMatch && shiftMatch && altMatch) {
            e.preventDefault();
            shortcut.handler();
            return;
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
