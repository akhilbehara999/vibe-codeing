import { useEffect } from 'react';

export const useGlobalRipple = () => {
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest('.android-native-interactive') as HTMLElement;
      if (!target) return;

      // Get or create ripple container
      let container = target.querySelector('.m3-ripple-container') as HTMLElement;
      if (!container) {
        container = document.createElement('span');
        container.className = 'm3-ripple-container';
        target.appendChild(container);
      }

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2; // scale size up for full cover
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'm3-ripple animate-m3-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;

      container.appendChild(ripple);

      // Clean up after animation finishes
      setTimeout(() => {
        ripple.remove();
        if (container.children.length === 0) {
          container.remove();
        }
      }, 450);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);
};
