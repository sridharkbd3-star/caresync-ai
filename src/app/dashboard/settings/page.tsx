'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { useVoice, useAlertSound } from '@/lib/voice';
import {
  Settings, Volume2, Bell, Shield, Sparkles, User, HelpCircle,
  Play, Check, Heart, Sliders, ToggleLeft, ToggleRight, Mail, MessageSquare, Eye
} from 'lucide-react';

export default function SettingsPage() {
  const {
    soundEnabled, setSoundEnabled,
    voiceEnabled, setVoiceEnabled,
    emailAlerts, setEmailAlerts,
    smsAlerts, setSmsAlerts,
    pushAlerts, setPushAlerts,
    reducedMotion, setReducedMotion,
    highContrast, setHighContrast,
    largeText, setLargeText,
    addToast
  } = useStore();

  const { speak } = useVoice();
  const { playAlert } = useAlertSound();

  // Thresholds state
  const [spo2Threshold, setSpo2Threshold] = useState(90);
  const [hrLow, setHrLow] = useState(50);
  const [hrHigh, setHrHigh] = useState(130);
  const [systolicHigh, setSystolicHigh] = useState(160);

  // Profile state
  const [profName, setProfName] = useState('Dr. Sridhar Sharma');
  const [profTitle, setProfTitle] = useState('Senior Attending Cardiologist');
  const [profWard, setProfWard] = useState('ICU / CCU');

  // UI state
  const [glowStrength, setGlowStrength] = useState(60);
  const [accentTheme, setAccentTheme] = useState('cyan-purple');

  const handleTestSound = () => {
    playAlert('critical');
    addToast({ level: 'critical', title: 'Audio Test', message: 'Triggered critical alert tone oscillator.' });
  };

  const handleTestVoice = () => {
    speak('Warning. System health monitoring system configured successfully. All systems nominal.', true);
    addToast({ level: 'info', title: 'TTS Test', message: 'Initiated speech synthesis voice feedback.' });
  };

  const handleSave = () => {
    addToast({
      level: 'success',
      title: 'Settings Saved',
      message: 'All custom configurations successfully applied to the monitoring dashboard.',
      duration: 4000
    });
  };

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Control{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            & Configurations
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Tune sensor thresholds, notification signals, voice synthesizers, and system metrics</p>
      </motion.div>

      {/* Main Settings Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        
        {/* Left Column: Alerts & Sound Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Audio & Voice Signals */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Volume2 size={16} color="#00E5FF" /> Voice & Signal Alerts
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Sound Toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Audio Tone Alarm</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>Triggers synthesizer chime frequencies on critical events</div>
                </div>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  style={{ background: 'none', border: 'none', color: soundEnabled ? '#00E5FF' : '#475569', cursor: 'pointer' }}
                >
                  {soundEnabled ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
                </button>
              </div>

              {/* Voice Toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 14 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Speech Synthesis Assistant</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>TTS announces patient name and vitals status changes</div>
                </div>
                <button
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  style={{ background: 'none', border: 'none', color: voiceEnabled ? '#7B61FF' : '#475569', cursor: 'pointer' }}
                >
                  {voiceEnabled ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
                </button>
              </div>

              {/* Test controls */}
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  onClick={handleTestSound}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8, background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8', fontWeight: 600, fontSize: 11,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer'
                  }}
                >
                  <Play size={12} /> Test Sound Alarms
                </button>
                <button
                  onClick={handleTestVoice}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8, background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8', fontWeight: 600, fontSize: 11,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer'
                  }}
                >
                  <Play size={12} /> Test Voice Engine
                </button>
              </div>
            </div>
          </div>

          {/* Notification Channels */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={16} color="#FFC857" /> Notification Channels
            </h3>
            {[
              { label: 'Push Notifications', desc: 'In-app toast and browser push alerts', value: pushAlerts, set: setPushAlerts, icon: Bell },
              { label: 'Email Alerts', desc: 'Send critical alerts to registered email (placeholder)', value: emailAlerts, set: setEmailAlerts, icon: Mail },
              { label: 'SMS Alerts', desc: 'SMS dispatch for emergency codes (placeholder)', value: smsAlerts, set: setSmsAlerts, icon: MessageSquare },
            ].map(({ label, desc, value, set, icon: Icon }, i) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                paddingTop: i > 0 ? 14 : 0, marginTop: i > 0 ? 14 : 0,
                borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={14} color="#475569" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{label}</div>
                    <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{desc}</div>
                  </div>
                </div>
                <button onClick={() => set(!value)} style={{ background: 'none', border: 'none', color: value ? '#00E5FF' : '#475569', cursor: 'pointer' }}>
                  {value ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
                </button>
              </div>
            ))}
          </div>

          {/* Accessibility */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Eye size={16} color="#00FFB2" /> Accessibility
            </h3>
            {[
              { label: 'Reduce Motion', desc: 'Minimize animations and parallax effects', value: reducedMotion, set: setReducedMotion },
              { label: 'High Contrast', desc: 'Increase text and border contrast', value: highContrast, set: setHighContrast },
              { label: 'Large Text', desc: 'Increase base font size across dashboard', value: largeText, set: setLargeText },
            ].map(({ label, desc, value, set }, i) => (
              <div key={label} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                paddingTop: i > 0 ? 14 : 0, marginTop: i > 0 ? 14 : 0,
                borderTop: i > 0 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{label}</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{desc}</div>
                </div>
                <button onClick={() => set(!value)} style={{ background: 'none', border: 'none', color: value ? '#00FFB2' : '#475569', cursor: 'pointer' }}>
                  {value ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
                </button>
              </div>
            ))}
          </div>

          {/* Vitals Limits & Thresholds */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sliders size={16} color="#7B61FF" /> AI Sensor Deterioration Thresholds
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* SpO2 */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>Low SpO₂ Critical Threshold</span>
                  <span style={{ color: '#FF4D6D', fontWeight: 700 }}>&lt; {spo2Threshold}%</span>
                </div>
                <input
                  type="range" min="80" max="95" value={spo2Threshold} onChange={e => setSpo2Threshold(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#FF4D6D', height: 4, background: 'rgba(255,255,255,0.08)' }}
                />
              </div>

              {/* HR Low */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>Bradycardia Heart Rate Limit</span>
                  <span style={{ color: '#FFC857', fontWeight: 700 }}>&lt; {hrLow} bpm</span>
                </div>
                <input
                  type="range" min="40" max="60" value={hrLow} onChange={e => setHrLow(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#FFC857', height: 4, background: 'rgba(255,255,255,0.08)' }}
                />
              </div>

              {/* HR High */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>Tachycardia Heart Rate Limit</span>
                  <span style={{ color: '#FF8C32', fontWeight: 700 }}>&gt; {hrHigh} bpm</span>
                </div>
                <input
                  type="range" min="100" max="150" value={hrHigh} onChange={e => setHrHigh(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#FF8C32', height: 4, background: 'rgba(255,255,255,0.08)' }}
                />
              </div>

              {/* BP Systolic */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>Systolic BP Limit</span>
                  <span style={{ color: '#FF4D6D', fontWeight: 700 }}>&gt; {systolicHigh} mmHg</span>
                </div>
                <input
                  type="range" min="140" max="190" value={systolicHigh} onChange={e => setSystolicHigh(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#FF4D6D', height: 4, background: 'rgba(255,255,255,0.08)' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Profile & Branding UI Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* User Profile */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={16} color="#00FFB2" /> Clinician Account Profile
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>FULL CLINICIAN NAME</label>
                <input type="text" value={profName} onChange={e => setProfName(e.target.value)} className="input-glass" style={{ width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>ROLE / DESIGNATION</label>
                <input type="text" value={profTitle} onChange={e => setProfTitle(e.target.value)} className="input-glass" style={{ width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>WARD RESPONSIBILITY</label>
                <input type="text" value={profWard} onChange={e => setProfWard(e.target.value)} className="input-glass" style={{ width: '100%' }} />
              </div>
            </div>
          </div>

          {/* Visual Preferences */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color="#FFC857" /> Visual & Neon Preferences
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Glow Strength */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ color: '#94A3B8', fontWeight: 600 }}>Glass Glow strength</span>
                  <span style={{ color: '#00E5FF', fontWeight: 700 }}>{glowStrength}%</span>
                </div>
                <input
                  type="range" min="20" max="100" value={glowStrength} onChange={e => setGlowStrength(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#00E5FF', height: 4, background: 'rgba(255,255,255,0.08)' }}
                />
              </div>

              {/* Accent Palette */}
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 8 }}>COLOR ACENT SCHEME</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[
                    { id: 'cyan-purple', label: 'Aurora', color1: '#00E5FF', color2: '#7B61FF' },
                    { id: 'green-blue', label: 'Ecg Wave', color1: '#00FFB2', color2: '#00E5FF' },
                    { id: 'luxury-dark', label: 'Luxury Red', color1: '#FF4D6D', color2: '#7B61FF' }
                  ].map(theme => (
                    <button
                      key={theme.id}
                      onClick={() => setAccentTheme(theme.id)}
                      style={{
                        flex: 1, padding: '10px 8px', borderRadius: 10,
                        background: accentTheme === theme.id ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                        border: accentTheme === theme.id ? '1px solid rgba(255,255,255,0.25)' : '1px solid rgba(255,255,255,0.04)',
                        cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', gap: 4 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: theme.color1 }} />
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: theme.color2 }} />
                      </div>
                      <span style={{ fontSize: 10, fontWeight: 700, color: accentTheme === theme.id ? '#fff' : '#475569' }}>{theme.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Save Configurations */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              style={{
                width: '100%', padding: '14px', borderRadius: 12,
                background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
                border: 'none', color: '#000', fontWeight: 700, fontSize: 14,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer',
                boxShadow: '0 0 20px rgba(0,229,255,0.3)'
              }}
            >
              <Check size={16} /> Save Settings & Configuration
            </motion.button>
          </div>
        </div>

      </div>
    </div>
  );
}
