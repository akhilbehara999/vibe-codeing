export const useShareHandler = (onCopyFallback: (content: string) => void) => {
  const handleShare = async (content: string, title: string = 'Emoji Secret') => {
    if (!content) return;
    if (navigator.share) {
      try { 
        await navigator.share({ title, text: content }); 
      } catch (err) { 
        console.debug('Share failed or was cancelled', err); 
      }
    } else {
      onCopyFallback(content);
    }
  };

  return { handleShare };
};
