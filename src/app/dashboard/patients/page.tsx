'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import { Patient } from '@/lib/patientData';
import { calculateRisk } from '@/lib/riskEngine';
import {
  Search, User, HeartPulse, Droplets, Thermometer, Wind, Activity,
  Brain, Shield, Plus, X, Edit2, Calendar, FileText, ChevronRight,
  Sparkles, Filter, Check
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function PatientsPage() {
  const { patients, updatePatient, addAlert, addToast } = useStore();
  const [search, setSearch] = useState('');
  const [selectedWard, setSelectedWard] = useState('all');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(patients[0]?.id || null);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Vitals form state
  const [tempHR, setTempHR] = useState('');
  const [tempSpO2, setTempSpO2] = useState('');
  const [tempSBP, setTempSBP] = useState('');
  const [tempDBP, setTempDBP] = useState('');
  const [tempTemp, setTempTemp] = useState('');
  const [tempRR, setTempRR] = useState('');

  // Add patient state
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: '',
    gender: 'M' as 'M' | 'F',
    ward: 'ICU',
    room: '',
    diagnosis: '',
    doctor: 'Dr. Sharma',
    hasHypertension: false,
    hasDiabetes: false,
    hasHeartDisease: false,
  });

  const selectedPatient = patients.find(p => p.id === selectedPatientId) || patients[0];

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search);
    const matchesWard = selectedWard === 'all' || p.ward === selectedWard;
    return matchesSearch && matchesWard;
  });

  const uniqueWards = ['all', ...Array.from(new Set(patients.map(p => p.ward)))];

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatientId(p.id);
    setEditMode(false);
  };

  const handleStartEdit = () => {
    if (!selectedPatient) return;
    setTempHR(selectedPatient.heartRate.toString());
    setTempSpO2(selectedPatient.spo2.toString());
    setTempSBP(selectedPatient.systolicBP.toString());
    setTempDBP(selectedPatient.diastolicBP.toString());
    setTempTemp(selectedPatient.temperature.toString());
    setTempRR(selectedPatient.respiratoryRate.toString());
    setEditMode(true);
  };

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    const hr = parseInt(tempHR);
    const spo2 = parseInt(tempSpO2);
    const sbp = parseInt(tempSBP);
    const dbp = parseInt(tempDBP);
    const temp = parseFloat(tempTemp);
    const rr = parseInt(tempRR);

    if (isNaN(hr) || isNaN(spo2) || isNaN(sbp) || isNaN(dbp) || isNaN(temp) || isNaN(rr)) {
      addToast({ level: 'warning', title: 'Invalid Inputs', message: 'Please provide valid numbers for all vital signs.' });
      return;
    }

    const calculated = calculateRisk({
      age: selectedPatient.age,
      heartRate: hr,
      spo2,
      systolicBP: sbp,
      diastolicBP: dbp,
      temperature: temp,
      respiratoryRate: rr,
      hasHypertension: selectedPatient.hasHypertension,
      hasDiabetes: selectedPatient.hasDiabetes,
      hasHeartDisease: selectedPatient.hasHeartDisease,
    });

    updatePatient(selectedPatient.id, {
      heartRate: hr,
      spo2,
      systolicBP: sbp,
      diastolicBP: dbp,
      temperature: temp,
      respiratoryRate: rr,
      riskScore: calculated.score,
      classification: calculated.classification,
      status: calculated.label,
      priority: calculated.classification === 'critical' ? 'critical' :
                calculated.classification === 'high' ? 'high' :
                calculated.classification === 'moderate' ? 'medium' : 'low',
    });

    addToast({ level: 'info', title: 'Vitals Updated', message: `Successfully updated vitals for ${selectedPatient.name}.` });
    setEditMode(false);
  };

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.name || !newPatient.age || !newPatient.room || !newPatient.diagnosis) {
      addToast({ level: 'warning', title: 'Missing Fields', message: 'Please fill in all fields.' });
      return;
    }

    const ageNum = parseInt(newPatient.age);
    if (isNaN(ageNum) || ageNum <= 0) {
      addToast({ level: 'warning', title: 'Invalid Age', message: 'Please provide a valid age.' });
      return;
    }

    // Default vitals for a newly admitted patient (normal range)
    const initialVitals = {
      age: ageNum,
      heartRate: 75,
      spo2: 98,
      systolicBP: 120,
      diastolicBP: 80,
      temperature: 36.8,
      respiratoryRate: 16,
      hasHypertension: newPatient.hasHypertension,
      hasDiabetes: newPatient.hasDiabetes,
      hasHeartDisease: newPatient.hasHeartDisease,
    };

    const calculated = calculateRisk(initialVitals);
    const newId = `CS-${String(1000 + patients.length).padStart(4, '0')}`;

    const newPatientObj: Patient = {
      id: newId,
      name: newPatient.name,
      age: ageNum,
      gender: newPatient.gender,
      ward: newPatient.ward,
      room: `${newPatient.ward.substring(0, 1)}-${newPatient.room}`,
      admittedAt: new Date().toLocaleDateString('en-IN'),
      diagnosis: newPatient.diagnosis,
      heartRate: initialVitals.heartRate,
      spo2: initialVitals.spo2,
      systolicBP: initialVitals.systolicBP,
      diastolicBP: initialVitals.diastolicBP,
      temperature: initialVitals.temperature,
      respiratoryRate: initialVitals.respiratoryRate,
      riskScore: calculated.score,
      classification: calculated.classification,
      status: calculated.label,
      priority: calculated.classification === 'critical' ? 'critical' :
                calculated.classification === 'high' ? 'high' :
                calculated.classification === 'moderate' ? 'medium' : 'low',
      hasHypertension: newPatient.hasHypertension,
      hasDiabetes: newPatient.hasDiabetes,
      hasHeartDisease: newPatient.hasHeartDisease,
      history: Array.from({ length: 24 }, (_, i) => ({
        time: `${String((new Date().getHours() - (23 - i) + 24) % 24).padStart(2, '0')}:00`,
        heartRate: 70 + Math.floor(Math.random() * 10),
        spo2: 97 + Math.floor(Math.random() * 3),
        bp: 115 + Math.floor(Math.random() * 10),
        temp: 36.5 + Math.random() * 0.5,
      })),
      doctor: newPatient.doctor,
    };

    // We can update store using internal method if we add it or just prepend to list
    // Wait, the store lets us add a patient if we have a setPatients, let's update list
    const updatedList = [newPatientObj, ...patients];
    // In our store, we have setPatients: (p: Patient[]) => void
    useStore.getState().setPatients(updatedList);

    addAlert({
      level: 'info',
      title: 'Patient Admitted',
      message: `${newPatient.name} has been admitted to ${newPatient.ward} ward, Room ${newPatientObj.room}.`,
    });

    addToast({
      level: 'info',
      title: 'Admission Successful',
      message: `${newPatient.name} added.`,
    });

    setIsAddingPatient(false);
    setSelectedPatientId(newId);
    setNewPatient({
      name: '',
      age: '',
      gender: 'M',
      ward: 'ICU',
      room: '',
      diagnosis: '',
      doctor: 'Dr. Sharma',
      hasHypertension: false,
      hasDiabetes: false,
      hasHeartDisease: false,
    });
  };

  const getClassificationColor = (classification: string) => {
    switch (classification) {
      case 'critical': return '#FF4D6D';
      case 'high': return '#FF8C32';
      case 'moderate': return '#FFC857';
      default: return '#00FFB2';
    }
  };

  return (
    <div style={{ padding: '28px', minHeight: '100vh', position: 'relative' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#fff', marginBottom: 4 }}>
            Patient{' '}
            <span style={{ background: 'linear-gradient(135deg,#00E5FF,#7B61FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Records & Profiles
            </span>
          </h1>
          <p style={{ fontSize: 13, color: '#475569' }}>Comprehensive clinical profiles, vital overrides, and admission tracker</p>
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.04, boxShadow: '0 0 25px rgba(0,229,255,0.4)' }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsAddingPatient(true)}
          style={{
            padding: '10px 20px', borderRadius: 10,
            background: 'linear-gradient(135deg, #00E5FF, #7B61FF)',
            border: 'none', color: '#000', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer'
          }}
        >
          <Plus size={16} /> Admit Patient
        </motion.button>
      </div>

      {/* Main Panel layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Left Side: Directory */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Search and Filter */}
          <div style={{ background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 16 }}>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="input-glass"
                style={{ width: '100%', paddingLeft: 36, fontSize: 13 }}
                placeholder="Search patient name/ID..."
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              <Filter size={12} color="#475569" style={{ flexShrink: 0 }} />
              {uniqueWards.map(ward => (
                <button
                  key={ward}
                  onClick={() => setSelectedWard(ward)}
                  style={{
                    padding: '4px 10px', borderRadius: 6, fontSize: 10, fontWeight: 600,
                    textTransform: 'uppercase', letterSpacing: '0.3px', flexShrink: 0,
                    background: selectedWard === ward ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.04)',
                    border: selectedWard === ward ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                    color: selectedWard === ward ? '#00E5FF' : '#475569',
                    transition: 'all 0.2s', cursor: 'pointer'
                  }}
                >
                  {ward}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Directory List */}
          <div style={{
            background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16,
            maxHeight: 'calc(100vh - 280px)', overflowY: 'auto', padding: 10
          }}>
            {filteredPatients.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#475569' }}>
                <User size={28} style={{ margin: '0 auto 8px', opacity: 0.4 }} />
                <p style={{ fontSize: 12 }}>No patients found</p>
              </div>
            ) : (
              filteredPatients.map(p => {
                const color = getClassificationColor(p.classification);
                const isSelected = p.id === selectedPatient?.id;
                return (
                  <motion.div
                    key={p.id}
                    whileHover={{ x: 4, background: 'rgba(255,255,255,0.03)' }}
                    onClick={() => handleSelectPatient(p)}
                    style={{
                      padding: '12px 14px', borderRadius: 12, marginBottom: 8,
                      background: isSelected ? 'rgba(0,229,255,0.08)' : 'rgba(255,255,255,0.01)',
                      border: isSelected ? '1px solid rgba(0,229,255,0.25)' : '1px solid rgba(255,255,255,0.03)',
                      cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 12
                    }}
                  >
                    {/* Status dot indicator */}
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, boxShadow: `0 0 10px ${color}` }} />
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#fff' : '#94A3B8' }}>{p.name}</span>
                        <span style={{ fontSize: 10, fontFamily: 'monospace', color: '#475569' }}>{p.id}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        <span style={{ fontSize: 11, color: '#475569' }}>{p.ward} • Room {p.room}</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color }}>{p.riskScore} Risk</span>
                      </div>
                    </div>
                    
                    <ChevronRight size={14} color={isSelected ? '#00E5FF' : '#475569'} />
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Detailed Profile View */}
        <AnimatePresence mode="wait">
          {selectedPatient && (
            <motion.div
              key={selectedPatient.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
            >
              {/* Profile Card Header */}
              <div style={{
                background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20,
                padding: 24, position: 'relative', overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%',
                  background: `radial-gradient(circle, ${getClassificationColor(selectedPatient.classification)}15, transparent 70%)`
                }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{
                      width: 54, height: 54, borderRadius: 14,
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: '#fff'
                    }}>
                      {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {selectedPatient.name}
                        <span style={{
                          fontSize: 11, background: `${getClassificationColor(selectedPatient.classification)}18`,
                          color: getClassificationColor(selectedPatient.classification), border: `1px solid ${getClassificationColor(selectedPatient.classification)}30`,
                          padding: '2px 8px', borderRadius: 40, fontWeight: 700
                        }}>{selectedPatient.status}</span>
                      </h2>
                      <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                        ID: <span style={{ color: '#94A3B8', fontFamily: 'monospace' }}>{selectedPatient.id}</span> • {selectedPatient.age} yrs • {selectedPatient.gender === 'M' ? 'Male' : 'Female'} • Doctor: <span style={{ color: '#94A3B8' }}>{selectedPatient.doctor}</span>
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {!editMode ? (
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={handleStartEdit}
                        style={{
                          padding: '8px 16px', borderRadius: 8, background: 'rgba(0,229,255,0.1)',
                          border: '1px solid rgba(0,229,255,0.2)', color: '#00E5FF', fontWeight: 600, fontSize: 12,
                          display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer'
                        }}
                      >
                        <Edit2 size={13} /> Update Vitals
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setEditMode(false)}
                        style={{
                          padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)', color: '#94A3B8', fontWeight: 600, fontSize: 12,
                          display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer'
                        }}
                      >
                        <X size={13} /> Cancel
                      </motion.button>
                    )}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 24, borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: 20 }}>
                  <div>
                    <span style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ward & Bed</span>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginTop: 3 }}>{selectedPatient.ward} • Room {selectedPatient.room}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Admission Date</span>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginTop: 3 }}>{selectedPatient.admittedAt}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Primary Diagnosis</span>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedPatient.diagnosis}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: 10, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Comorbidities</span>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', marginTop: 3, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {selectedPatient.hasHypertension && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: 4 }}>HTN</span>}
                      {selectedPatient.hasDiabetes && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: 4 }}>DM</span>}
                      {selectedPatient.hasHeartDisease && <span style={{ background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: 4 }}>CAD</span>}
                      {!selectedPatient.hasHypertension && !selectedPatient.hasDiabetes && !selectedPatient.hasHeartDisease && <span>None</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Vitals Update / Display Section */}
              {editMode ? (
                <motion.form
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  onSubmit={handleSaveVitals}
                  style={{
                    background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(0,229,255,0.3)', borderRadius: 20, padding: 24
                  }}
                >
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#00E5FF', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={16} /> Override Vitals (Clinical Manual Input)
                  </h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>HEART RATE (BPM)</label>
                      <input type="text" value={tempHR} onChange={e => setTempHR(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>SpO₂ (%)</label>
                      <input type="text" value={tempSpO2} onChange={e => setTempSpO2(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>BP - SYSTOLIC (mmHg)</label>
                      <input type="text" value={tempSBP} onChange={e => setTempSBP(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>BP - DIASTOLIC (mmHg)</label>
                      <input type="text" value={tempDBP} onChange={e => setTempDBP(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>TEMPERATURE (°C)</label>
                      <input type="text" value={tempTemp} onChange={e => setTempTemp(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>RESPIRATORY RATE (/MIN)</label>
                      <input type="text" value={tempRR} onChange={e => setTempRR(e.target.value)} className="input-glass" style={{ width: '100%' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="button" onClick={() => setEditMode(false)}
                      style={{ padding: '8px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: 'none', color: '#94A3B8', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                      Cancel
                    </button>
                    <button type="submit"
                      style={{ padding: '8px 16px', borderRadius: 8, background: 'linear-gradient(135deg, #00E5FF, #7B61FF)', border: 'none', color: '#000', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                      Save Override
                    </button>
                  </div>
                </motion.form>
              ) : (
                /* Vitals Readout Cards */
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                  {[
                    { icon: HeartPulse, label: 'Heart Rate', val: selectedPatient.heartRate, unit: 'bpm', color: selectedPatient.heartRate > 100 || selectedPatient.heartRate < 60 ? '#FF4D6D' : '#00FFB2' },
                    { icon: Droplets, label: 'SpO₂', val: selectedPatient.spo2, unit: '%', color: selectedPatient.spo2 < 95 ? '#FF4D6D' : '#00FFB2' },
                    { icon: Activity, label: 'Blood Pressure', val: `${selectedPatient.systolicBP}/${selectedPatient.diastolicBP}`, unit: 'mmHg', color: selectedPatient.systolicBP > 140 ? '#FFC857' : '#00FFB2' },
                    { icon: Thermometer, label: 'Temperature', val: selectedPatient.temperature, unit: '°C', color: selectedPatient.temperature > 38.5 ? '#FFC857' : '#00FFB2' },
                    { icon: Wind, label: 'Resp. Rate', val: selectedPatient.respiratoryRate, unit: '/min', color: selectedPatient.respiratoryRate > 22 ? '#FFC857' : '#00FFB2' },
                  ].map((v, i) => {
                    const VIcon = v.icon;
                    return (
                      <div key={i} style={{
                        background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16,
                        padding: '16px 14px', display: 'flex', flexDirection: 'column', gap: 6
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <VIcon size={12} color={v.color} />
                          <span style={{ fontSize: 9, color: '#475569', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{v.label}</span>
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#fff', marginTop: 4 }}>
                          {v.val} <span style={{ fontSize: 11, fontWeight: 400, color: '#475569' }}>{v.unit}</span>
                        </div>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: v.color, boxShadow: `0 0 10px ${v.color}`, marginTop: 6 }} />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 24-Hour Trends Chart */}
              <div style={{
                background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.06)', borderRadius: 20, padding: 24
              }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 16 }}>24-Hour Physiological Analytics</h3>
                
                <div style={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedPatient.history}>
                      <defs>
                        <linearGradient id="patientHrGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#00E5FF" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="patientBpGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7B61FF" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#7B61FF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="time" stroke="#475569" fontSize={10} />
                      <YAxis stroke="#475569" fontSize={10} />
                      <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                      <Area type="monotone" name="Heart Rate (BPM)" dataKey="heartRate" stroke="#00E5FF" strokeWidth={2} fill="url(#patientHrGrad)" />
                      <Area type="monotone" name="Systolic BP (mmHg)" dataKey="bp" stroke="#7B61FF" strokeWidth={2} fill="url(#patientBpGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AI Diagnostic Notes and Clinical Recommendations */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Doctor/Nurses Notes */}
                <div style={{
                  background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20
                }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={14} color="#7B61FF" /> Medical Notes & History
                  </h3>
                  <div style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <p>✓ Patient admitted with primary diagnosis of <strong>{selectedPatient.diagnosis}</strong>.</p>
                    <p>✓ Under observation by <strong>{selectedPatient.doctor}</strong>.</p>
                    <p>✓ Vitals tracking actively via automated sensors. Baseline electrocardiogram indicates stable sinus rhythm with no ST-segment elevation.</p>
                  </div>
                </div>

                {/* AI Risk Analysis Recommendation */}
                <div style={{
                  background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.06)', borderRadius: 16, padding: 20
                }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Brain size={14} color="#00FFB2" /> AI Decision Intelligence
                  </h3>
                  <div style={{
                    background: `${getClassificationColor(selectedPatient.classification)}0a`,
                    border: `1px solid ${getClassificationColor(selectedPatient.classification)}20`,
                    padding: 12, borderRadius: 10, marginBottom: 10
                  }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: getClassificationColor(selectedPatient.classification), textTransform: 'uppercase' }}>RECOMMENDED ACTION</span>
                    <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 4, lineHeight: 1.5 }}>
                      {calculateRisk({
                        age: selectedPatient.age,
                        heartRate: selectedPatient.heartRate,
                        spo2: selectedPatient.spo2,
                        systolicBP: selectedPatient.systolicBP,
                        diastolicBP: selectedPatient.diastolicBP,
                        temperature: selectedPatient.temperature,
                        respiratoryRate: selectedPatient.respiratoryRate,
                        hasHypertension: selectedPatient.hasHypertension,
                        hasDiabetes: selectedPatient.hasDiabetes,
                        hasHeartDisease: selectedPatient.hasHeartDisease,
                      }).recommendation}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Admission Modal Form */}
      <AnimatePresence>
        {isAddingPatient && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
          }}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              style={{
                background: 'rgba(9,11,28,0.98)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 20, width: '100%', maxWidth: 540, padding: 28, boxShadow: '0 40px 80px rgba(0,0,0,0.7)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>New Patient Admission</h3>
                <button onClick={() => setIsAddingPatient(false)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>PATIENT FULL NAME</label>
                    <input type="text" required value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} className="input-glass" style={{ width: '100%' }} placeholder="e.g. Rahul Verma" />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>AGE</label>
                    <input type="text" required value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} className="input-glass" style={{ width: '100%' }} placeholder="e.g. 45" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>GENDER</label>
                    <select value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value as 'M' | 'F' })} className="input-glass" style={{ width: '100%' }}>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>WARD</label>
                    <select value={newPatient.ward} onChange={e => setNewPatient({ ...newPatient, ward: e.target.value })} className="input-glass" style={{ width: '100%' }}>
                      <option value="ICU">ICU</option>
                      <option value="CCU">CCU</option>
                      <option value="General">General</option>
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Emergency">Emergency</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>BED/ROOM NO</label>
                    <input type="text" required value={newPatient.room} onChange={e => setNewPatient({ ...newPatient, room: e.target.value })} className="input-glass" style={{ width: '100%' }} placeholder="e.g. 204" />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>DIAGNOSIS / CLINICAL STATUS</label>
                  <input type="text" required value={newPatient.diagnosis} onChange={e => setNewPatient({ ...newPatient, diagnosis: e.target.value })} className="input-glass" style={{ width: '100%' }} placeholder="e.g. Hypertensive Crisis" />
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>ASSIGNED DOCTOR</label>
                  <select value={newPatient.doctor} onChange={e => setNewPatient({ ...newPatient, doctor: e.target.value })} className="input-glass" style={{ width: '100%' }}>
                    <option value="Dr. Sharma">Dr. Sharma</option>
                    <option value="Dr. Patel">Dr. Patel</option>
                    <option value="Dr. Reddy">Dr. Reddy</option>
                    <option value="Dr. Kumar">Dr. Kumar</option>
                    <option value="Dr. Singh">Dr. Singh</option>
                    <option value="Dr. Williams">Dr. Williams</option>
                    <option value="Dr. Chen">Dr. Chen</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600, display: 'block', marginBottom: 6 }}>COMORBIDITIES</label>
                  <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94A3B8', cursor: 'pointer' }}>
                      <input type="checkbox" checked={newPatient.hasHypertension} onChange={e => setNewPatient({ ...newPatient, hasHypertension: e.target.checked })} style={{ accentColor: '#00E5FF' }} /> Hypertension
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94A3B8', cursor: 'pointer' }}>
                      <input type="checkbox" checked={newPatient.hasDiabetes} onChange={e => setNewPatient({ ...newPatient, hasDiabetes: e.target.checked })} style={{ accentColor: '#00E5FF' }} /> Diabetes
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94A3B8', cursor: 'pointer' }}>
                      <input type="checkbox" checked={newPatient.hasHeartDisease} onChange={e => setNewPatient({ ...newPatient, hasHeartDisease: e.target.checked })} style={{ accentColor: '#00E5FF' }} /> Heart Disease
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                  <button type="button" onClick={() => setIsAddingPatient(false)}
                    style={{ padding: '10px 20px', borderRadius: 8, background: 'rgba(255,255,255,0.04)', border: 'none', color: '#94A3B8', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit"
                    style={{ padding: '10px 24px', borderRadius: 8, background: 'linear-gradient(135deg, #00E5FF, #7B61FF)', border: 'none', color: '#000', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                    Admit Patient
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
