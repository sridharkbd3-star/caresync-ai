'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import {
  FileText, Download, Calendar, RefreshCw, Layers, User,
  CheckCircle, Clock, AlertTriangle, ChevronRight, Search, Plus, Sparkles
} from 'lucide-react';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

interface PastReport {
  id: string;
  name: string;
  type: string;
  date: string;
  size: string;
  status: 'completed' | 'processing' | 'failed';
  summary: string;
}

export default function ReportsPage() {
  const { patients, alerts, addToast } = useStore();
  const [reportType, setReportType] = useState('Patient Risk Summary');
  const [timeRange, setTimeRange] = useState('24h');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reports, setReports] = useState<PastReport[]>([
    { id: 'REP-7402', name: 'Clinical Deterioration Audit', type: 'Deterioration Forecast', date: '14/06/2026', size: '2.4 MB', status: 'completed', summary: 'Audit of high-risk cases showing 12% improvement in response times following AI alert integration.' },
    { id: 'REP-6391', name: 'ICU Occupancy & Vitals Study', type: 'Ward Occupancy Report', date: '12/06/2026', size: '1.8 MB', status: 'completed', summary: 'Bed utilization analysis. ICU recorded peak occupancy on June 10th with average risk score of 54.' },
    { id: 'REP-5028', name: 'Emergency Gesture Response Log', type: 'CV Gesture Alert logs', date: '08/06/2026', size: '920 KB', status: 'completed', summary: 'Log of computer vision gesture detections. Total 18 assistance requests resolved successfully.' },
    { id: 'REP-4109', name: 'Monthly Patient Health Index', type: 'Patient Risk Summary', date: '01/06/2026', size: '4.2 MB', status: 'completed', summary: 'Aggregate monthly report of health indices across all wards. Cardiovascular ward showed highest variance.' }
  ]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(reports[0]?.id || null);

  const selectedReport = reports.find(r => r.id === selectedReportId);

  const handleGenerate = async () => {
    setGenerating(true);
    setProgress(0);
    
    // Simulate generation progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 250);

    await new Promise(r => setTimeout(r, 2800));
    clearInterval(interval);

    const newId = `REP-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRep: PastReport = {
      id: newId,
      name: `${reportType} (${timeRange.toUpperCase()})`,
      type: reportType,
      date: new Date().toLocaleDateString('en-IN'),
      size: `${(Math.random() * 2 + 1).toFixed(1)} MB`,
      status: 'completed',
      summary: `AI synthesized report covering ${patients.length} active patients. Detected ${patients.filter(p => p.classification === 'critical').length} critical cases. Alerts processed: ${alerts.length}.`
    };

    setReports([newRep, ...reports]);
    setSelectedReportId(newId);
    setGenerating(false);
    setProgress(0);
    
    addToast({
      level: 'success',
      title: 'Report Generated',
      message: `${reportType} has been successfully created.`,
      duration: 5000
    });
  };

  // Dummy statistics for the custom chart on selected report
  const statsData = [
    { name: 'ICU', critical: patients.filter(p => p.ward === 'ICU' && p.classification === 'critical').length, normal: patients.filter(p => p.ward === 'ICU' && p.classification === 'normal').length },
    { name: 'CCU', critical: patients.filter(p => p.ward === 'CCU' && p.classification === 'critical').length, normal: patients.filter(p => p.ward === 'CCU' && p.classification === 'normal').length },
    { name: 'General', critical: patients.filter(p => p.ward === 'General' && p.classification === 'critical').length, normal: patients.filter(p => p.ward === 'General' && p.classification === 'normal').length },
    { name: 'Cardio', critical: patients.filter(p => p.ward === 'Cardiology' && p.classification === 'critical').length, normal: patients.filter(p => p.ward === 'Cardiology' && p.classification === 'normal').length },
    { name: 'Neuro', critical: patients.filter(p => p.ward === 'Neurology' && p.classification === 'critical').length, normal: patients.filter(p => p.ward === 'Neurology' && p.classification === 'normal').length },
  ];

  return (
    <div style={{ padding: '28px', minHeight: '100vh' }}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
          Clinical{' '}
          <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Report Intelligence
          </span>
        </h1>
        <p style={{ fontSize: 13, color: '#475569' }}>Synthesize multi-factor analytics, ward histories, and custom alert reports</p>
      </motion.div>

      {/* Main Panels layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Side: Generator & List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Generator Interface */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} color="#00E5FF" /> Synthesize AI Report
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>REPORT TYPE</label>
                <select value={reportType} onChange={e => setReportType(e.target.value)} className="input-glass" style={{ width: '100%' }}>
                  <option value="Patient Risk Summary">Patient Risk Summary</option>
                  <option value="Ward Occupancy Report">Ward Occupancy & Bed Analytics</option>
                  <option value="Deterioration Forecast">Deterioration Forecast Analysis</option>
                  <option value="CV Gesture Alert logs">CV Gesture & Alert Logs</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>TIME RANGE</label>
                <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="input-glass" style={{ width: '100%' }}>
                  <option value="24h">Past 24 Hours</option>
                  <option value="7d">Past 7 Days</option>
                  <option value="30d">Past 30 Days</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>
            </div>

            {generating ? (
              <div style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.15)', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#00E5FF', fontWeight: 600, marginBottom: 8 }}>
                  <span>Synthesizing medical data...</span>
                  <span>{progress}%</span>
                </div>
                <div style={{ width: '100%', height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: '#00E5FF', borderRadius: 2, transition: 'width 0.2s' }} />
                </div>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 0 20px rgba(0,229,255,0.3)' }}
                whileTap={{ scale: 0.97 }}
                onClick={handleGenerate}
                style={{
                  width: '100%', padding: '12px', borderRadius: 10,
                  background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
                  border: 'none', color: '#000', fontWeight: 700, fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, cursor: 'pointer'
                }}
              >
                <RefreshCw size={14} /> Generate Report
              </motion.button>
            )}
          </div>

          {/* Past Generated Reports List */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 20
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 14 }}>Generated Archives</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
              {reports.map(rep => {
                const isSelected = rep.id === selectedReportId;
                return (
                  <motion.div
                    key={rep.id}
                    whileHover={{ x: 4, background: 'rgba(255,255,255,0.02)' }}
                    onClick={() => setSelectedReportId(rep.id)}
                    style={{
                      padding: '12px 14px', borderRadius: 12,
                      background: isSelected ? 'rgba(0,229,255,0.08)' : 'rgba(255,255,255,0.01)',
                      border: isSelected ? '1px solid rgba(0,229,255,0.25)' : '1px solid rgba(255,255,255,0.03)',
                      cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12
                    }}
                  >
                    <div style={{
                      width: 34, height: 34, borderRadius: 8,
                      background: isSelected ? 'rgba(0,229,255,0.1)' : 'rgba(255,255,255,0.03)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <FileText size={16} color={isSelected ? '#00E5FF' : '#94A3B8'} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: isSelected ? '#fff' : '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{rep.name}</span>
                        <span style={{ fontSize: 9, fontFamily: 'monospace', color: '#475569', marginLeft: 4 }}>{rep.id}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 10, color: '#475569' }}>
                        <span>{rep.date} • {rep.size}</span>
                        <span style={{ color: '#00FFB2', fontWeight: 600 }}>Ready</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Report Viewer */}
        <AnimatePresence mode="wait">
          {selectedReport ? (
            <motion.div
              key={selectedReport.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              style={{
                background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 24,
                display: 'flex', flexDirection: 'column', gap: 20
              }}
            >
              {/* Report Viewer Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: 18 }}>
                <div>
                  <span style={{ fontSize: 10, background: 'rgba(123,97,255,0.15)', color: '#7B61FF', border: '1px solid rgba(123,97,255,0.3)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                    {selectedReport.type.toUpperCase()}
                  </span>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginTop: 8 }}>{selectedReport.name}</h2>
                  <p style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
                    Archived: <span style={{ color: '#94A3B8' }}>{selectedReport.date}</span> • Size: <span style={{ color: '#94A3B8' }}>{selectedReport.size}</span> • Report ID: <span style={{ color: '#94A3B8', fontFamily: 'monospace' }}>{selectedReport.id}</span>
                  </p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => addToast({ level: 'info', title: 'Downloading PDF', message: `Report ${selectedReport.id} downloaded successfully.` })}
                  style={{
                    padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontWeight: 600, fontSize: 12,
                    display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer'
                  }}
                >
                  <Download size={13} /> Export PDF
                </motion.button>
              </div>

              {/* AI Executive Summary */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: 14, padding: 18 }}>
                <h3 style={{ fontSize: 12, fontWeight: 700, color: '#00E5FF', letterSpacing: '0.5px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Sparkles size={13} /> Executive Summary (AI Synthesized)
                </h3>
                <p style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.6 }}>{selectedReport.summary}</p>
              </div>

              {/* Visual Statistics section */}
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 14 }}>Ward Deterioration Analysis</h3>
                <div style={{ height: 180, background: 'rgba(255,255,255,0.01)', padding: 12, borderRadius: 12, border: '1px solid rgba(255,255,255,0.03)' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statsData}>
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} />
                      <YAxis stroke="#475569" fontSize={10} />
                      <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                      <Bar name="Critical Cases" dataKey="critical" fill="#FF4D6D" radius={[4, 4, 0, 0]} />
                      <Bar name="Normal Cases" dataKey="normal" fill="#00FFB2" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Data Table Preview */}
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 10 }}>Report Data Summary</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: '#475569', height: 32 }}>
                      <th style={{ textAlign: 'left', fontWeight: 600, padding: 8 }}>METRIC</th>
                      <th style={{ textAlign: 'center', fontWeight: 600, padding: 8 }}>VALUE</th>
                      <th style={{ textAlign: 'right', fontWeight: 600, padding: 8 }}>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { metric: 'Active Under Surveillance', val: patients.length, status: 'Stable', color: '#00FFB2' },
                      { metric: 'Critical Priority Detections', val: patients.filter(p => p.classification === 'critical').length, status: 'Needs Action', color: '#FF4D6D' },
                      { metric: 'High-Alert Notifications Triggered', val: alerts.filter(a => a.level === 'critical' || a.level === 'emergency').length, status: 'Logged', color: '#FF8C32' },
                      { metric: 'Average Ward Response Time', val: '2.4 mins', status: 'Optimal', color: '#00FFB2' }
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', height: 38 }}>
                        <td style={{ color: '#94A3B8', fontWeight: 500, padding: 8 }}>{row.metric}</td>
                        <td style={{ color: '#fff', fontWeight: 700, textAlign: 'center', padding: 8 }}>{row.val}</td>
                        <td style={{ color: row.color, fontWeight: 700, textAlign: 'right', padding: 8 }}>{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          ) : (
            <div style={{ background: 'rgba(15,23,42,0.7)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: '48px', textAlign: 'center', color: '#475569' }}>
              <FileText size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p>Select a report to view details</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
