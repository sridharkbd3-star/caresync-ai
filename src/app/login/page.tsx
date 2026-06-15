'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import { Heart, Activity, Shield, Eye, EyeOff, Fingerprint, Globe, Apple, ArrowRight, Lock, Mail, Cpu } from 'lucide-react';
import { initializeStore } from '@/lib/store';

const floatingIcons = [
  { Icon: Heart, x: '8%', y: '15%', delay: 0, color: '#FF4D6D', size: 28 },
  { Icon: Activity, x: '88%', y: '20%', delay: 0.5, color: '#00E5FF', size: 24 },
  { Icon: Shield, x: '5%', y: '70%', delay: 1, color: '#7B61FF', size: 22 },
  { Icon: Cpu, x: '90%', y: '75%', delay: 1.5, color: '#00FFB2', size: 26 },
  { Icon: Activity, x: '15%', y: '85%', delay: 0.8, color: '#FFC857', size: 20 },
  { Icon: Heart, x: '82%', y: '55%', delay: 0.3, color: '#FF4D6D', size: 18 },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@caresync.ai');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-300, 300], [6, -6]);
  const rotateY = useTransform(mouseX, [-300, 300], [-6, 6]);

  useEffect(() => {
    initializeStore();
    const handleMouse = (e: MouseEvent) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left - rect.width / 2);
      mouseY.set(e.clientY - rect.top - rect.height / 2);
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    if (email === 'admin@caresync.ai' && password === 'admin123') {
      router.push('/dashboard');
    } else {
      setError('Invalid credentials. Use admin@caresync.ai / admin123');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden', zIndex: 1,
    }}>
      {/* Aurora gradient overlay */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0,
        background: 'radial-gradient(ellipse at 20% 50%, rgba(0,229,255,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(123,97,255,0.1) 0%, transparent 50%), radial-gradient(ellipse at 60% 80%, rgba(0,255,178,0.06) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      {/* Floating icons */}
      {floatingIcons.map(({ Icon, x, y, delay, color, size }, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 0.4, y: [0, -12, 0] }}
          transition={{ delay, duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut', opacity: { duration: 0.5 } }}
          style={{ position: 'absolute', left: x, top: y, zIndex: 1, pointerEvents: 'none' }}
        >
          <div style={{
            width: size + 20, height: size + 20, borderRadius: '50%',
            background: `radial-gradient(circle, ${color}20, transparent)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${color}30`,
            backdropFilter: 'blur(8px)',
          }}>
            <Icon size={size} color={color} />
          </div>
        </motion.div>
      ))}

      {/* Login Card */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ rotateX, rotateY, perspective: 1000, zIndex: 10 }}
      >
        <div style={{
          width: 440, padding: '44px 40px',
          background: 'rgba(9,11,28,0.85)',
          backdropFilter: 'blur(40px)',
          borderRadius: 24,
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 80px rgba(0,229,255,0.08), inset 0 1px 0 rgba(255,255,255,0.06)',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Gradient border top */}
          <div style={{
            position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
            background: 'linear-gradient(90deg, transparent, #00E5FF, #7B61FF, transparent)',
          }} />

          {/* Logo */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}
          >
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(0,229,255,0.5), 0 0 60px rgba(0,229,255,0.2)',
              marginBottom: 16,
              animation: 'glow-pulse 2s ease-in-out infinite',
            }}>
              <Heart size={32} color="#000" fill="#000" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.5px', textAlign: 'center' }}>
              <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                CareSync
              </span>
              <span style={{ color: '#fff' }}> AI</span>
            </h1>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 4, letterSpacing: '2px', textTransform: 'uppercase' }}>
              Intelligent Health Platform
            </p>
          </motion.div>

          <form onSubmit={handleLogin}>
            {/* Email field */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, color: '#94A3B8', fontWeight: 600, letterSpacing: '0.5px', display: 'block', marginBottom: 8 }}>
                EMAIL ADDRESS
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-glass"
                  style={{ width: '100%', paddingLeft: 42 }}
                  placeholder="admin@caresync.ai"
                  required
                />
              </div>
            </motion.div>

            {/* Password field */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 12, color: '#94A3B8', fontWeight: 600, letterSpacing: '0.5px', display: 'block', marginBottom: 8 }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input-glass"
                  style={{ width: '100%', paddingLeft: 42, paddingRight: 42 }}
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  color: '#475569', background: 'none', border: 'none',
                }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </motion.div>

            {/* Remember / Forgot */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#94A3B8' }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                  style={{ accentColor: '#00E5FF', width: 14, height: 14 }} />
                Remember me
              </label>
              <button type="button" style={{ fontSize: 12, color: '#00E5FF', background: 'none', border: 'none', fontWeight: 600 }}>
                Forgot password?
              </button>
            </motion.div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#FF4D6D', marginBottom: 16 }}>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Login button */}
            <motion.button
              type="submit"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(0,229,255,0.4)' }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              style={{
                width: '100%', padding: '14px', borderRadius: 12,
                background: loading ? 'rgba(0,229,255,0.3)' : 'linear-gradient(135deg, #00E5FF, #7B61FF)',
                border: 'none', fontWeight: 700, fontSize: 15, color: loading ? '#94A3B8' : '#000',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                boxShadow: '0 0 20px rgba(0,229,255,0.3)',
                transition: 'all 0.3s ease',
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin-slow 0.6s linear infinite' }} />
                  Authenticating...
                </>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </motion.button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize: 11, color: '#475569' }}>OR CONTINUE WITH</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Social logins */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            {[
              { Icon: Globe, label: 'Google' },
              { Icon: Apple, label: 'Apple' },
              { Icon: Fingerprint, label: 'Biometric' },
            ].map(({ Icon, label }) => (
              <motion.button key={label} whileHover={{ scale: 1.04, background: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.96 }}
                style={{
                  padding: '10px 8px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.04)', color: '#94A3B8',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 600,
                  letterSpacing: '0.5px', transition: 'all 0.2s',
                }}>
                <Icon size={16} />
                {label}
              </motion.button>
            ))}
          </div>

          <p style={{ fontSize: 11, color: '#475569', textAlign: 'center', marginTop: 24 }}>
            By signing in you agree to CareSync AI{' '}
            <span style={{ color: '#00E5FF' }}>Terms of Service</span> &{' '}
            <span style={{ color: '#00E5FF' }}>Privacy Policy</span>
          </p>
        </div>
      </motion.div>

      {/* Bottom badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 8 }}
      >
        <Shield size={12} color="#00FFB2" />
        <span style={{ fontSize: 11, color: '#475569' }}>HIPAA Compliant • 256-bit Encryption • SOC 2 Certified</span>
      </motion.div>
    </div>
  );
}
