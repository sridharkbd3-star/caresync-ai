'use client';
import Sidebar from '@/components/sidebar/Sidebar';
import VoiceAssistant from '@/components/voice/VoiceAssistant';
import { useEffect } from 'react';
import { useStore, initializeStore } from '@/lib/store';
import { motion } from 'framer-motion';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { mutateAllVitals, patients } = useStore();

  useEffect(() => {
    if (patients.length === 0) initializeStore();
    const interval = setInterval(() => {
      mutateAllVitals();
    }, 4000);
    return () => clearInterval(interval);
  }, [patients.length]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative', zIndex: 1 }}>
      <Sidebar />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          background: 'rgba(5,8,22,0.5)',
        }}
      >
        {children}
      </motion.main>
      <VoiceAssistant />
    </div>
  );
}
