'use client';
import { useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';

export function useVoice() {
  const { voiceEnabled } = useStore();

  const speak = useCallback((text: string, priority = false) => {
    if (!voiceEnabled) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (priority) {
      window.speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) =>
        v.name.includes('Google') ||
        v.name.includes('Microsoft') ||
        v.lang === 'en-US'
    );
    if (preferred) utterance.voice = preferred;

    window.speechSynthesis.speak(utterance);
  }, [voiceEnabled]);

  return { speak };
}

export function useAlertSound() {
  const { soundEnabled } = useStore();

  const playAlert = useCallback((type: 'info' | 'warning' | 'critical' | 'emergency') => {
    if (!soundEnabled) return;
    if (typeof window === 'undefined' || !window.AudioContext) return;

    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const configs = {
        info: { freq: 880, duration: 0.15, volume: 0.2 },
        warning: { freq: 660, duration: 0.3, volume: 0.35 },
        critical: { freq: 440, duration: 0.5, volume: 0.5 },
        emergency: { freq: 330, duration: 0.8, volume: 0.7 },
      };

      const cfg = configs[type];
      osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime);
      if (type === 'emergency') {
        osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime);
        osc.frequency.setValueAtTime(cfg.freq * 1.5, ctx.currentTime + 0.2);
        osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime + 0.4);
      }
      gain.gain.setValueAtTime(cfg.volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.duration);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + cfg.duration);
    } catch {
      // Audio not available
    }
  }, [soundEnabled]);

  return { playAlert };
}
