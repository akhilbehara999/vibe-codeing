interface UseClipboardCleanerProps {
  enabled?: boolean;
  duration?: number;
}

/**
 * Safe clipboard helper - copies text to clipboard without auto-clearing or wiping it.
 * The encrypted message remains preserved in the clipboard for the user.
 */
export const useClipboardCleaner = (_props?: UseClipboardCleanerProps) => {
  const copySecurely = async (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
      return true;
    } catch (e) {
      console.error("Failed to copy to clipboard", e);
      return false;
    }
  };

  return {
    copySecurely,
    cancelCleaning: () => {},
    timeLeft: 0,
    isCleaning: false,
    justCleared: false,
  };
};