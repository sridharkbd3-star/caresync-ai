'use client';
import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export default function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { reducedMotion, highContrast, largeText } = useStore();

  useEffect(() => {
    document.body.classList.toggle('reduce-motion', reducedMotion);
    document.body.classList.toggle('high-contrast', highContrast);
    document.body.classList.toggle('large-text', largeText);
  }, [reducedMotion, highContrast, largeText]);

  return <>{children}</>;
}
