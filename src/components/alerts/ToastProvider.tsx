'use client';
import { useEffect, useState, useRef } from 'react';
import { useStore } from '@/lib/store';
import { useAlertSound } from '@/lib/voice';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info, Zap, X, Check } from 'lucide-react';

const levelConfig = {
  info: { icon: Info, color: '#00E5FF', bg: 'rgba(0,229,255,0.1)', border: 'rgba(0,229,255,0.3)', label: 'Info' },
  success: { icon: Check, color: '#00FFB2', bg: 'rgba(0,255,178,0.1)', border: 'rgba(0,255,178,0.3)', label: 'Success' },
  warning: { icon: AlertTriangle, color: '#FFC857', bg: 'rgba(255,200,87,0.1)', border: 'rgba(255,200,87,0.3)', label: 'Warning' },
  critical: { icon: AlertCircle, color: '#FF4D6D', bg: 'rgba(255,77,109,0.12)', border: 'rgba(255,77,109,0.4)', label: 'Critical' },
  emergency: { icon: Zap, color: '#FF4D6D', bg: 'rgba(255,77,109,0.18)', border: 'rgba(255,77,109,0.6)', label: '🚨 EMERGENCY' },
};

function ToastItem({ toast, onRemove }: { toast: { id: string; level: string; title: string; message: string; duration?: number }; onRemove: () => void }) {
  const cfg = levelConfig[toast.level as keyof typeof levelConfig] || levelConfig.info;
  const Icon = cfg.icon;
  const { playAlert } = useAlertSound();

  useEffect(() => {
    playAlert(toast.level as 'info' | 'warning' | 'critical' | 'emergency');
    const timer = setTimeout(onRemove, toast.duration || 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderLeft: `4px solid ${cfg.color}`,
        borderRadius: 12,
        padding: '14px 16px',
        width: 340,
        backdropFilter: 'blur(20px)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 20px ${cfg.bg}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <Icon size={18} style={{ color: cfg.color, marginTop: 2, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: cfg.color, marginBottom: 3 }}>{toast.title}</div>
          <div style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.4 }}>{toast.message}</div>
        </div>
        <button onClick={onRemove} style={{ color: '#475569', background: 'none', border: 'none', padding: 2 }}>
          <X size={14} />
        </button>
      </div>
      {/* Progress bar */}
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: (toast.duration || 5000) / 1000, ease: 'linear' }}
        style={{
          height: 2,
          background: cfg.color,
          marginTop: 10,
          borderRadius: 1,
          transformOrigin: 'left',
          opacity: 0.6,
        }}
      />
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { toasts, removeToast } = useStore();

  return (
    <>
      {children}
      <div
        style={{
          position: 'fixed',
          top: 20,
          right: 20,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          pointerEvents: 'none',
        }}
      >
        <AnimatePresence mode="sync">
          {toasts.map((toast) => (
            <div key={toast.id} style={{ pointerEvents: 'all' }}>
              <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
