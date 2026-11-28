import React, { useState, useEffect } from 'react';
import { SensorReading, ChokeOptimizationResult, CandidateCurvePoint } from '../types';
import { apiService } from '../services/api';
import { ChokeCurveChart } from '../components/predict/ChokeCurveChart';
import { RecommendationResult } from '../components/predict/RecommendationResult';
import { ConfidenceBadge } from '../components/predict/ConfidenceBadge';
import { calculateConfidenceScore, calculateRiskLevel } from '../utils/confidence';
import { mockCurrentSensorReading } from '../mock/mockTelemetry';
import { mockCandidateCurve, mockCurrentResult } from '../mock/mockPredictions';
import { Sliders, Cpu, ArrowRightLeft, Sparkles, Play, ShieldAlert } from 'lucide-react';

export const WhatIfAnalysisPage: React.FC = () => {
  const currentReading = mockCurrentSensorReading;

  const [simReading, setSimReading] = useState<SensorReading>({
    Time_hr: 120,
    Choke_pct: 55,
    OilRate_bbl_hr: 156,
    WHP_psi: 218,
    FLP_psi: 155,
    BHP_psi: 2890,
  });

  const [prediction, setPrediction] = useState<ChokeOptimizationResult>(mockCurrentResult);
  const [curveData, setCurveData] = useState<CandidateCurvePoint[]>(mockCandidateCurve);
  const [activePreset, setActivePreset] = useState<'normal' | 'drawdown' | 'high_pressure'>('normal');
  const [simFallbackError, setSimFallbackError] = useState<string | null>(null);

  const handleSliderChange = (name: keyof SensorReading, value: number) => {
    setSimReading((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const applyPreset = (preset: 'normal' | 'drawdown' | 'high_pressure') => {
    setActivePreset(preset);
    if (preset === 'normal') {
      setSimReading({ Time_hr: 120, Choke_pct: 55, OilRate_bbl_hr: 156, WHP_psi: 218, FLP_psi: 155, BHP_psi: 2890 });
    } else if (preset === 'drawdown') {
      setSimReading({ Time_hr: 120, Choke_pct: 65, OilRate_bbl_hr: 150.5, WHP_psi: 210, FLP_psi: 150, BHP_psi: 2850 });
    } else if (preset === 'high_pressure') {
      setSimReading({ Time_hr: 120, Choke_pct: 40, OilRate_bbl_hr: 106.4, WHP_psi: 262, FLP_psi: 183, BHP_psi: 3104 });
    }
  };

  const runWhatIfSimulation = async (inputState: SensorReading) => {
    try {
      const result = await apiService.predictChoke(inputState);
      const conf = calculateConfidenceScore(inputState, result);
      const risk = calculateRiskLevel(inputState);

      setPrediction({
        ...result,
        confidence: conf,
        risk_level: risk,
      });

      const updatedCurve: CandidateCurvePoint[] = result.candidate_predictions?.length
        ? result.candidate_predictions.map((pt) => ({
            choke: pt.choke,
            predicted_rate: pt.predicted_oil_rate,
            isCurrent: pt.choke === inputState.Choke_pct,
            isRecommended: pt.choke === result.recommended_choke,
          }))
        : [30, 35, 40, 45, 50, 55, 60, 65].map((chokeVal) => ({
            choke: chokeVal,
            predicted_rate: result.predicted_oil_rate,
            isCurrent: chokeVal === inputState.Choke_pct,
            isRecommended: chokeVal === result.recommended_choke,
          }));

      setCurveData(updatedCurve);
      setSimFallbackError(null);
    } catch (e: any) {
      const detail =
        e?.response?.data?.detail ||
        e?.response?.data?.error ||
        'Backend or authorized ML model artifacts unavailable';
      setSimFallbackError(String(detail));
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      runWhatIfSimulation(simReading);
    }, 250);
    return () => clearTimeout(timer);
  }, [simReading.Choke_pct, simReading.WHP_psi, simReading.FLP_psi, simReading.BHP_psi]);

  const confidence = prediction.confidence || calculateConfidenceScore(simReading, prediction);
  const risk = prediction.risk_level || calculateRiskLevel(simReading);

  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">What-If Digital Twin Sandbox</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Interactive sandbox to simulate what happens when operating pressures and choke aperture are modified.
          </p>
        </div>

        <ConfidenceBadge confidence={confidence} showDetails={false} />
      </div>

      {/* Explicit Fallback Notice when Model or Backend is Unavailable */}
      {simFallbackError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900 text-xs">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <div className="font-bold text-sm">Live What-If Model Inference Unavailable</div>
            <p className="mt-0.5 text-amber-800">
              {simFallbackError} Confidence and risk indicators still update from slider physics heuristics, while predicted rate cards display static synthetic demonstration defaults until authorized model artifacts are loaded.
            </p>
          </div>
        </div>
      )}

      {/* 3 Quick Scenario Preset Buttons */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Quick Operational Scenarios</span>
          <span className="text-[11px] text-slate-400">Click to automatically populate digital twin parameters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => applyPreset('normal')}
            className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
              activePreset === 'normal'
                ? 'bg-petroleum-800 text-white border-petroleum-900 shadow-md font-semibold'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 font-medium'
            }`}
          >
            <div>
              <div className="text-xs font-bold">Normal Operation</div>
              <div className="text-[10px] opacity-75 font-mono">55% Choke | 218 psi WHP</div>
            </div>
            <Play className="w-4 h-4 text-safety-400" />
          </button>

          <button
            onClick={() => applyPreset('high_pressure')}
            className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
              activePreset === 'high_pressure'
                ? 'bg-petroleum-800 text-white border-petroleum-900 shadow-md font-semibold'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 font-medium'
            }`}
          >
            <div>
              <div className="text-xs font-bold">High Reservoir Pressure</div>
              <div className="text-[10px] opacity-75 font-mono">40% Choke | 262 psi WHP</div>
            </div>
            <Play className="w-4 h-4 text-safety-400" />
          </button>

          <button
            onClick={() => applyPreset('drawdown')}
            className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
              activePreset === 'drawdown'
                ? 'bg-petroleum-800 text-white border-petroleum-900 shadow-md font-semibold'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 font-medium'
            }`}
          >
            <div>
              <div className="text-xs font-bold">High Drawdown Flow</div>
              <div className="text-[10px] opacity-75 font-mono">65% Choke | 210 psi WHP</div>
            </div>
            <Play className="w-4 h-4 text-safety-400" />
          </button>
        </div>
      </div>

      {/* Sliders Control Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
          <Sliders className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-bold text-slate-900 text-base">Digital Twin Parameter Controls</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Slider 1: Choke % */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700">Simulated Choke Opening (%)</label>
              <input
                type="number"
                value={simReading.Choke_pct}
                onChange={(e) => handleSliderChange('Choke_pct', Number(e.target.value))}
                className="w-20 px-2 py-1 text-xs font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded text-right"
              />
            </div>
            <input
              type="range"
              min="30"
              max="65"
              step="1"
              value={simReading.Choke_pct}
              onChange={(e) => handleSliderChange('Choke_pct', Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-safety-600"
            />
          </div>

          {/* Slider 2: WHP */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700">Wellhead Pressure - WHP (psi)</label>
              <input
                type="number"
                value={simReading.WHP_psi}
                onChange={(e) => handleSliderChange('WHP_psi', Number(e.target.value))}
                className="w-20 px-2 py-1 text-xs font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded text-right"
              />
            </div>
            <input
              type="range"
              min="150"
              max="350"
              step="1"
              value={simReading.WHP_psi}
              onChange={(e) => handleSliderChange('WHP_psi', Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-petroleum-700"
            />
          </div>

          {/* Slider 3: FLP */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700">Flowline Pressure - FLP (psi)</label>
              <input
                type="number"
                value={simReading.FLP_psi}
                onChange={(e) => handleSliderChange('FLP_psi', Number(e.target.value))}
                className="w-20 px-2 py-1 text-xs font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded text-right"
              />
            </div>
            <input
              type="range"
              min="80"
              max="240"
              step="1"
              value={simReading.FLP_psi}
              onChange={(e) => handleSliderChange('FLP_psi', Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-petroleum-700"
            />
          </div>

          {/* Slider 4: BHP */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-700">Bottomhole Pressure - BHP (psi)</label>
              <input
                type="number"
                value={simReading.BHP_psi}
                onChange={(e) => handleSliderChange('BHP_psi', Number(e.target.value))}
                className="w-20 px-2 py-1 text-xs font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded text-right"
              />
            </div>
            <input
              type="range"
              min="2000"
              max="3500"
              step="10"
              value={simReading.BHP_psi}
              onChange={(e) => handleSliderChange('BHP_psi', Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* Side-by-Side State Comparison (Highlights Changed Values) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
          <ArrowRightLeft className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-bold text-slate-900 text-base">Operating Point Comparison (Current vs Simulated)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Current Operating Point */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase text-slate-500">Current Base Operating State</span>
              <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div>Choke: <strong>{currentReading.Choke_pct}%</strong></div>
              <div>Rate: <strong>{currentReading.OilRate_bbl_hr} bbl/hr</strong></div>
              <div>WHP: <strong>{currentReading.WHP_psi} psi</strong></div>
              <div>BHP: <strong>{currentReading.BHP_psi} psi</strong></div>
            </div>
          </div>

          {/* Simulated Digital Twin Operating Point */}
          <div className="bg-petroleum-50 p-4 rounded-xl border border-petroleum-200">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase text-petroleum-900">Simulated Digital Twin State</span>
              <span className="bg-safety-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">SIMULATED</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono text-petroleum-900">
              <div className={simReading.Choke_pct !== currentReading.Choke_pct ? 'text-safety-600 font-bold bg-safety-100 px-1 rounded' : ''}>
                Choke: <strong>{simReading.Choke_pct}%</strong>
              </div>
              <div>Predicted: <strong className="text-safety-600">{prediction.predicted_oil_rate} bbl/hr</strong></div>
              <div className={simReading.WHP_psi !== currentReading.WHP_psi ? 'text-safety-600 font-bold bg-safety-100 px-1 rounded' : ''}>
                WHP: <strong>{simReading.WHP_psi} psi</strong>
              </div>
              <div className={risk === 'LOW' ? 'text-emerald-700' : 'text-amber-700 font-bold'}>
                Risk Level: <strong>{risk} RISK</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optimization Curve + Recommendation Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ChokeCurveChart curveData={curveData} />
        </div>
        <div className="lg:col-span-1">
          <RecommendationResult result={prediction} currentChoke={simReading.Choke_pct} />
        </div>
      </div>
    </div>
  );
};
