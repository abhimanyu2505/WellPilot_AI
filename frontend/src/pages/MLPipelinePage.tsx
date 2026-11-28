import React from 'react';
import { DataJourneyPipeline } from '../components/dashboard/DataJourneyPipeline';
import { ModelComparison } from '../components/dashboard/ModelComparison';
import { Layers, Database, Binary, Cpu, CheckCircle2, ShieldAlert } from 'lucide-react';

export const MLPipelinePage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Machine Learning & Data Pipeline Architecture</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            This page explains how raw telemetry becomes an AI recommendation.
          </p>
        </div>

        <span className="bg-sky-100 text-sky-800 text-xs font-bold px-3 py-1 rounded-full border border-sky-200">
          FastAPI + XGBoost Engine
        </span>
      </div>

      {/* Interactive Data Journey Pipeline */}
      <DataJourneyPipeline />

      {/* Model Comparison & Benchmarks */}
      <ModelComparison />

      {/* Feature Engineering Ratios & Physics Schema */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
          <Binary className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-extrabold text-slate-900 text-base">Engineered Feature Ratios & Domain Schema</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold uppercase text-petroleum-900">Flow Efficiency Ratio</span>
            <div className="text-sm font-mono font-bold text-slate-800 mt-1">OilRate / Choke%</div>
            <p className="text-xs text-slate-500 mt-1">Calculates volumetric oil throughput yielded per percentage choke orifice opening.</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold uppercase text-petroleum-900">Pressure Drawdown Ratio</span>
            <div className="text-sm font-mono font-bold text-slate-800 mt-1">WHP / BHP</div>
            <p className="text-xs text-slate-500 mt-1">Monitors reservoir inflow drawdown. Values &lt; 0.72 maintain stable sonic flow across choke orifice.</p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-xs font-bold uppercase text-petroleum-900">Orifice Differential ΔP</span>
            <div className="text-sm font-mono font-bold text-slate-800 mt-1">WHP - FLP</div>
            <p className="text-xs text-slate-500 mt-1">Pressure drop across choke valve orifice. Ensures positive pressure discharge into surface flowline.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MLPipelinePage;
