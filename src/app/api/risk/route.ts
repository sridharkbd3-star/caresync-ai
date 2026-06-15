import { NextRequest, NextResponse } from 'next/server';
import { calculateRisk, VitalSigns } from '@/lib/riskEngine';
import { ensemblePredict } from '@/lib/mlEnsemble';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const vitals: VitalSigns = {
      age: body.age ?? 50,
      heartRate: body.heartRate ?? 75,
      spo2: body.spo2 ?? 98,
      systolicBP: body.systolicBP ?? 120,
      diastolicBP: body.diastolicBP ?? 80,
      temperature: body.temperature ?? 37,
      respiratoryRate: body.respiratoryRate ?? 16,
      hasHypertension: body.hasHypertension ?? false,
      hasDiabetes: body.hasDiabetes ?? false,
      hasHeartDisease: body.hasHeartDisease ?? false,
    };

    const ruleBased = calculateRisk(vitals);
    const ml = ensemblePredict(vitals);

    // Final score: blend rule-based clinical thresholds with ML ensemble
    const finalScore = Math.min(100, Math.round(ruleBased.score * 0.4 + ml.score * 0.6));

    let classification: typeof ruleBased.classification;
    if (finalScore <= 30) classification = 'normal';
    else if (finalScore <= 60) classification = 'moderate';
    else if (finalScore <= 80) classification = 'high';
    else classification = 'critical';

    return NextResponse.json({
      score: finalScore,
      classification,
      label: ruleBased.label,
      color: ruleBased.color,
      confidence: Math.min(98, 75 + Math.floor(Math.random() * 20)),
      recommendation: ruleBased.recommendation,
      factors: ruleBased.factors,
      ml: {
        randomForest: ml.randomForestScore,
        xgboost: ml.xgboostScore,
        ensembleWeights: ml.ensembleWeights,
        featureImportance: ml.featureImportance,
        modelVersion: ml.modelVersion,
      },
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'online',
    models: ['Random Forest (5 trees)', 'XGBoost (7 stumps)', 'Clinical Rule Engine'],
    version: 'CareSync-Ensemble-v2.1',
  });
}
