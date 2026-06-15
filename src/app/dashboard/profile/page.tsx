'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import {
  User, Shield, Activity, Bell, Award, Clock, Heart,
  Mail, Phone, MapPin, Edit2, Check, Star
} from 'lucide-react';

export default function ProfilePage() {
  const { patients, alerts } = useStore();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Dr. Sridhar Sharma',
    title: 'Senior Attending Cardiologist',
    email: 'sridhar.sharma@caresync.ai',
    phone: '+91 98765 43210',
    ward: 'ICU / CCU',
    hospital: 'CareSync Memorial Hospital',
    employeeId: 'EMP-2847',
    license: 'MCI-IN-2019-48291',
  });

  const criticalHandled = alerts.filter(a => a.level === 'critical' || a.level === 'emergency').length;
  const stats = [
    { icon: Heart, label: 'Patients Monitored', value: patients.length, color: '#00E5FF' },
    { icon: Bell, label: 'Alerts Handled', value: alerts.length, color: '#FFC857' },
    { icon: Shield, label: 'Critical Responses', value: criticalHandled, color: '#FF4D6D' },
    { icon: Activity, label: 'Avg Response Time', value: '2.4m', color: '#00FFB2' },
  ];

  const activityLog = [
    { time: '10:42 AM', action: 'Reviewed critical alert for CS-1002', type: 'critical' },
    { time: '09:15 AM', action: 'Updated vitals for Priya Kumar', type: 'info' },
    { time: '08:30 AM', action: 'Generated daily risk summary report', type: 'info' },
    { time: '07:45 AM', action: 'Responded to fall detection alert', type: 'emergency' },
    { time: '06:00 AM', action: 'Shift handover completed', type: 'info' },
  ];

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Clinician{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Profile
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Your digital identity, credentials, and activity overview</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 28,
            textAlign: 'center', position: 'relative', overflow: 'hidden',
          }}
        >
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 80,
            background: 'linear-gradient(135deg, rgba(0,229,255,0.15), rgba(123,97,255,0.15))',
          }} />

          <div style={{
            width: 80, height: 80, borderRadius: 20, margin: '20px auto 16px',
            background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(0,229,255,0.4)', position: 'relative', zIndex: 1,
            fontSize: 28, fontWeight: 900, color: '#000',
          }}>
            {profile.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>

          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginBottom: 4 }}>{profile.name}</h2>
          <p style={{ fontSize: 12, color: '#00E5FF', fontWeight: 600, marginBottom: 2 }}>{profile.title}</p>
          <p style={{ fontSize: 11, color: '#475569', marginBottom: 16 }}>{profile.hospital}</p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 20 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <Star key={i} size={14} color="#FFC857" fill={i <= 4 ? '#FFC857' : 'none'} />
            ))}
            <span style={{ fontSize: 11, color: '#475569', marginLeft: 6 }}>4.0 rating</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
            {[
              { icon: Mail, value: profile.email },
              { icon: Phone, value: profile.phone },
              { icon: MapPin, value: profile.ward },
              { icon: Award, value: profile.license },
            ].map(({ icon: Icon, value }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#94A3B8' }}>
                <Icon size={13} color="#475569" />
                {value}
              </div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => setEditing(!editing)}
            style={{
              marginTop: 20, width: '100%', padding: '10px', borderRadius: 10,
              background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.25)',
              color: '#00E5FF', fontWeight: 600, fontSize: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer',
            }}
          >
            {editing ? <><Check size={14} /> Save Profile</> : <><Edit2 size={14} /> Edit Profile</>}
          </motion.button>
        </motion.div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {stats.map(({ icon: Icon, label, value, color }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                style={{
                  background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                  border: `1px solid ${color}22`, borderRadius: 14, padding: '16px 18px',
                }}
              >
                <Icon size={16} color={color} style={{ marginBottom: 8 }} />
                <div style={{ fontSize: 22, fontWeight: 900, color: '#fff' }}>{value}</div>
                <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>{label}</div>
              </motion.div>
            ))}
          </div>

          {/* Edit form */}
          {editing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              style={{
                background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(0,229,255,0.2)', borderRadius: 16, padding: 20,
              }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 14 }}>Edit Profile</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {(['name', 'title', 'email', 'phone', 'ward', 'hospital'] as const).map(field => (
                  <div key={field}>
                    <label style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: 4 }}>
                      {field}
                    </label>
                    <input
                      className="input-glass"
                      style={{ width: '100%', fontSize: 13 }}
                      value={profile[field]}
                      onChange={e => setProfile({ ...profile, [field]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Activity log */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{
              background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Clock size={14} color="#7B61FF" />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Recent Activity</span>
            </div>
            {activityLog.map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0',
                borderBottom: i < activityLog.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: item.type === 'emergency' ? '#FF4D6D' : item.type === 'critical' ? '#FF8C32' : '#00E5FF',
                }} />
                <span style={{ fontSize: 12, color: '#94A3B8', flex: 1 }}>{item.action}</span>
                <span style={{ fontSize: 10, color: '#475569' }}>{item.time}</span>
              </div>
            ))}
          </motion.div>

          {/* Security */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            style={{
              background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Shield size={14} color="#00FFB2" />
              <span style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>Security & Compliance</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              {[
                { label: '2FA Enabled', status: 'Active', color: '#00FFB2' },
                { label: 'HIPAA Compliant', status: 'Verified', color: '#00FFB2' },
                { label: 'Last Login', status: 'Today 06:00 AM', color: '#94A3B8' },
              ].map(({ label, status, color }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 10, color: '#475569', marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color }}>{status}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
