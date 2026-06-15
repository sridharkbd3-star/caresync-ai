// ============================================================
// ML ENSEMBLE – Random Forest + XGBoost simulation
// Weighted ensemble for production-grade risk scoring
// ============================================================

import { VitalSigns } from './riskEngine';

export interface MLPrediction {
  score: number;
  randomForestScore: number;
  xgboostScore: number;
  ensembleWeights: { rf: number; xgb: number };
  featureImportance: { feature: string; importance: number }[];
  modelVersion: string;
}

// Decision tree stumps for Random Forest simulation (5 trees)
function rfTree1(v: VitalSigns): number {
  if (v.spo2 < 90) return 85;
  if (v.heartRate > 120 || v.heartRate < 50) return 72;
  if (v.systolicBP > 160) return 58;
  return 22;
}

function rfTree2(v: VitalSigns): number {
  if (v.temperature > 39) return 78;
  if (v.respiratoryRate > 28) return 65;
  if (v.age > 75) return 48;
  return 18;
}

function rfTree3(v: VitalSigns): number {
  const comorb = (v.hasHypertension ? 1 : 0) + (v.hasDiabetes ? 1 : 0) + (v.hasHeartDisease ? 1 : 0);
  if (comorb >= 2 && v.spo2 < 93) return 80;
  if (v.systolicBP < 85) return 70;
  return 25 + comorb * 8;
}

function rfTree4(v: VitalSigns): number {
  if (v.spo2 < 85) return 92;
  if (v.heartRate > 140) return 75;
  if (v.temperature < 35.5) return 68;
  return 20;
}

function rfTree5(v: VitalSigns): number {
  const hrDev = Math.abs(v.heartRate - 75) / 75;
  const spo2Dev = Math.max(0, (97 - v.spo2) / 12);
  return Math.min(100, Math.round((hrDev + spo2Dev) * 50 + v.age * 0.3));
}

function randomForestPredict(v: VitalSigns): number {
  const trees = [rfTree1, rfTree2, rfTree3, rfTree4, rfTree5];
  const votes = trees.map(t => t(v));
  return Math.round(votes.reduce((a, b) => a + b, 0) / votes.length);
}

// XGBoost-style gradient boosted stumps (sequential residual correction)
function xgboostPredict(v: VitalSigns): number {
  let score = 30; // base prediction

  // Stump 1: SpO2
  if (v.spo2 < 92) score += 18;
  else if (v.spo2 < 95) score += 8;

  // Stump 2: Heart rate
  if (v.heartRate > 110) score += 14;
  else if (v.heartRate < 55) score += 12;

  // Stump 3: BP
  if (v.systolicBP > 150) score += 10;
  else if (v.systolicBP < 90) score += 15;

  // Stump 4: Temperature
  if (v.temperature > 38.5) score += 9;
  else if (v.temperature < 36) score += 7;

  // Stump 5: Respiratory
  if (v.respiratoryRate > 24) score += 8;

  // Stump 6: Age interaction
  if (v.age > 70 && v.spo2 < 94) score += 12;

  // Stump 7: Comorbidities
  if (v.hasHeartDisease) score += 6;
  if (v.hasDiabetes && v.spo2 < 95) score += 5;

  return Math.min(100, Math.round(score));
}

export function ensemblePredict(vitals: VitalSigns): MLPrediction {
  const rfScore = randomForestPredict(vitals);
  const xgbScore = xgboostPredict(vitals);

  // Dynamic weighting: XGBoost weighted higher for acute vitals, RF for chronic
  const acuteFactor = vitals.spo2 < 90 || vitals.heartRate > 130 ? 0.65 : 0.55;
  const rfWeight = 1 - acuteFactor;
  const xgbWeight = acuteFactor;

  const score = Math.min(100, Math.round(rfScore * rfWeight + xgbScore * xgbWeight));

  const featureImportance = [
    { feature: 'SpO₂', importance: vitals.spo2 < 95 ? 0.28 : 0.12 },
    { feature: 'Heart Rate', importance: Math.abs(vitals.heartRate - 75) > 25 ? 0.22 : 0.10 },
    { feature: 'Blood Pressure', importance: vitals.systolicBP > 140 || vitals.systolicBP < 90 ? 0.18 : 0.08 },
    { feature: 'Temperature', importance: vitals.temperature > 38 ? 0.14 : 0.06 },
    { feature: 'Respiratory Rate', importance: vitals.respiratoryRate > 22 ? 0.12 : 0.05 },
    { feature: 'Age', importance: vitals.age > 65 ? 0.10 : 0.04 },
    { feature: 'Comorbidities', importance: (vitals.hasHypertension || vitals.hasDiabetes || vitals.hasHeartDisease) ? 0.08 : 0.02 },
  ].sort((a, b) => b.importance - a.importance);

  return {
    score,
    randomForestScore: rfScore,
    xgboostScore: xgbScore,
    ensembleWeights: { rf: rfWeight, xgb: xgbWeight },
    featureImportance,
    modelVersion: 'CareSync-Ensemble-v2.1',
  };
}
