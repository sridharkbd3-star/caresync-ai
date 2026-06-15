'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Bot, Volume2, AlertTriangle, User, Sparkles } from 'lucide-react';
import { useStore } from '@/lib/store';
import { useVoice } from '@/lib/voice';

const quickActions = [
  { label: 'Read latest alert', action: 'alert' },
  { label: 'Critical patients', action: 'critical' },
  { label: 'System status', action: 'status' },
  { label: 'Recommendations', action: 'recommend' },
];

export default function VoiceAssistant() {
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: 'CareSync AI online. I can read alerts, announce emergencies, and provide clinical recommendations. How can I assist?' },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { patients, alerts, voiceEnabled } = useStore();
  const { speak } = useVoice();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const respond = (text: string, speakIt = true) => {
    setMessages(prev => [...prev, { role: 'assistant', text }]);
    if (speakIt && voiceEnabled) speak(text, true);
  };

  const handleAction = (action: string) => {
    const critical = patients.filter(p => p.classification === 'critical');
    const unread = alerts.filter(a => !a.read);

    switch (action) {
      case 'alert': {
        if (unread.length === 0) {
          respond('No unread alerts. All systems nominal.');
        } else {
          const latest = unread[0];
          respond(`Latest alert: ${latest.title}. ${latest.message}`);
        }
        break;
      }
      case 'critical': {
        if (critical.length === 0) {
          respond('No critical patients at this time. Ward status is stable.');
        } else {
          const names = critical.map(p => `${p.name} in ${p.ward}, risk score ${p.riskScore}`).join('. ');
          respond(`Attention. ${critical.length} critical patient${critical.length > 1 ? 's' : ''}: ${names}`);
        }
        break;
      }
      case 'status': {
        const avgRisk = patients.length
          ? Math.round(patients.reduce((s, p) => s + p.riskScore, 0) / patients.length)
          : 0;
        respond(`Monitoring ${patients.length} patients. Average risk score ${avgRisk}. ${critical.length} critical, ${unread.length} unread alerts.`);
        break;
      }
      case 'recommend': {
        if (critical.length > 0) {
          respond(`Recommend immediate rapid response for ${critical[0].name} in ${critical[0].ward}. SpO₂ at ${critical[0].spo2}%, heart rate ${critical[0].heartRate}. Dispatch nursing staff and prepare intervention protocols.`);
        } else if (patients.filter(p => p.classification === 'high').length > 0) {
          respond('Elevated risk patients detected. Recommend increasing monitoring frequency to every 15 minutes and reviewing medication schedules.');
        } else {
          respond('All patients within acceptable risk parameters. Continue routine monitoring every 30 minutes.');
        }
        break;
      }
      default:
        respond('I can help with alerts, critical patients, system status, and recommendations. Try a quick action below.');
    }
  };

  const toggleListen = () => {
    const w = window as Window & {
      SpeechRecognition?: new () => {
        lang: string; interimResults: boolean; maxAlternatives: number;
        onstart: (() => void) | null; onend: (() => void) | null; onerror: (() => void) | null;
        onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string; interimResults: boolean; maxAlternatives: number;
        onstart: (() => void) | null; onend: (() => void) | null; onerror: (() => void) | null;
        onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
        start: () => void;
      };
    };

    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      respond('Speech recognition is not supported in this browser. Use the quick action buttons instead.', false);
      return;
    }
    if (listening) {
      setListening(false);
      return;
    }

    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setMessages(prev => [...prev, { role: 'user', text: transcript }]);

      if (transcript.includes('alert')) handleAction('alert');
      else if (transcript.includes('critical') || transcript.includes('emergency')) handleAction('critical');
      else if (transcript.includes('status') || transcript.includes('summary')) handleAction('status');
      else if (transcript.includes('recommend')) handleAction('recommend');
      else respond(`I heard "${transcript}". Try saying "read alerts", "critical patients", or "system status".`);
    };

    recognition.start();
  };

  return (
    <>
      {/* Floating trigger */}
      <motion.button
        onClick={() => setOpen(!open)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 9000,
          width: 56, height: 56, borderRadius: '50%',
          background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
          border: 'none', boxShadow: '0 0 30px rgba(0,229,255,0.4), 0 8px 24px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} color="#000" />
            </motion.div>
          ) : (
            <motion.div key="bot" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Bot size={24} color="#000" />
            </motion.div>
          )}
        </AnimatePresence>
        {!open && patients.filter(p => p.classification === 'critical').length > 0 && (
          <div style={{
            position: 'absolute', top: -2, right: -2, width: 14, height: 14,
            borderRadius: '50%', background: '#FF4D6D', border: '2px solid #050816',
            animation: 'blink 1.2s ease-in-out infinite',
          }} />
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            style={{
              position: 'fixed', bottom: 96, right: 28, zIndex: 8999,
              width: 380, maxHeight: 520,
              background: 'rgba(9,11,28,0.95)', backdropFilter: 'blur(40px)',
              border: '1px solid rgba(255,255,255,0.1)', borderRadius: 20,
              boxShadow: '0 24px 64px rgba(0,0,0,0.6), 0 0 40px rgba(0,229,255,0.08)',
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', alignItems: 'center', gap: 12,
              background: 'linear-gradient(135deg, rgba(0,229,255,0.08), rgba(123,97,255,0.08))',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Sparkles size={18} color="#000" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#fff' }}>CareSync AI Assistant</div>
                <div style={{ fontSize: 10, color: '#00FFB2', fontWeight: 600, letterSpacing: '1px' }}>VOICE INTELLIGENCE ACTIVE</div>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%', padding: '10px 14px', borderRadius: 12,
                    background: msg.role === 'user' ? 'rgba(0,229,255,0.12)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${msg.role === 'user' ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.06)'}`,
                    fontSize: 12, color: '#94A3B8', lineHeight: 1.5,
                  }}
                >
                  {msg.text}
                </motion.div>
              ))}
            </div>

            {/* Quick actions */}
            <div style={{ padding: '8px 16px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {quickActions.map(({ label, action }) => (
                <button
                  key={action}
                  onClick={() => handleAction(action)}
                  style={{
                    padding: '5px 10px', borderRadius: 6, fontSize: 10, fontWeight: 600,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                    color: '#94A3B8', cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Input bar */}
            <div style={{
              padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={toggleListen}
                style={{
                  width: 40, height: 40, borderRadius: 10, border: 'none', flexShrink: 0,
                  background: listening ? 'rgba(255,77,109,0.2)' : 'rgba(0,229,255,0.12)',
                  color: listening ? '#FF4D6D' : '#00E5FF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </motion.button>
              <span style={{ fontSize: 11, color: '#475569', flex: 1 }}>
                {listening ? 'Listening...' : 'Tap mic or use quick actions'}
              </span>
              <Volume2 size={14} color={voiceEnabled ? '#00FFB2' : '#475569'} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
