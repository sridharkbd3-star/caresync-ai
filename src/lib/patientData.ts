import { calculateRisk, VitalSigns } from './riskEngine';

// ============================================================
// PATIENT DATA GENERATOR
// ============================================================

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  ward: string;
  room: string;
  admittedAt: string;
  diagnosis: string;
  heartRate: number;
  spo2: number;
  systolicBP: number;
  diastolicBP: number;
  temperature: number;
  respiratoryRate: number;
  riskScore: number;
  classification: 'normal' | 'moderate' | 'high' | 'critical';
  status: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  hasHypertension: boolean;
  hasDiabetes: boolean;
  hasHeartDisease: boolean;
  history: VitalPoint[];
  doctor: string;
}

export interface VitalPoint {
  time: string;
  heartRate: number;
  spo2: number;
  bp: number;
  temp: number;
}

const firstNames = [
  'Arjun', 'Priya', 'Ravi', 'Sunita', 'Vijay', 'Meena', 'Karthik', 'Lakshmi',
  'Rohit', 'Kavya', 'Suresh', 'Anitha', 'Deepak', 'Ramya', 'Arun', 'Pooja',
  'Mohan', 'Divya', 'Sanjay', 'Swetha', 'James', 'Maria', 'John', 'Sarah',
  'Michael', 'Emma', 'David', 'Olivia', 'Robert', 'Sophia',
];

const lastNames = [
  'Kumar', 'Sharma', 'Patel', 'Reddy', 'Singh', 'Nair', 'Iyer', 'Rao',
  'Joshi', 'Shah', 'Mehta', 'Gupta', 'Verma', 'Bose', 'Das', 'Pillai',
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
];

const diagnoses = [
  'Acute Myocardial Infarction', 'Hypertensive Crisis', 'Septic Shock',
  'Pneumonia', 'COPD Exacerbation', 'Diabetic Ketoacidosis', 'Stroke',
  'Heart Failure', 'Atrial Fibrillation', 'Pulmonary Embolism',
  'Acute Kidney Injury', 'Liver Cirrhosis', 'GI Hemorrhage', 'Pancreatitis',
  'Post-Op Recovery', 'Respiratory Failure', 'UTI', 'Chest Pain (NOS)',
];

const wards = ['ICU', 'CCU', 'General', 'Cardiology', 'Neurology', 'Emergency'];
const doctors = [
  'Dr. Sharma', 'Dr. Patel', 'Dr. Reddy', 'Dr. Kumar', 'Dr. Singh',
  'Dr. Williams', 'Dr. Johnson', 'Dr. Chen',
];

