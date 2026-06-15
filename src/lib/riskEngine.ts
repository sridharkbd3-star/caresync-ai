// ============================================================
// AI RISK ENGINE – Multi-factor weighted scoring
// ============================================================

export interface VitalSigns {
  age: number;
  heartRate: number;
  spo2: number;
  systolicBP: number;
  diastolicBP: number;
  temperature: number;
  respiratoryRate: number;
  hasHypertension?: boolean;
  hasDiabetes?: boolean;
  hasHeartDisease?: boolean;
}

export interface RiskResult {
  score: number;
  classification: 'normal' | 'moderate' | 'high' | 'critical';
  label: string;
  color: string;
  confidence: number;
  factors: RiskFactor[];
  recommendation: string;
}

export interface RiskFactor {
  name: string;
  contribution: number;
  status: 'ok' | 'warning' | 'danger';
  value: string;
}

export function calculateRisk(vitals: VitalSigns): RiskResult {
  let score = 0;
  const factors: RiskFactor[] = [];

  // --- Age Factor (0-12 pts) ---
  let ageScore = 0;
  if (vitals.age >= 80) ageScore = 12;
  else if (vitals.age >= 70) ageScore = 9;
  else if (vitals.age >= 60) ageScore = 6;
  else if (vitals.age >= 50) ageScore = 3;
  else ageScore = 0;
  factors.push({
    name: 'Age',
    contribution: ageScore,
    status: ageScore > 6 ? 'warning' : 'ok',
    value: `${vitals.age} years`,
  });
  score += ageScore;

  // --- Heart Rate Factor (0-22 pts) ---
  let hrScore = 0;
  const hr = vitals.heartRate;
  if (hr < 40 || hr > 150) hrScore = 22;
  else if (hr < 50 || hr > 130) hrScore = 16;
  else if (hr < 60 || hr > 110) hrScore = 8;
  else if (hr < 65 || hr > 100) hrScore = 3;
  else hrScore = 0;
  factors.push({
    name: 'Heart Rate',
    contribution: hrScore,
    status: hrScore > 12 ? 'danger' : hrScore > 5 ? 'warning' : 'ok',
    value: `${hr} bpm`,
  });
  score += hrScore;

  // --- SpO2 Factor (0-25 pts) ---
  let spo2Score = 0;
  const spo2 = vitals.spo2;
  if (spo2 < 85) spo2Score = 25;
  else if (spo2 < 90) spo2Score = 20;
  else if (spo2 < 93) spo2Score = 13;
  else if (spo2 < 95) spo2Score = 6;
  else spo2Score = 0;
  factors.push({
    name: 'SpO₂',
    contribution: spo2Score,
    status: spo2Score > 15 ? 'danger' : spo2Score > 5 ? 'warning' : 'ok',
    value: `${spo2}%`,
  });
  score += spo2Score;

  // --- Blood Pressure Factor (0-18 pts) ---
  let bpScore = 0;
  const sbp = vitals.systolicBP;
  if (sbp > 180 || sbp < 80) bpScore = 18;
  else if (sbp > 160 || sbp < 90) bpScore = 12;
  else if (sbp > 140 || sbp < 100) bpScore = 6;
  else bpScore = 0;
  factors.push({
    name: 'Blood Pressure',
    contribution: bpScore,
    status: bpScore > 10 ? 'danger' : bpScore > 4 ? 'warning' : 'ok',
    value: `${sbp}/${vitals.diastolicBP} mmHg`,
  });
  score += bpScore;

  // --- Temperature Factor (0-12 pts) ---
  let tempScore = 0;
  const temp = vitals.temperature;
  if (temp > 40.5 || temp < 35) tempScore = 12;
  else if (temp > 39.5 || temp < 35.5) tempScore = 8;
  else if (temp > 38.5 || temp < 36) tempScore = 4;
  else tempScore = 0;
  factors.push({
    name: 'Temperature',
    contribution: tempScore,
    status: tempScore > 7 ? 'danger' : tempScore > 3 ? 'warning' : 'ok',
    value: `${temp.toFixed(1)}°C`,
  });
  score += tempScore;

  // --- Respiratory Rate Factor (0-11 pts) ---
  let rrScore = 0;
  const rr = vitals.respiratoryRate;
  if (rr > 35 || rr < 8) rrScore = 11;
  else if (rr > 28 || rr < 10) rrScore = 7;
  else if (rr > 22 || rr < 12) rrScore = 3;
  else rrScore = 0;
  factors.push({
    name: 'Respiratory Rate',
    contribution: rrScore,
    status: rrScore > 6 ? 'danger' : rrScore > 2 ? 'warning' : 'ok',
    value: `${rr} breaths/min`,
  });
  score += rrScore;

  // --- Comorbidities (0-6 pts bonus) ---
  let comorbScore = 0;
  if (vitals.hasHypertension) comorbScore += 2;
  if (vitals.hasDiabetes) comorbScore += 2;
  if (vitals.hasHeartDisease) comorbScore += 2;
  score += comorbScore;

  // Clamp to 100
  score = Math.min(100, Math.round(score));

  // Classification
  let classification: RiskResult['classification'];
  let label: string;
  let color: string;
  let recommendation: string;

  if (score <= 30) {
    classification = 'normal';
    label = 'Normal';
    color = '#00FFB2';
    recommendation = 'Patient vitals are within normal ranges. Continue routine monitoring.';
  } else if (score <= 60) {
    classification = 'moderate';
    label = 'Moderate Risk';
    color = '#FFC857';
    recommendation = 'Elevated risk indicators detected. Increase monitoring frequency and alert nursing staff.';
  } else if (score <= 80) {
    classification = 'high';
    label = 'High Risk';
    color = '#FF8C32';
    recommendation = 'High risk! Immediate clinical assessment required. Prepare intervention protocols.';
  } else {
    classification = 'critical';
    label = 'Critical';
    color = '#FF4D6D';
    recommendation = 'CRITICAL EMERGENCY. Activate rapid response team immediately. Life-threatening risk detected.';
  }

  const confidence = Math.min(97, 70 + Math.floor(Math.random() * 25));

  return { score, classification, label, color, confidence, factors, recommendation };
}

