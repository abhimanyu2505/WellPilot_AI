import React, { useState, useEffect } from 'react';
import { ProductionChart } from '../components/dashboard/ProductionChart';
import { RecommendationResult } from '../components/predict/RecommendationResult';
import { MetricCard } from '../components/common/MetricCard';
import { WellSchematic } from '../components/dashboard/WellSchematic';
import { EngineeringTooltip } from '../components/common/EngineeringTooltip';
import { mockCurrentSensorReading } from '../mock/mockTelemetry';
import { mockCurrentResult } from '../mock/mockPredictions';
import { SensorReading, ChokeOptimizationResult } from '../types';
import { apiService } from '../services/api';
import { Sparkles, Droplets, Gauge, ShieldCheck, ChevronDown, ChevronUp, Layers, AlertTriangle } from 'lucide-react';
import { PageTab } from '../components/common/Sidebar';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardPageProps {
  onNavigate: (tab: PageTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const [reading] = useState<SensorReading>(mockCurrentSensorReading);
  const [result, setResult] = useState<ChokeOptimizationResult>(mockCurrentResult);
  const [isLiveInference, setIsLiveInference] = useState<boolean>(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [showEngineeringSummary, setShowEngineeringSummary] = useState<boolean>(false);

  const fetchLiveDashboard = async () => {
    try {
      const apiResult = await apiService.predictChoke(reading);
      setResult(apiResult);
      setIsLiveInference(true);
      setFallbackNotice(null);
    } catch (err: any) {
      const detail =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        'Backend or authorized ML model artifacts unavailable';
      setIsLiveInference(false);
      setFallbackNotice(detail);
    }
  };

  useEffect(() => {
    fetchLiveDashboard();
    const interval = setInterval(fetchLiveDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

  const confidenceScore = result.confidence?.score !== undefined ? Math.round(result.confidence.score) : 96;

  const deltaPTubing = (reading.BHP_psi - reading.WHP_psi).toFixed(1);
  const deltaPChoke = (reading.WHP_psi - reading.FLP_psi).toFixed(1);
  const flowEfficiency = (reading.OilRate_bbl_hr / reading.Choke_pct).toFixed(2);
  const pressureRatio = (reading.WHP_psi / reading.BHP_psi).toFixed(3);

  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header Statement */}
      <div className="text-xs font-semibold text-slate-500 bg-white/80 px-4 py-2 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-2">
        <span>Well operational telemetry, ML choke optimization decision support, and nodal flow schematic.</span>
        <span
          className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
            isLiveInference
              ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
              : 'text-amber-800 bg-amber-50 border-amber-200'
          }`}
        >
          {isLiveInference ? 'Source: Live FastAPI + XGBoost' : 'Source: Synthetic Demo Baseline'}
        </span>
      </div>

      {/* Explicit Demo Fallback Banner when Backend or Model Artifacts are Unavailable */}
      {fallbackNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start space-x-3 text-amber-900 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-bold">Synthetic Demonstration Preview Active:</span> Live ML inference is currently unavailable ({fallbackNotice}). Dashboard charts and cards below display labeled demonstration values rather than live model predictions.
          </div>
        </div>
      )}

      {/* HERO SECTION (~50% viewport): Hero Graph (9 cols) + Compact AI Decision Card (3 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-9">
          <ProductionChart />
        </div>
        <div className="lg:col-span-3">
          <RecommendationResult
            result={result}
            currentChoke={reading.Choke_pct}
          />
        </div>
      </div>

      {/* IMMEDIATELY BELOW HERO GRAPH: ONLY FOUR KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <EngineeringTooltip term="Choke Position">
          <div className="w-full">
            <MetricCard
              title="Recommended Choke"
              value={result.recommended_choke}
              unit="%"
              subtitle={`Action: ${result.action}`}
              icon={Sparkles}
              color="orange"
              trend="AI Target"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="Oil Rate">
          <div className="w-full">
            <MetricCard
              title="Current Oil Rate"
              value={reading.OilRate_bbl_hr}
              unit="bbl/hr"
              subtitle={`Predicted: ${result.predicted_oil_rate} bbl/hr`}
              icon={Droplets}
              color="emerald"
              trend="Measured Flow"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="Choke Position">
          <div className="w-full">
            <MetricCard
              title="Model Confidence"
              value={confidenceScore}
              unit="%"
              subtitle="13 Decision Trees"
              icon={ShieldCheck}
              color="blue"
              trend="High Accuracy"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="Choke Position">
          <div className="w-full">
            <MetricCard
              title="Current Choke Position"
              value={reading.Choke_pct}
              unit="%"
              subtitle="Active Orifice Opening"
              icon={Gauge}
              color="indigo"
              trend="Control State"
            />
          </div>
        </EngineeringTooltip>
      </div>

      {/* IMMEDIATELY BELOW KPI CARDS: INTERACTIVE VECTOR WELL SCHEMATIC */}
      <WellSchematic reading={reading} />

      {/* BELOW WELL SCHEMATIC: EXPANDABLE ENGINEERING SUMMARY (Collapsed by default) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <button
          onClick={() => setShowEngineeringSummary(!showEngineeringSummary)}
          className="w-full p-4 sm:p-5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between transition-colors text-left"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-petroleum-50 rounded-xl border border-petroleum-100 text-petroleum-800">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Engineering Summary & Nodal Diagnostics</h3>
              <p className="text-xs text-slate-500">Pressure ratios, flow efficiency, choke orifice pressure drop & drawdown physics</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-petroleum-800 bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
              {showEngineeringSummary ? 'Collapse Details' : 'Expand Engineering Details'}
            </span>
            {showEngineeringSummary ? (
              <ChevronUp className="w-5 h-5 text-slate-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500" />
            )}
          </div>
        </button>

        <AnimatePresence>
          {showEngineeringSummary && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="p-6 border-t border-slate-200 bg-slate-900 text-white"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <EngineeringTooltip term="Flow Efficiency">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Flow Efficiency</span>
                  </EngineeringTooltip>
                  <div className="text-2xl font-extrabold text-white font-mono mt-1">{flowEfficiency}</div>
                  <div className="text-[11px] text-emerald-400 font-medium mt-0.5">bbl/hr per % choke</div>
                </div>

                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <EngineeringTooltip term="Pressure Ratio">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pressure Ratio (WHP/BHP)</span>
                  </EngineeringTooltip>
                  <div className="text-2xl font-extrabold text-safety-400 font-mono mt-1">{pressureRatio}</div>
                  <div className="text-[11px] text-slate-300 font-medium mt-0.5">Critical Boundary: &lt; 0.720</div>
                </div>

                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <EngineeringTooltip term="Pressure Drop">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Choke Valve ΔP</span>
                  </EngineeringTooltip>
                  <div className="text-2xl font-extrabold text-sky-400 font-mono mt-1">{deltaPChoke} <span className="text-xs font-normal">psi</span></div>
                  <div className="text-[11px] text-slate-300 font-medium mt-0.5">WHP - FLP Orifice Drop</div>
                </div>

                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <EngineeringTooltip term="BHP">
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tubing Drawdown ΔP</span>
                  </EngineeringTooltip>
                  <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-1">{deltaPTubing} <span className="text-xs font-normal">psi</span></div>
                  <div className="text-[11px] text-slate-300 font-medium mt-0.5">BHP - WHP Hydrostatic Column</div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