function rng(min: number, max: number, decimals = 0): number {
  const val = Math.random() * (max - min) + min;
  return decimals > 0 ? parseFloat(val.toFixed(decimals)) : Math.round(val);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateHistory(baseHR: number, baseSpo2: number, baseBP: number): VitalPoint[] {
  const now = Date.now();
  return Array.from({ length: 24 }, (_, i) => {
    const t = new Date(now - (23 - i) * 3600000);
    return {
      time: t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      heartRate: rng(baseHR - 12, baseHR + 12),
      spo2: rng(Math.max(80, baseSpo2 - 4), Math.min(100, baseSpo2 + 2)),
      bp: rng(baseBP - 15, baseBP + 15),
      temp: rng(36.0, 38.5, 1),
    };
  });
}

export function generatePatients(count = 30): Patient[] {
  const patients: Patient[] = [];

  for (let i = 0; i < count; i++) {
    const gender = Math.random() > 0.5 ? 'M' : 'F';
    const firstName = pick(firstNames);
    const lastName = pick(lastNames);
    const age = rng(18, 92);
    const hasHypertension = Math.random() > 0.6;
    const hasDiabetes = Math.random() > 0.65;
    const hasHeartDisease = Math.random() > 0.75;

    // Generate vitals - some patients artificially set to high risk
    const riskProfile = Math.random();
    let heartRate: number, spo2: number, systolicBP: number, temp: number, rr: number;

    if (riskProfile < 0.25) {
      // Critical
      heartRate = rng(30, 50);
      spo2 = rng(80, 88);
      systolicBP = rng(75, 95);
      temp = rng(39.5, 41.0, 1);
      rr = rng(30, 40);
    } else if (riskProfile < 0.45) {
      // High risk
      heartRate = rng(110, 140);
      spo2 = rng(88, 93);
      systolicBP = rng(155, 175);
      temp = rng(38.5, 39.5, 1);
      rr = rng(24, 32);
    } else if (riskProfile < 0.65) {
      // Moderate
      heartRate = rng(95, 115);
      spo2 = rng(92, 96);
      systolicBP = rng(135, 155);
      temp = rng(37.5, 38.5, 1);
      rr = rng(18, 26);
    } else {
      // Normal
      heartRate = rng(60, 95);
      spo2 = rng(96, 100);
      systolicBP = rng(110, 130);
      temp = rng(36.5, 37.5, 1);
      rr = rng(14, 20);
    }

    const diastolicBP = Math.round(systolicBP * 0.62 + rng(2, 8));

    const vitals: VitalSigns = {
      age, heartRate, spo2, systolicBP, diastolicBP,
      temperature: temp, respiratoryRate: rr,
      hasHypertension, hasDiabetes, hasHeartDisease,
    };

    const risk = calculateRisk(vitals);
    const ward = risk.classification === 'critical' ? 'ICU' :
      risk.classification === 'high' ? pick(['CCU', 'Emergency', 'ICU']) : pick(wards);

    const admitDate = new Date(Date.now() - rng(1, 30) * 86400000);

    patients.push({
      id: `CS-${String(1000 + i).padStart(4, '0')}`,
      name: `${firstName} ${lastName}`,
      age,
      gender,
      ward,
      room: `${ward.substring(0, 1)}-${rng(100, 420)}`,
      admittedAt: admitDate.toLocaleDateString('en-IN'),
      diagnosis: pick(diagnoses),
      heartRate,
      spo2,
      systolicBP,
      diastolicBP,
      temperature: temp,
      respiratoryRate: rr,
      riskScore: risk.score,
      classification: risk.classification,
      status: risk.label,
      priority: risk.classification === 'critical' ? 'critical' :
        risk.classification === 'high' ? 'high' :
        risk.classification === 'moderate' ? 'medium' : 'low',
      hasHypertension,
      hasDiabetes,
      hasHeartDisease,
      history: generateHistory(heartRate, spo2, systolicBP),
      doctor: pick(doctors),
    });
  }

  // Sort by risk score descending
  return patients.sort((a, b) => b.riskScore - a.riskScore);
}

export function mutateVitals(patient: Patient): Patient {
  const delta = () => rng(-4, 4);
  const newHR = Math.max(30, Math.min(200, patient.heartRate + delta()));
  const newSpo2 = Math.max(78, Math.min(100, patient.spo2 + rng(-1, 1)));
  const newSBP = Math.max(60, Math.min(220, patient.systolicBP + delta()));
  const newTemp = parseFloat(Math.max(34, Math.min(42, patient.temperature + (Math.random() - 0.5) * 0.3)).toFixed(1));
  const newRR = Math.max(6, Math.min(45, patient.respiratoryRate + rng(-2, 2)));

  const vitals: VitalSigns = {
    age: patient.age,
    heartRate: newHR, spo2: newSpo2, systolicBP: newSBP,
    diastolicBP: Math.round(newSBP * 0.62 + 5),
    temperature: newTemp, respiratoryRate: newRR,
    hasHypertension: patient.hasHypertension,
    hasDiabetes: patient.hasDiabetes,
    hasHeartDisease: patient.hasHeartDisease,
  };

  const risk = calculateRisk(vitals);
  const now = new Date();
  const newPoint: VitalPoint = {
    time: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    heartRate: newHR, spo2: newSpo2, bp: newSBP, temp: newTemp,
  };

  return {
    ...patient,
    heartRate: newHR, spo2: newSpo2, systolicBP: newSBP,
    diastolicBP: Math.round(newSBP * 0.62 + 5),
    temperature: newTemp, respiratoryRate: newRR,
    riskScore: risk.score,
    classification: risk.classification,
    status: risk.label,
    priority: risk.classification as Patient['priority'],
    history: [...patient.history.slice(-23), newPoint],
  };
}