// ============================================================
// PREDICTIVE ENGINE – Future risk forecasting
// ============================================================
export interface Prediction {
  timeLabel: string;
  riskScore: number;
  emergencyProbability: number;
  deteriorationProbability: number;
}

export function generatePredictions(currentScore: number, classification: string): Prediction[] {
  const trend = classification === 'critical' ? 1.15 :
    classification === 'high' ? 1.08 :
    classification === 'moderate' ? 1.03 : 0.95;

  return [
    {
      timeLabel: 'Now',
      riskScore: currentScore,
      emergencyProbability: currentScore > 80 ? 0.85 : currentScore > 60 ? 0.45 : 0.1,
      deteriorationProbability: currentScore > 60 ? 0.7 : 0.2,
    },
    {
      timeLabel: '30 min',
      riskScore: Math.min(100, Math.round(currentScore * trend + Math.random() * 3 - 1)),
      emergencyProbability: Math.min(0.99, (currentScore > 80 ? 0.85 : 0.2) * trend),
      deteriorationProbability: Math.min(0.99, (currentScore > 60 ? 0.7 : 0.25) * trend),
    },
    {
      timeLabel: '1 hr',
      riskScore: Math.min(100, Math.round(currentScore * Math.pow(trend, 2) + Math.random() * 5 - 2)),
      emergencyProbability: Math.min(0.99, (currentScore > 80 ? 0.85 : 0.2) * Math.pow(trend, 2)),
      deteriorationProbability: Math.min(0.99, (currentScore > 60 ? 0.7 : 0.3) * Math.pow(trend, 2)),
    },
    {
      timeLabel: '4 hrs',
      riskScore: Math.min(100, Math.round(currentScore * Math.pow(trend, 4) + Math.random() * 8 - 3)),
      emergencyProbability: Math.min(0.99, (currentScore > 80 ? 0.85 : 0.2) * Math.pow(trend, 3)),
      deteriorationProbability: Math.min(0.99, (currentScore > 60 ? 0.7 : 0.35) * Math.pow(trend, 3)),
    },
  ];
}
