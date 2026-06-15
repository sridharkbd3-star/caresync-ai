'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { generatePredictions } from '@/lib/riskEngine';
import { calculateRisk } from '@/lib/riskEngine';
import { ensemblePredict } from '@/lib/mlEnsemble';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Brain, TrendingUp, AlertTriangle, Clock } from 'lucide-react';

function GaugeMeter({ value, color, label }: { value: number; color: string; label: string }) {
  const pct = Math.round(value * 100);
  const angle = -90 + (180 * value);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: 100, height: 56 }}>
        <svg width="100" height="56" viewBox="0 0 100 56">
          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" strokeLinecap="round" />
          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${value * 125.6} 125.6`} />
        </svg>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 900, color }}>{pct}%</div>
        </div>
      </div>
      <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center' }}>{label}</div>
    </div>
  );
}

export default function PredictionsPage() {
  const { patients } = useStore();
  const [selectedId, setSelectedId] = useState(patients[0]?.id || '');

  const patient = patients.find(p => p.id === selectedId) || patients[0];

  const risk = patient ? calculateRisk({
    age: patient.age, heartRate: patient.heartRate, spo2: patient.spo2,
    systolicBP: patient.systolicBP, diastolicBP: patient.diastolicBP,
    temperature: patient.temperature, respiratoryRate: patient.respiratoryRate,
    hasHypertension: patient.hasHypertension, hasDiabetes: patient.hasDiabetes,
    hasHeartDisease: patient.hasHeartDisease,
  }) : null;

  const predictions = risk ? generatePredictions(risk.score, risk.classification) : [];
  const ml = patient ? ensemblePredict({
    age: patient.age, heartRate: patient.heartRate, spo2: patient.spo2,
    systolicBP: patient.systolicBP, diastolicBP: patient.diastolicBP,
    temperature: patient.temperature, respiratoryRate: patient.respiratoryRate,
    hasHypertension: patient.hasHypertension, hasDiabetes: patient.hasDiabetes,
    hasHeartDisease: patient.hasHeartDisease,
  }) : null;

  const criticalPatients = patients.filter(p => p.classification === 'critical').slice(0, 5);

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Predictive{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Health Engine
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>AI-powered forecasting of patient deterioration and emergency probability</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        <div>
          {/* Patient selector */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Brain size={16} color="#7B61FF" />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Select Patient for Analysis</span>
            </div>
            <select
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
              className="input-glass"
              style={{ width: '100%' }}
            >
              {patients.map(p => (
                <option key={p.id} value={p.id} style={{ background: '#0F172A' }}>
                  {p.id} — {p.name} ({p.age}y) — Risk: {p.riskScore} [{p.status}]
                </option>
              ))}
            </select>

            {patient && risk && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 16 }}>
                {[
                  { label: 'Heart Rate', value: `${patient.heartRate} bpm`, ok: patient.heartRate >= 60 && patient.heartRate <= 100 },
                  { label: 'SpO₂', value: `${patient.spo2}%`, ok: patient.spo2 >= 95 },
                  { label: 'Blood Pressure', value: `${patient.systolicBP}/${patient.diastolicBP}`, ok: patient.systolicBP < 140 },
                  { label: 'Temperature', value: `${patient.temperature}°C`, ok: patient.temperature < 38.5 },
                ].map(({ label, value, ok }) => (
                  <div key={label} style={{ background: ok ? 'rgba(0,255,178,0.05)' : 'rgba(255,77,109,0.05)', border: `1px solid ${ok ? 'rgba(0,255,178,0.15)' : 'rgba(255,77,109,0.15)'}`, borderRadius: 8, padding: '10px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: ok ? '#00FFB2' : '#FF4D6D' }}>{value}</div>
                    <div style={{ fontSize: 9, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Risk timeline chart */}
          {predictions.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: '20px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <TrendingUp size={14} color="#00E5FF" />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Risk Score Forecast</span>
                <span style={{ fontSize: 11, color: '#475569', marginLeft: 4 }}>Next 4 hours</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={predictions}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="timeLabel" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                  <ReferenceLine y={80} stroke="#FF4D6D" strokeDasharray="4 4" label={{ value: 'Critical', fill: '#FF4D6D', fontSize: 10 }} />
                  <ReferenceLine y={60} stroke="#FFC857" strokeDasharray="4 4" label={{ value: 'High Risk', fill: '#FFC857', fontSize: 10 }} />
                  <Line type="monotone" dataKey="riskScore" stroke="#00E5FF" strokeWidth={2.5} dot={{ fill: '#00E5FF', strokeWidth: 0, r: 5 }} activeDot={{ r: 7, fill: '#00E5FF' }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          )}

          {/* Probability cards */}
          {predictions.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              {predictions.map((pred, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05 }}
                  style={{
                    background: pred.riskScore > 80 ? 'rgba(255,77,109,0.1)' : pred.riskScore > 60 ? 'rgba(255,140,50,0.1)' : 'rgba(15,23,42,0.7)',
                    border: `1px solid ${pred.riskScore > 80 ? 'rgba(255,77,109,0.3)' : pred.riskScore > 60 ? 'rgba(255,140,50,0.3)' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: 12, padding: '14px', textAlign: 'center',
                    backdropFilter: 'blur(20px)',
                  }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
                    <Clock size={12} color="#475569" />
                    <span style={{ fontSize: 11, color: '#475569', fontWeight: 600 }}>{pred.timeLabel}</span>
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 900, color: pred.riskScore > 80 ? '#FF4D6D' : pred.riskScore > 60 ? '#FF8C32' : pred.riskScore > 30 ? '#FFC857' : '#00FFB2' }}>
                    {pred.riskScore}
                  </div>
                  <div style={{ fontSize: 10, color: '#475569', marginBottom: 10 }}>Risk Score</div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>
                    Emergency: <span style={{ color: '#FF4D6D', fontWeight: 700 }}>{Math.round(pred.emergencyProbability * 100)}%</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8' }}>
                    Deterioration: <span style={{ color: '#FFC857', fontWeight: 700 }}>{Math.round(pred.deteriorationProbability * 100)}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* ML Ensemble breakdown */}
          {ml && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(123,97,255,0.2)', borderRadius: 16, padding: '20px', marginTop: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 4 }}>ML Ensemble Engine</div>
              <div style={{ fontSize: 11, color: '#475569', marginBottom: 16 }}>{ml.modelVersion} — Random Forest + XGBoost</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                {[
                  { label: 'Random Forest', score: ml.randomForestScore, color: '#00E5FF' },
                  { label: 'XGBoost', score: ml.xgboostScore, color: '#7B61FF' },
                  { label: 'Ensemble', score: ml.score, color: '#00FFB2' },
                ].map(({ label, score, color }) => (
                  <div key={label} style={{ textAlign: 'center', background: `${color}08`, border: `1px solid ${color}25`, borderRadius: 10, padding: '12px' }}>
                    <div style={{ fontSize: 10, color: '#475569', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 24, fontWeight: 900, color }}>{score}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#475569', marginBottom: 8 }}>FEATURE IMPORTANCE</div>
              {ml.featureImportance.slice(0, 5).map(f => (
                <div key={f.feature} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: '#94A3B8', width: 100 }}>{f.feature}</span>
                  <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                    <div style={{ width: `${f.importance * 100}%`, height: '100%', background: 'linear-gradient(90deg,#7B61FF,#00E5FF)', borderRadius: 2 }} />
                  </div>
                  <span style={{ fontSize: 10, color: '#475569', width: 32 }}>{Math.round(f.importance * 100)}%</span>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Critical patients sidebar */}
        <div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,77,109,0.2)', borderRadius: 16, padding: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <AlertTriangle size={14} color="#FF4D6D" />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Top Critical Patients</span>
            </div>
            {criticalPatients.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}
                onClick={() => setSelectedId(p.id)}
                style={{
                  padding: '12px', borderRadius: 10, marginBottom: 8, cursor: 'pointer',
                  background: selectedId === p.id ? 'rgba(255,77,109,0.12)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selectedId === p.id ? 'rgba(255,77,109,0.3)' : 'rgba(255,255,255,0.06)'}`,
                  transition: 'all 0.2s',
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{p.name}</span>
                  <span style={{ fontSize: 14, fontWeight: 900, color: '#FF4D6D' }}>{p.riskScore}</span>
                </div>
                <div style={{ fontSize: 11, color: '#475569' }}>{p.id} • {p.ward}</div>
                <div style={{ marginTop: 8, height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                  <div style={{ height: '100%', width: `${p.riskScore}%`, background: '#FF4D6D', borderRadius: 2 }} />
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Confidence */}
          {risk && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}
              style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(123,97,255,0.2)', borderRadius: 16, padding: '18px', marginTop: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#7B61FF', marginBottom: 12, letterSpacing: '0.5px' }}>AI MODEL CONFIDENCE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Prediction Accuracy', value: risk.confidence },
                  { label: 'Data Quality', value: 88 },
                  { label: 'Model Confidence', value: 92 },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: '#94A3B8' }}>{label}</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#7B61FF' }}>{value}%</span>
                    </div>
                    <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ delay: 0.4, duration: 0.8 }}
                        style={{ height: '100%', background: 'linear-gradient(90deg,#7B61FF,#00E5FF)', borderRadius: 2 }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
