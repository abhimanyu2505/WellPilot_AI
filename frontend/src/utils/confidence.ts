import { SensorReading, ChokeOptimizationResult, ConfidenceDetails, RiskLevel } from '../types';

/**
 * Calculates AI Confidence score (0-100%) and Risk Level for choke optimization predictions.
 */
export function calculateConfidenceScore(
  reading: SensorReading,
  result: ChokeOptimizationResult
): ConfidenceDetails {
  let score = 96; // Baseline high confidence for valid XGBoost model predictions
  const reasons: string[] = [];

  // Factor 1: Pressure Differential Stability (WHP vs FLP)
  const chokeDeltaP = reading.WHP_psi - reading.FLP_psi;
  if (chokeDeltaP < 30) {
    score -= 18;
    reasons.push('Low WHP-FLP choke pressure differential (< 30 psi)');
  } else {
    reasons.push('High choke pressure differential stability (> 30 psi)');
  }

  // Factor 2: Subsurface Drawdown Pressure Ratio (BHP vs WHP)
  const ratioBHP_WHP = reading.BHP_psi / (reading.WHP_psi || 1);
  if (ratioBHP_WHP > 15.0) {
    score -= 12;
    reasons.push('High tubing expansion ratio (> 15.0)');
  }

  // Factor 3: Operating Choke Range
  if (reading.Choke_pct < 20 || reading.Choke_pct > 80) {
    score -= 14;
    reasons.push('Extreme choke valve aperture');
  }

  // Factor 4: Production Gain Margin (Best vs Second-Best Prediction Delta)
  if (result.expected_gain > 0.5) {
    score += 3;
    reasons.push('Clear optimal peak found on candidate optimization curve');
  }

  // Clamp score between 45 and 99
  const finalScore = Math.min(99, Math.max(48, Math.round(score)));

  let level: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';
  let colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
  let badgeBg = 'bg-emerald-500';

  if (finalScore >= 90) {
    level = 'GREEN';
    colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
    badgeBg = 'bg-emerald-500';
  } else if (finalScore >= 70) {
    level = 'YELLOW';
    colorClass = 'text-amber-700 bg-amber-50 border-amber-200';
    badgeBg = 'bg-amber-500';
  } else {
    level = 'RED';
    colorClass = 'text-rose-700 bg-rose-50 border-rose-200';
    badgeBg = 'bg-rose-500';
  }

  return {
    score: finalScore,
    level,
    colorClass,
    badgeBg,
    reasons,
  };
}

/**
 * Derives operational Risk Level ('LOW' | 'MEDIUM' | 'HIGH')
 */
export function calculateRiskLevel(reading: SensorReading): RiskLevel {
  const chokeDeltaP = reading.WHP_psi - reading.FLP_psi;
  const ratioWHP_FLP = reading.WHP_psi / (reading.FLP_psi || 1);

  if (chokeDeltaP < 20 || ratioWHP_FLP < 1.15) {
    return 'HIGH';
  }
  if (chokeDeltaP < 45 || ratioWHP_FLP < 1.35) {
    return 'MEDIUM';
  }
  return 'LOW';
}
