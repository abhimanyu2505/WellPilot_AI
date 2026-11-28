import { SensorReading, AlertItem, AlertSeverity } from '../types';

/**
 * Evaluates live well telemetry and generates industrial safety alerts.
 */
export function evaluateIndustrialAlerts(reading: SensorReading): AlertItem[] {
  const alerts: AlertItem[] = [];
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const chokeDeltaP = reading.WHP_psi - reading.FLP_psi;
  const ratioWHP_FLP = reading.WHP_psi / (reading.FLP_psi || 1);
  const flowEfficiency = reading.OilRate_bbl_hr / (reading.Choke_pct || 1);
  const tubingDrawdown = reading.BHP_psi - reading.WHP_psi;

  // 1. Critical Drawdown Alert
  if (chokeDeltaP < 20) {
    alerts.push({
      id: `alert-crit-dp-${Date.now()}`,
      severity: 'CRITICAL',
      title: 'Excessive Choke Drawdown Danger',
      message: `Choke pressure drop (ΔP = ${chokeDeltaP.toFixed(1)} psi) is dangerously low (< 20 psi). High risk of flow backpressure failure.`,
      timestamp,
      read: false,
    });
  }

  // 2. Warning Pressure Ratio Alert
  if (ratioWHP_FLP < 1.30) {
    alerts.push({
      id: `alert-warn-pr-${Date.now()}`,
      severity: 'WARNING',
      title: 'Pressure Ratio Dropping',
      message: `WHP/FLP pressure ratio (${ratioWHP_FLP.toFixed(2)}) dropped below critical flow threshold (1.30). Sub-critical flow regime active.`,
      timestamp,
      read: false,
    });
  }

  // 3. Warning Flow Efficiency Alert
  if (flowEfficiency < 2.0) {
    alerts.push({
      id: `alert-warn-fe-${Date.now()}`,
      severity: 'WARNING',
      title: 'Production Efficiency Decreasing',
      message: `Flow efficiency (${flowEfficiency.toFixed(2)} bbl/hr/%) is low. Choke opening may be over-expanded relative to reservoir inflow.`,
      timestamp,
      read: false,
    });
  }

  // 4. Info Tubing Pressure Status
  if (tubingDrawdown > 2650) {
    alerts.push({
      id: `alert-info-dd-${Date.now()}`,
      severity: 'INFO',
      title: 'High Tubing Pressure Drop',
      message: `Tubing drawdown pressure (BHP - WHP = ${tubingDrawdown.toFixed(1)} psi) is within expected high-productivity operating envelope.`,
      timestamp,
      read: false,
    });
  }

  return alerts;
}
