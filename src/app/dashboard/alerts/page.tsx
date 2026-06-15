'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, AlertLevel } from '@/lib/store';
import { AlertTriangle, AlertCircle, Info, Zap, CheckCheck, Trash2, Volume2, Mail, MessageSquare } from 'lucide-react';
import { useVoice } from '@/lib/voice';

const levelCfg: Record<AlertLevel, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  info: { icon: Info, color: '#00E5FF', bg: 'rgba(0,229,255,0.08)', label: 'Info' },
  success: { icon: CheckCheck, color: '#00FFB2', bg: 'rgba(0,255,178,0.08)', label: 'Success' },
  warning: { icon: AlertTriangle, color: '#FFC857', bg: 'rgba(255,200,87,0.08)', label: 'Warning' },
  critical: { icon: AlertCircle, color: '#FF4D6D', bg: 'rgba(255,77,109,0.1)', label: 'Critical' },
  emergency: { icon: Zap, color: '#FF4D6D', bg: 'rgba(255,77,109,0.15)', label: 'Emergency' },
};

export default function AlertsPage() {
  const { alerts, markAlertRead, clearAlerts, addAlert, emailAlerts, smsAlerts } = useStore();
  const { speak } = useVoice();

  const handleReadAll = () => alerts.forEach(a => markAlertRead(a.id));
  const handleSpeak = (msg: string) => speak(msg, true);

  const generateTestAlert = (level: AlertLevel) => {
    const msgs: Record<AlertLevel, { title: string; message: string }> = {
      emergency: { title: '🚨 CODE BLUE – Room ICU-3', message: 'Patient CS-1002 Ravi Kumar: No pulse detected. Cardiac arrest protocol activated.' },
      critical: { title: 'Critical Vitals – CS-1007', message: 'SpO₂ dropped to 82%. Immediate respiratory intervention required.' },
      warning: { title: 'Elevated Risk Score', message: 'Patient CS-1015 showing progressive deterioration. Risk score now 68.' },
      info: { title: 'Patient Admitted', message: 'New patient CS-1033 admitted to General ward. Initial assessment complete.' },
      success: { title: 'Patient Stabilized', message: 'Patient CS-1004 vitals returned to normal range. Risk score decreased to 28.' },
    };
    addAlert({ level, ...msgs[level] });
  };

  const unread = alerts.filter(a => !a.read).length;
  const byLevel: Record<AlertLevel, typeof alerts> = {
    emergency: alerts.filter(a => a.level === 'emergency'),
    critical: alerts.filter(a => a.level === 'critical'),
    warning: alerts.filter(a => a.level === 'warning'),
    info: alerts.filter(a => a.level === 'info'),
    success: alerts.filter(a => a.level === 'success'),
  };

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
              Alert{' '}
              <span style={{ background: 'linear-gradient(135deg,#FF4D6D,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Command Center
              </span>
            </h1>
            <p style={{ fontSize: 13, color: '#475569' }}>
              Real-time alert management • {unread} unread alert{unread !== 1 ? 's' : ''}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={handleReadAll}
              style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.25)', color: '#00E5FF', fontWeight: 600, fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCheck size={14} /> Mark All Read
            </motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={clearAlerts}
              style={{ padding: '8px 16px', borderRadius: 10, background: 'rgba(255,77,109,0.08)', border: '1px solid rgba(255,77,109,0.2)', color: '#FF4D6D', fontWeight: 600, fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Trash2 size={14} /> Clear All
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Notification channel status */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
        <div style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Mail size={18} color={emailAlerts ? '#00E5FF' : '#475569'} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>Email Dispatch</div>
            <div style={{ fontSize: 10, color: emailAlerts ? '#00FFB2' : '#475569' }}>
              {emailAlerts ? 'Placeholder active — alerts@caresync.ai' : 'Disabled in Settings'}
            </div>
          </div>
        </div>
        <div style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <MessageSquare size={18} color={smsAlerts ? '#7B61FF' : '#475569'} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>SMS Dispatch</div>
            <div style={{ fontSize: 10, color: smsAlerts ? '#00FFB2' : '#475569' }}>
              {smsAlerts ? 'Placeholder active — Twilio integration' : 'Disabled in Settings'}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Test generators */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>GENERATE TEST ALERT:</span>
        {(['emergency', 'critical', 'warning', 'info'] as AlertLevel[]).map(level => {
          const c = levelCfg[level];
          const Icon = c.icon;
          return (
            <motion.button key={level} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => generateTestAlert(level)}
              style={{ padding: '6px 14px', borderRadius: 8, background: c.bg, border: `1px solid ${c.color}40`, color: c.color, fontWeight: 600, fontSize: 11, textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon size={12} /> {c.label}
            </motion.button>
          );
        })}
      </motion.div>

      {/* Alert count cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {(['emergency', 'critical', 'warning', 'info'] as AlertLevel[]).map((level, i) => {
          const c = levelCfg[level];
          const Icon = c.icon;
          const count = byLevel[level].length;
          return (
            <motion.div key={level} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}
              style={{ background: c.bg, border: `1px solid ${c.color}30`, borderRadius: 12, padding: '16px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${c.color}15`, border: `1px solid ${c.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={c.color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: c.color }}>{count}</div>
                <div style={{ fontSize: 11, color: '#475569', textTransform: 'capitalize' }}>{c.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Alert list */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Alert History</span>
          <span style={{ fontSize: 11, color: '#475569', marginLeft: 8 }}>{alerts.length} total</span>
        </div>

        <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
          {alerts.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#475569' }}>
              <AlertCircle size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ fontSize: 14 }}>No alerts yet. System is monitoring.</p>
            </div>
          ) : (
            <AnimatePresence>
              {alerts.map((alert, i) => {
                const c = levelCfg[alert.level];
                const Icon = c.icon;
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i < 5 ? i * 0.03 : 0 }}
                    onClick={() => markAlertRead(alert.id)}
                    style={{
                      padding: '16px 20px',
                      borderBottom: '1px solid rgba(255,255,255,0.03)',
                      borderLeft: `3px solid ${alert.read ? 'transparent' : c.color}`,
                      background: alert.read ? 'transparent' : `${c.bg}`,
                      display: 'flex', alignItems: 'flex-start', gap: 14,
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${c.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={15} color={c.color} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: 13, fontWeight: alert.read ? 500 : 700, color: alert.read ? '#94A3B8' : '#fff' }}>{alert.title}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {!alert.read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: c.color }} />}
                          <span style={{ fontSize: 10, color: '#475569', whiteSpace: 'nowrap' }}>
                            {alert.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <p style={{ fontSize: 12, color: '#475569', marginTop: 4, lineHeight: 1.4 }}>{alert.message}</p>
                      {alert.patientId && (
                        <span style={{ fontSize: 10, color: c.color, marginTop: 4, display: 'inline-block', background: `${c.color}10`, padding: '2px 8px', borderRadius: 4 }}>
                          {alert.patientId} — {alert.patientName}
                        </span>
                      )}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      onClick={e => { e.stopPropagation(); handleSpeak(alert.message); }}
                      style={{ padding: 6, borderRadius: 6, background: 'rgba(255,255,255,0.04)', border: 'none', color: '#475569', flexShrink: 0 }}>
                      <Volume2 size={13} />
                    </motion.button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
}
