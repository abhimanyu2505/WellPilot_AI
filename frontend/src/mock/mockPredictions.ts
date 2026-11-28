import { CandidateCurvePoint, ChokeOptimizationResult, HistoricalRecommendation } from '../types';

export const mockCandidateCurve: CandidateCurvePoint[] = [
  { choke: 30, predicted_rate: 158.26, isCurrent: false, isRecommended: false },
  { choke: 35, predicted_rate: 158.26, isCurrent: false, isRecommended: false },
  { choke: 40, predicted_rate: 158.26, isCurrent: false, isRecommended: false },
  { choke: 45, predicted_rate: 158.26, isCurrent: false, isRecommended: false },
  { choke: 50, predicted_rate: 158.26, isCurrent: false, isRecommended: false },
  { choke: 55, predicted_rate: 158.28, isCurrent: true, isRecommended: true },
  { choke: 60, predicted_rate: 158.27, isCurrent: false, isRecommended: false },
  { choke: 65, predicted_rate: 155.80, isCurrent: false, isRecommended: false },
];

export const mockCurrentResult: ChokeOptimizationResult = {
  recommended_choke: 55.0,
  predicted_oil_rate: 158.28,
  expected_gain: 2.28,
  action: 'MAINTAIN',
  recommendation_reason: 'Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr).',
};

export const mockHistoricalRecommendations: HistoricalRecommendation[] = [
  {
    id: 'REC-1008',
    timestamp: '2026-07-26 02:30:00',
    reading: { Time_hr: 120, Choke_pct: 55, OilRate_bbl_hr: 156, WHP_psi: 218, FLP_psi: 155, BHP_psi: 2890 },
    result: {
      recommended_choke: 55,
      predicted_oil_rate: 158.28,
      expected_gain: 2.28,
      action: 'MAINTAIN',
      recommendation_reason: 'Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr).'
    }
  },
  {
    id: 'REC-1007',
    timestamp: '2026-07-26 01:15:00',
    reading: { Time_hr: 115, Choke_pct: 50, OilRate_bbl_hr: 148.5, WHP_psi: 228, FLP_psi: 160, BHP_psi: 2940 },
    result: {
      recommended_choke: 55,
      predicted_oil_rate: 158.26,
      expected_gain: 9.76,
      action: 'OPEN_CHOKE',
      recommendation_reason: 'Increasing choke opening by +5% to 55% maximizes oil rate while maintaining WHP/BHP stability.'
    }
  },
  {
    id: 'REC-1006',
    timestamp: '2026-07-26 00:00:00',
    reading: { Time_hr: 110, Choke_pct: 50, OilRate_bbl_hr: 147.2, WHP_psi: 230, FLP_psi: 162, BHP_psi: 2955 },
    result: {
      recommended_choke: 50,
      predicted_oil_rate: 147.2,
      expected_gain: 0.0,
      action: 'MAINTAIN',
      recommendation_reason: 'Operating pressure conditions are stable. Maintain 50% choke opening.'
    }
  },
  {
    id: 'REC-1005',
    timestamp: '2026-07-25 22:45:00',
    reading: { Time_hr: 105, Choke_pct: 65, OilRate_bbl_hr: 155.8, WHP_psi: 210, FLP_psi: 150, BHP_psi: 2850 },
    result: {
      recommended_choke: 55,
      predicted_oil_rate: 158.28,
      expected_gain: 2.48,
      action: 'CLOSE_CHOKE',
      recommendation_reason: 'Reducing choke from 65% to 55% prevents excessive drawdown and increases overall production rate.'
    }
  },
  {
    id: 'REC-1004',
    timestamp: '2026-07-25 21:30:00',
    reading: { Time_hr: 100, Choke_pct: 65, OilRate_bbl_hr: 150.5, WHP_psi: 225, FLP_psi: 160, BHP_psi: 2933 },
    result: {
      recommended_choke: 55,
      predicted_oil_rate: 158.28,
      expected_gain: 7.78,
      action: 'CLOSE_CHOKE',
      recommendation_reason: 'High pressure differential detected. Reducing choke to 55% optimizes production.'
    }
  },
  {
    id: 'REC-1003',
    timestamp: '2026-07-25 20:15:00',
    reading: { Time_hr: 95, Choke_pct: 40, OilRate_bbl_hr: 106.4, WHP_psi: 262, FLP_psi: 183, BHP_psi: 3104 },
    result: {
      recommended_choke: 55,
      predicted_oil_rate: 158.26,
      expected_gain: 51.86,
      action: 'OPEN_CHOKE',
      recommendation_reason: 'Sub-critical choke flow regime. Opening choke from 40% to 55% will unlock substantial production.'
    }
  }
];
