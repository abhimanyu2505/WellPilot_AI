import { FeatureImportanceItem, SystemHealthStatus } from '../types';

export const mockFeatureImportances: FeatureImportanceItem[] = [
  {
    feature: 'FlowEfficiency',
    importance: 0.384,
    category: 'Flow Efficiency',
    description: 'Ratio of measured oil flow rate relative to choke opening percentage (OilRate / Choke_pct)'
  },
  {
    feature: 'PressureDrop_BHP_WHP',
    importance: 0.226,
    category: 'Pressure Drop',
    description: 'Tubing drawdown pressure differential (BHP_psi - WHP_psi)'
  },
  {
    feature: 'PressureDrop_WHP_FLP',
    importance: 0.145,
    category: 'Pressure Drop',
    description: 'Choke valve pressure drop across wellhead and flowline (WHP_psi - FLP_psi)'
  },
  {
    feature: 'PressureRatio_BHP_WHP',
    importance: 0.089,
    category: 'Pressure Ratio',
    description: 'Reservoir to wellhead expansion pressure ratio (BHP / WHP)'
  },
  {
    feature: 'WHP_psi',
    importance: 0.062,
    category: 'Base Telemetry',
    description: 'Surface Wellhead Pressure in psi'
  },
  {
    feature: 'Choke_pct',
    importance: 0.048,
    category: 'Base Telemetry',
    description: 'Adjustable choke valve opening percentage (0% to 100%)'
  },
  {
    feature: 'PressureRatio_WHP_FLP',
    importance: 0.024,
    category: 'Pressure Ratio',
    description: 'Choke valve pressure ratio (WHP / FLP)'
  },
  {
    feature: 'BHP_psi',
    importance: 0.012,
    category: 'Base Telemetry',
    description: 'Subsurface Bottomhole Pressure in psi'
  },
  {
    feature: 'WHP_Change',
    importance: 0.006,
    category: 'Derivative',
    description: 'Rate of change of WHP over time (psi/hr)'
  },
  {
    feature: 'FLP_Change',
    importance: 0.004,
    category: 'Derivative',
    description: 'Rate of change of FLP over time (psi/hr)'
  }
];

export const mockSystemHealth: SystemHealthStatus = {
  status: 'healthy',
  version: '1.0.0',
  modelLoaded: true,
  modelName: 'xgboost_oilwell_model.pkl',
  featureColumnsCount: 13,
  latencyMs: 14,
  uptimeHours: 142.5,
  cpuUsagePct: 8.4,
  memoryUsageMb: 245
};
