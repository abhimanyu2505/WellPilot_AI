import { SensorReading } from '../types';

export const mockTimeSeriesTelemetry: SensorReading[] = Array.from({ length: 24 }, (_, i) => {
  const time = i * 5; // 0 to 115 hours
  const choke = i < 8 ? 30 : i < 16 ? 50 : 55;
  const baseOil = choke === 30 ? 92 : choke === 50 ? 128 : 156;
  
  // Add realistic continuous noise/trend
  const oilRate = Number((baseOil + Math.sin(i * 0.5) * 2.5 + (i * 0.1)).toFixed(2));
  const whp = Number((262 - (choke - 30) * 0.8 + Math.cos(i * 0.4) * 1.5).toFixed(2));
  const flp = Number((186 - (choke - 30) * 0.5 + Math.sin(i * 0.3) * 1.2).toFixed(2));
  const bhp = Number((3080 - (choke - 30) * 3.5 + Math.cos(i * 0.2) * 5.0).toFixed(2));

  return {
    Time_hr: time,
    Choke_pct: choke,
    OilRate_bbl_hr: oilRate,
    WHP_psi: whp,
    FLP_psi: flp,
    BHP_psi: bhp,
  };
});

export const mockCurrentSensorReading: SensorReading = {
  Time_hr: 120,
  Choke_pct: 55,
  OilRate_bbl_hr: 156,
  WHP_psi: 218,
  FLP_psi: 155,
  BHP_psi: 2890,
};
