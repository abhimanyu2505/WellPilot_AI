export interface SensorReading {
  Time_hr: number;
  Choke_pct: number;
  OilRate_bbl_hr: number;
  WHP_psi: number;
  FLP_psi: number;
  BHP_psi: number;
}

export type ActionType = 'MAINTAIN' | 'OPEN_CHOKE' | 'CLOSE_CHOKE' | 'THRESHOLD_WARN';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface ConfidenceDetails {
  score: number; // 0 to 100
  level: 'GREEN' | 'YELLOW' | 'RED';
  colorClass: string;
  badgeBg: string;
  reasons: string[];
}

export interface CandidateChokePrediction {
  choke: number;
  predicted_oil_rate: number;
}

export interface ChokeOptimizationResult {
  recommended_choke: number;
  predicted_oil_rate: number;
  expected_gain: number;
  action: ActionType;
  recommendation_reason: string;
  candidate_predictions?: CandidateChokePrediction[];
  confidence?: ConfidenceDetails;
  risk_level?: RiskLevel;
}

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  playedSound?: boolean;
}

export type DigitalTwinMode = 'LIVE' | 'SIMULATION';

export interface APIResponseWrapper<T> {
  success: boolean;
  message: string;
  data: T | null;
  error?: any;
}

export interface SystemHealthResponseData {
  status: string;
  version: string;
  model_loaded: boolean;
  model_path: string;
}

export interface BatchPredictionResponseData {
  total_samples: number;
  predictions: ChokeOptimizationResult[];
}

export interface TelemetrySummaryData {
  total_readings: number;
  time_range_hr: {
    start: number;
    end: number;
  };
  pressure_averages_psi: {
    avg_WHP: number;
    avg_FLP: number;
    avg_BHP: number;
  };
  production_stats: {
    avg_oil_rate_bbl_hr: number;
    max_oil_rate_bbl_hr: number;
    avg_choke_pct: number;
  };
}

export interface CandidateCurvePoint {
  choke: number;
  predicted_rate: number;
  isCurrent: boolean;
  isRecommended: boolean;
}

export interface HistoricalRecommendation {
  id: string;
  timestamp: string;
  reading: SensorReading;
  result: ChokeOptimizationResult;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
  category: 'Pressure Drop' | 'Pressure Ratio' | 'Flow Efficiency' | 'Base Telemetry' | 'Derivative';
  description: string;
}

export interface SystemHealthStatus {
  status: 'healthy' | 'degraded' | 'offline';
  version: string;
  modelLoaded: boolean;
  modelName: string;
  featureColumnsCount: number;
  latencyMs: number;
  uptimeHours: number;
  cpuUsagePct: number;
  memoryUsageMb: number;
}
