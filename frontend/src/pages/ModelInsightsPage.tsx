import React from 'react';
import { FeatureImportance } from '../components/insights/FeatureImportance';
import { PhysicsPrimer } from '../components/insights/PhysicsPrimer';
import { EngineeringInsightsPanel } from '../components/insights/EngineeringInsightsPanel';
import { CollapsiblePanel } from '../components/common/CollapsiblePanel';
import { mockCurrentSensorReading } from '../mock/mockTelemetry';
import { Cpu, Award, Zap, Layers, Activity, BookOpen } from 'lucide-react';

export const ModelInsightsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Cpu className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Model Insights & Explainability</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            This page explains why the AI made its decision.
          </p>
        </div>

        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
          Reported Training R² = 0.984
        </span>
      </div>

      {/* Benchmark Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-petroleum-900 to-slate-900 text-white rounded-2xl p-4 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold uppercase">
            <span>Model Algorithm</span>
            <Award className="w-4 h-4 text-safety-400" />
          </div>
          <div className="text-xl font-extrabold text-white mt-1">XGBRegressor</div>
          <p className="text-[10px] text-slate-400">Gradient Boosted Decision Trees</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Accuracy Benchmark</span>
            <Zap className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-emerald-600 mt-1">R² = 0.984</div>
          <p className="text-[10px] text-slate-500">MAE: 1.42 bbl/hr | RMSE: 1.98 bbl/hr</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Feature Schema</span>
            <Layers className="w-4 h-4 text-petroleum-800" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-1">13 Features</div>
          <p className="text-[10px] text-slate-500">Loaded via feature_columns.pkl</p>
        </div>
      </div>

      {/* HERO SECTION: SHAP Feature Importance Bar Chart */}
      <FeatureImportance />

      {/* Expandable Accordion: Nodal Analysis & Petroleum Physics Primer */}
      <CollapsiblePanel
        id="physics_primer"
        title="Petroleum Engineering Physics Primer"
        subtitle="Nodal analysis, choke orifice hydraulic equations, and critical pressure boundary limits"
        icon={BookOpen}
        defaultExpanded={false}
      >
        <PhysicsPrimer />
      </CollapsiblePanel>

      {/* Expandable Accordion: Engineering Diagnostics & Diagnostics */}
      <CollapsiblePanel
        id="diagnostics_panel"
        title="Engineering Diagnostics & Diagnostics"
        subtitle="Choke pressure drop ratios, fluid velocity limits, and production yield diagnostics"
        icon={Activity}
        defaultExpanded={false}
      >
        <EngineeringInsightsPanel telemetry={mockCurrentSensorReading} />
      </CollapsiblePanel>
    </div>
  );
};
