'use client';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Activity, BarChart3, Bell, Brain,
  FileText, Settings, User, ChevronLeft, ChevronRight, Shield,
  Heart, Wifi
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { usePathname } from 'next/navigation';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Activity, label: 'Live Monitoring', path: '/dashboard/monitoring' },
  { icon: User, label: 'Patient Analytics', path: '/dashboard/patients' },
  { icon: Bell, label: 'Critical Alerts', path: '/dashboard/alerts' },
  { icon: Brain, label: 'Predictions', path: '/dashboard/predictions' },
  { icon: BarChart3, label: 'Analytics', path: '/dashboard/analytics' },
  { icon: FileText, label: 'Reports', path: '/dashboard/reports' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
  { icon: User, label: 'Profile', path: '/dashboard/profile' },
];

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed, alerts, patients } = useStore();

  const criticalCount = patients.filter(p => p.classification === 'critical').length;
  const unreadAlerts = alerts.filter(a => !a.read).length;

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      style={{
        position: 'relative',
        height: '100vh',
        background: 'rgba(9,11,28,0.9)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        zIndex: 50,
        overflow: 'hidden',
      }}
    >
      {/* Logo */}
      <div style={{ padding: sidebarCollapsed ? '24px 16px' : '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0,229,255,0.4)',
          }}>
            <Heart size={18} color="#000" fill="#000" />
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.3px' }}>
                  <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    CareSync
                  </span>
                  <span style={{ color: '#fff' }}> AI</span>
                </div>
                <div style={{ fontSize: 10, color: '#475569', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: 1 }}>
                  Health Intelligence
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Live status */}
      {!sidebarCollapsed && (
        <div style={{ padding: '12px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,255,178,0.08)', borderRadius: 8, padding: '8px 12px', border: '1px solid rgba(0,255,178,0.15)' }}>
            <Wifi size={12} color="#00FFB2" />
            <span style={{ fontSize: 11, color: '#00FFB2', fontWeight: 600 }}>LIVE MONITORING</span>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00FFB2', animation: 'blink 1.2s ease-in-out infinite', marginLeft: 'auto' }} />
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || (item.path !== '/dashboard' && pathname.startsWith(item.path));
          const isBell = item.path === '/dashboard/alerts';

          return (
            <motion.button
              key={item.path}
              onClick={() => router.push(item.path)}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.97 }}
              className={`nav-item ${isActive ? 'active' : ''}`}
              style={{
                width: '100%',
                border: 'none',
                background: 'none',
                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                marginBottom: 2,
                position: 'relative',
              }}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <Icon size={18} />
                {isBell && unreadAlerts > 0 && (
                  <div style={{
                    position: 'absolute', top: -6, right: -6,
                    width: 16, height: 16, borderRadius: '50%',
                    background: '#FF4D6D', fontSize: 9, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#fff', border: '1px solid #050816',
                  }}>
                    {unreadAlerts > 9 ? '9+' : unreadAlerts}
                  </div>
                )}
              </div>
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ fontSize: 13, fontWeight: isActive ? 600 : 400 }}
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Critical count */}
      {!sidebarCollapsed && criticalCount > 0 && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{
            background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.25)',
            borderRadius: 8, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8,
            animation: 'alert-flash 1.5s ease-in-out infinite',
          }}>
            <Shield size={12} color="#FF4D6D" />
            <span style={{ fontSize: 11, color: '#FF4D6D', fontWeight: 600 }}>
              {criticalCount} CRITICAL PATIENT{criticalCount > 1 ? 'S' : ''}
            </span>
          </div>
        </div>
      )}

      {/* Collapse button */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <motion.button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{
            width: '100%', padding: '8px', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, background: 'rgba(255,255,255,0.04)',
            color: '#94A3B8', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </motion.button>
      </div>
    </motion.aside>
  );
}
