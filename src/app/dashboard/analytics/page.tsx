'use client';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import {
  BarChart, Bar, AreaChart, Area, LineChart, Line, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import { TrendingUp, Brain, AlertCircle, Activity } from 'lucide-react';

const COLORS = { normal: '#00FFB2', moderate: '#FFC857', high: '#FF8C32', critical: '#FF4D6D' };

export default function AnalyticsPage() {
  const { patients } = useStore();

  // Risk distribution bar data
  const riskDist = [
    { name: 'Normal (0-30)', count: patients.filter(p => p.riskScore <= 30).length, color: '#00FFB2' },
    { name: 'Moderate (31-60)', count: patients.filter(p => p.riskScore > 30 && p.riskScore <= 60).length, color: '#FFC857' },
    { name: 'High (61-80)', count: patients.filter(p => p.riskScore > 60 && p.riskScore <= 80).length, color: '#FF8C32' },
    { name: 'Critical (81+)', count: patients.filter(p => p.riskScore > 80).length, color: '#FF4D6D' },
  ];

  // 24h trend (simulate based on patient history)
  const trendData = Array.from({ length: 24 }, (_, i) => {
    const h = i < 10 ? `0${i}:00` : `${i}:00`;
    return {
      time: h,
      avgRisk: Math.round(40 + Math.sin(i * 0.3) * 20 + Math.random() * 10),
      criticalCount: Math.max(0, Math.round(3 + Math.sin(i * 0.5) * 2)),
      admissions: Math.max(0, Math.round(1 + Math.random() * 3)),
    };
  });

  // Ward occupancy
  const wards = ['ICU', 'CCU', 'General', 'Emergency', 'Cardiology', 'Neurology'];
  const wardData = wards.map(w => ({
    ward: w,
    count: patients.filter(p => p.ward === w).length,
    maxBeds: w === 'ICU' || w === 'CCU' ? 8 : 15,
  }));

  // Recovery radial
  const recoveryData = [
    { name: 'Recovery Rate', value: Math.round((patients.filter(p => p.classification === 'normal').length / (patients.length || 1)) * 100), fill: '#00FFB2' },
  ];

  // AI insights
  const insights = [
    { icon: TrendingUp, color: '#FF4D6D', title: 'Peak Risk Period', desc: 'Critical patient count peaks between 02:00–04:00 AM. Recommend increased staffing during night shifts.' },
    { icon: Brain, color: '#7B61FF', title: 'AI Prediction', desc: `${patients.filter(p => p.classification === 'high').length} high-risk patients show 68% probability of deterioration within 4 hours.` },
    { icon: AlertCircle, color: '#FFC857', title: 'Vital Anomaly', desc: `Average SpO₂ is ${Math.round(patients.reduce((s, p) => s + p.spo2, 0) / (patients.length || 1))}%. 12% of patients below safe threshold.` },
    { icon: Activity, color: '#00E5FF', title: 'Heart Rate Alert', desc: `${patients.filter(p => p.heartRate > 100).length} patients show tachycardia (HR > 100 bpm). Immediate assessment recommended.` },
  ];

  const card = (title: string, sub: string, children: React.ReactNode, delay = 0) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px', overflow: 'hidden' }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#fff' }}>{title}</div>
        <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{sub}</div>
      </div>
      {children}
    </motion.div>
  );

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Health{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Analytics
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Comprehensive patient data insights and trend analysis</p>
      </motion.div>

      {/* Top row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {card('Risk Distribution', 'Patient count by risk level', (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={riskDist} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {riskDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ), 0.1)}

        {card('24H Risk Trend', 'Average risk score over last 24 hours', (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7B61FF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7B61FF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="critGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF4D6D" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF4D6D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fill: '#475569', fontSize: 10 }} interval={3} />
              <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="avgRisk" name="Avg Risk" stroke="#7B61FF" strokeWidth={2} fill="url(#riskGrad)" dot={false} />
              <Area type="monotone" dataKey="criticalCount" name="Critical Ct." stroke="#FF4D6D" strokeWidth={2} fill="url(#critGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        ), 0.15)}
      </div>

      {/* Middle row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        {card('Ward Occupancy', 'Current bed utilization by department', (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={wardData} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} />
              <YAxis dataKey="ward" type="category" tick={{ fill: '#94A3B8', fontSize: 12 }} width={80} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" name="Patients" fill="#00E5FF" radius={[0, 4, 4, 0]} />
              <Bar dataKey="maxBeds" name="Capacity" fill="rgba(255,255,255,0.06)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ), 0.2)}

        {card('Recovery Rate', 'Patients with normal vitals', (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height={160}>
              <RadialBarChart innerRadius="60%" outerRadius="90%" data={recoveryData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={8} fill="#00FFB2" background={{ fill: 'rgba(255,255,255,0.04)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div style={{ textAlign: 'center', marginTop: -20 }}>
              <div style={{ fontSize: 32, fontWeight: 900, color: '#00FFB2' }}>{recoveryData[0].value}%</div>
              <div style={{ fontSize: 11, color: '#475569' }}>Patients at normal risk</div>
            </div>
          </div>
        ), 0.25)}
      </div>

      {/* AI Insights */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 4 }}>AI-Generated Insights</div>
        <div style={{ fontSize: 11, color: '#475569', marginBottom: 16 }}>Automated analysis from CareSync intelligence engine</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {insights.map(({ icon: Icon, color, title, desc }) => (
            <motion.div key={title} whileHover={{ y: -2 }}
              style={{ background: `${color}08`, border: `1px solid ${color}20`, borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Icon size={14} color={color} />
                <span style={{ fontSize: 12, fontWeight: 700, color }}>{title}</span>
              </div>
              <p style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.5 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
