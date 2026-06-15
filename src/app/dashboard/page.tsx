'use client';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import {
  Users, AlertTriangle, TrendingUp, HeartPulse, Percent, Building2,
  Search, ChevronUp, ChevronDown, Eye, MoreHorizontal, Activity,
  Thermometer, Wind, Droplets, Brain
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Patient } from '@/lib/patientData';
import { calculateRisk } from '@/lib/riskEngine';

// ─────────────────────────────────────────
// Count-up hook
// ─────────────────────────────────────────
function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);
  return value;
}

// ─────────────────────────────────────────
// KPI Card
// ─────────────────────────────────────────
function KPICard({
  icon: Icon, label, value, suffix = '', color, subtext, delay = 0,
}: {
  icon: React.ElementType; label: string; value: number; suffix?: string;
  color: string; subtext?: string; delay?: number;
}) {
  const displayed = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 30px ${color}25` }}
      style={{
        background: 'rgba(15,23,42,0.7)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${color}22`,
        borderRadius: 16,
        padding: '20px 22px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'box-shadow 0.3s',
      }}
    >
      {/* Corner glow */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: `radial-gradient(circle, ${color}20, transparent 70%)`,
        pointerEvents: 'none',
      }} />
      {/* Top gradient line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>{label}</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontSize: 34, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{displayed}</span>
            {suffix && <span style={{ fontSize: 16, color: color, fontWeight: 700 }}>{suffix}</span>}
          </div>
          {subtext && <p style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>{subtext}</p>}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${color}15`,
          border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={20} color={color} />
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────
// Vital mini-badge
// ─────────────────────────────────────────
function VitalBadge({ value, normal, label, unit, color }: { value: number; normal: boolean; label: string; unit: string; color: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: normal ? '#fff' : color }}>{value}<span style={{ fontSize: 10 }}>{unit}</span></div>
      <div style={{ fontSize: 9, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
    </div>
  );
}

// ─────────────────────────────────────────
// Patient Row
// ─────────────────────────────────────────
function PatientRow({ patient, onSelect }: { patient: Patient; onSelect: () => void }) {
  const risk = patient.classification;
  const badgeClass = `badge badge-${risk === 'normal' ? 'normal' : risk === 'moderate' ? 'moderate' : risk === 'high' ? 'high' : 'critical'}`;
  const priorityColor = risk === 'critical' ? '#FF4D6D' : risk === 'high' ? '#FF8C32' : risk === 'moderate' ? '#FFC857' : '#00FFB2';

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ backgroundColor: 'rgba(0,229,255,0.03)' }}
      style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer' }}
      onClick={onSelect}
    >
      <td className="data-table" style={{ padding: '12px 16px', fontSize: 12, color: '#475569', fontFamily: 'monospace' }}>{patient.id}</td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#fff' }}>{patient.name}</div>
        <div style={{ fontSize: 11, color: '#475569' }}>{patient.age}y • {patient.gender} • {patient.ward}</div>
      </td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <HeartPulse size={12} color={patient.heartRate > 100 || patient.heartRate < 60 ? '#FF4D6D' : '#00FFB2'} />
          <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{patient.heartRate}</span>
          <span style={{ fontSize: 10, color: '#475569' }}>bpm</span>
        </div>
      </td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: patient.spo2 < 95 ? '#FF4D6D' : '#fff' }}>{patient.spo2}%</span>
      </td>
      <td className="data-table" style={{ padding: '12px 16px', fontSize: 13, color: '#94A3B8' }}>
        {patient.systolicBP}/{patient.diastolicBP}
      </td>
      <td className="data-table" style={{ padding: '12px 16px', fontSize: 13, color: patient.temperature > 38.5 ? '#FFC857' : '#94A3B8' }}>
        {patient.temperature}°C
      </td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, maxWidth: 60 }}>
            <div style={{ width: `${patient.riskScore}%`, height: '100%', borderRadius: 2, background: priorityColor, transition: 'width 0.5s ease' }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: priorityColor }}>{patient.riskScore}</span>
        </div>
      </td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <span className={badgeClass}>{patient.status}</span>
      </td>
      <td className="data-table" style={{ padding: '12px 16px' }}>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => { e.stopPropagation(); onSelect(); }}
          style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'rgba(0,229,255,0.1)', border: '1px solid rgba(0,229,255,0.2)',
            color: '#00E5FF', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Eye size={13} />
        </motion.button>
      </td>
    </motion.tr>
  );
}

// ─────────────────────────────────────────
// Patient Detail Modal
// ─────────────────────────────────────────
function PatientModal({ patient, onClose }: { patient: Patient; onClose: () => void }) {
  const risk = calculateRisk({
    age: patient.age, heartRate: patient.heartRate, spo2: patient.spo2,
    systolicBP: patient.systolicBP, diastolicBP: patient.diastolicBP,
    temperature: patient.temperature, respiratoryRate: patient.respiratoryRate,
    hasHypertension: patient.hasHypertension, hasDiabetes: patient.hasDiabetes,
    hasHeartDisease: patient.hasHeartDisease,
  });

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 640, background: 'rgba(9,11,28,0.98)',
          backdropFilter: 'blur(40px)', borderRadius: 20,
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.8)',
          overflow: 'hidden', maxHeight: '85vh', overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ padding: '24px', background: `linear-gradient(135deg, ${risk.color}15, transparent)`, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>{patient.name}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{patient.id} • {patient.age}y {patient.gender} • {patient.ward} {patient.room}</div>
              <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>Diagnosis: <span style={{ color: '#94A3B8' }}>{patient.diagnosis}</span></div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: risk.color }}>{risk.score}</div>
              <div style={{ fontSize: 11, color: risk.color, fontWeight: 600 }}>{risk.label}</div>
            </div>
          </div>
        </div>

        <div style={{ padding: '24px' }}>
          {/* Vitals grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Heart Rate', value: patient.heartRate, unit: ' bpm', icon: HeartPulse, normal: patient.heartRate >= 60 && patient.heartRate <= 100 },
              { label: 'SpO₂', value: patient.spo2, unit: '%', icon: Droplets, normal: patient.spo2 >= 95 },
              { label: 'Blood Pressure', value: `${patient.systolicBP}/${patient.diastolicBP}`, unit: '', icon: Activity, normal: patient.systolicBP < 140 },
              { label: 'Temperature', value: patient.temperature, unit: '°C', icon: Thermometer, normal: patient.temperature < 38.5 },
              { label: 'Resp. Rate', value: patient.respiratoryRate, unit: '/min', icon: Wind, normal: patient.respiratoryRate <= 20 },
              { label: 'Risk Score', value: risk.score, unit: '/100', icon: Brain, normal: risk.score <= 30 },
            ].map(({ label, value, unit, icon: Icon, normal }) => (
              <div key={label} style={{ background: normal ? 'rgba(0,255,178,0.05)' : 'rgba(255,77,109,0.05)', border: `1px solid ${normal ? 'rgba(0,255,178,0.15)' : 'rgba(255,77,109,0.15)'}`, borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Icon size={12} color={normal ? '#00FFB2' : '#FF4D6D'} />
                  <span style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: normal ? '#fff' : '#FF4D6D' }}>
                  {value}<span style={{ fontSize: 12, fontWeight: 400, color: '#475569' }}>{unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Risk factors */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 12 }}>Risk Factors</div>
            {risk.factors.map((f) => (
              <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: '#94A3B8', width: 140, flexShrink: 0 }}>{f.name}</span>
                <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                  <div style={{
                    width: `${(f.contribution / 25) * 100}%`,
                    height: '100%', borderRadius: 2,
                    background: f.status === 'danger' ? '#FF4D6D' : f.status === 'warning' ? '#FFC857' : '#00FFB2',
                    maxWidth: '100%',
                  }} />
                </div>
                <span style={{ fontSize: 11, color: '#475569', width: 50, textAlign: 'right' }}>{f.value}</span>
              </div>
            ))}
          </div>

          {/* Recommendation */}
          <div style={{ background: `${risk.color}10`, border: `1px solid ${risk.color}25`, borderRadius: 10, padding: '12px 16px' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: risk.color, letterSpacing: '0.5px', marginBottom: 4 }}>AI RECOMMENDATION</div>
            <div style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.5 }}>{risk.recommendation}</div>
          </div>

          {/* Vitals chart */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 12 }}>24H Heart Rate Trend</div>
            <ResponsiveContainer width="100%" height={80}>
              <AreaChart data={patient.history}>
                <defs>
                  <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={risk.color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={risk.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="heartRate" stroke={risk.color} strokeWidth={2} fill="url(#hrGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────
// Main Dashboard Page
// ─────────────────────────────────────────
export default function DashboardPage() {
  const { patients } = useStore();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<keyof Patient>('riskScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterClass, setFilterClass] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const PAGE_SIZE = 10;

  const totalPatients = patients.length;
  const criticalCount = patients.filter(p => p.classification === 'critical').length;
  const highCount = patients.filter(p => p.classification === 'high').length;
  const normalCount = patients.filter(p => p.classification === 'normal').length;
  const avgRisk = patients.length ? Math.round(patients.reduce((s, p) => s + p.riskScore, 0) / patients.length) : 0;
  const occupancy = Math.round((patients.length / 40) * 100);

  // Pie chart data
  const pieData = [
    { name: 'Normal', value: normalCount, color: '#00FFB2' },
    { name: 'Moderate', value: patients.filter(p => p.classification === 'moderate').length, color: '#FFC857' },
    { name: 'High', value: highCount, color: '#FF8C32' },
    { name: 'Critical', value: criticalCount, color: '#FF4D6D' },
  ];

  // Filter and sort
  const filtered = patients
    .filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search);
      const matchFilter = filterClass === 'all' || p.classification === filterClass;
      return matchSearch && matchFilter;
    })
    .sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'desc' ? bv - av : av - bv;
      return sortDir === 'desc' ? String(bv).localeCompare(String(av)) : String(av).localeCompare(String(bv));
    });

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const handleSort = (key: keyof Patient) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Patient{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Command Center
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Real-time AI-powered patient monitoring and risk intelligence</p>
      </motion.div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <KPICard icon={Users} label="Total Patients" value={totalPatients} color="#00E5FF" subtext="Active admissions" delay={0.05} />
        <KPICard icon={AlertTriangle} label="Critical" value={criticalCount} color="#FF4D6D" subtext="Require immediate care" delay={0.1} />
        <KPICard icon={TrendingUp} label="High Risk" value={highCount} color="#FF8C32" subtext="Elevated risk score" delay={0.15} />
        <KPICard icon={HeartPulse} label="Recovered" value={normalCount} color="#00FFB2" subtext="Normal vitals" delay={0.2} />
        <KPICard icon={Brain} label="Avg Risk Score" value={avgRisk} color="#7B61FF" subtext="Across all patients" delay={0.25} />
        <KPICard icon={Building2} label="Occupancy" value={occupancy} suffix="%" color="#FFC857" subtext="40 total beds" delay={0.3} />
      </div>

      {/* Middle section: Table + Pie */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20, alignItems: 'start' }}>
        {/* Patient Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, overflow: 'hidden' }}
        >
          {/* Table header */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
              <input
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="input-glass"
                style={{ width: '100%', paddingLeft: 36, fontSize: 13 }}
                placeholder="Search patients..."
              />
            </div>
            {(['all', 'critical', 'high', 'moderate', 'normal'] as const).map(f => (
              <button
                key={f}
                onClick={() => { setFilterClass(f); setPage(1); }}
                style={{
                  padding: '6px 14px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                  textTransform: 'capitalize', letterSpacing: '0.3px',
                  background: filterClass === f ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.04)',
                  border: filterClass === f ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                  color: filterClass === f ? '#00E5FF' : '#475569',
                  transition: 'all 0.2s',
                }}
              >
                {f}
              </button>
            ))}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {[['id', 'ID'], ['name', 'Patient'], ['heartRate', 'HR'], ['spo2', 'SpO₂'], ['systolicBP', 'BP'], ['temperature', 'Temp'], ['riskScore', 'Risk'], ['status', 'Status'], ['', 'Action']].map(([key, label]) => (
                    <th
                      key={key}
                      style={{ padding: '12px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '1px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}
                      onClick={() => key && handleSort(key as keyof Patient)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {label}
                        {key && sortKey === key && (sortDir === 'desc' ? <ChevronDown size={12} color="#00E5FF" /> : <ChevronUp size={12} color="#00E5FF" />)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="sync">
                  {paginated.map(p => (
                    <PatientRow key={p.id} patient={p} onSelect={() => setSelectedPatient(p)} />
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: '#475569' }}>Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 7).map(n => (
                <button key={n} onClick={() => setPage(n)}
                  style={{
                    width: 28, height: 28, borderRadius: 6, fontSize: 12, fontWeight: 600,
                    background: page === n ? 'rgba(0,229,255,0.2)' : 'rgba(255,255,255,0.04)',
                    border: page === n ? '1px solid rgba(0,229,255,0.4)' : '1px solid rgba(255,255,255,0.06)',
                    color: page === n ? '#00E5FF' : '#475569',
                  }}
                >{n}</button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Risk Distribution Pie */}
        <motion.div
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
          style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px' }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 4 }}>Risk Distribution</div>
          <div style={{ fontSize: 11, color: '#475569', marginBottom: 16 }}>Current patient breakdown</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {pieData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color }} />
                  <span style={{ fontSize: 12, color: '#94A3B8' }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: d.color }}>{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Patient detail modal */}
      <AnimatePresence>
        {selectedPatient && (
          <PatientModal patient={selectedPatient} onClose={() => setSelectedPatient(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
