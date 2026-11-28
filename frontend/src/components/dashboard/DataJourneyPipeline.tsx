import React, { useState } from 'react';
import { Database, Filter, BarChart3, Binary, Cpu, CheckCircle, PackageCheck, Server, Sparkles, LayoutDashboard, X, ArrowRight } from 'lucide-react';

export const DataJourneyPipeline: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<number | null>(null);

  const stages = [
    {
      id: 1,
      name: 'CSV Raw Data',
      icon: Database,
      summary: 'Time-series well telemetry',
      details: 'Historical production records containing Choke %, Oil Rate, Wellhead Pressure (WHP), Flowline Pressure (FLP), and Bottomhole Pressure (BHP).',
      output: 'raw_telemetry.csv',
    },
    {
      id: 2,
      name: 'Data Cleaning',
      icon: Filter,
      summary: 'Outlier & shut-in filtering',
      details: 'Filtered non-physical sensor spikes, missing readings, and well shut-in transient periods (Choke = 0% or OilRate = 0).',
      output: 'cleaned_data.parquet',
    },
    {
      id: 3,
      name: 'EDA & Correlations',
      icon: BarChart3,
      summary: 'Hydraulic pressure analysis',
      details: 'Explored correlation heatmaps, choke performance curves, nodal analysis pressure differentials, and inflow performance relationships.',
      output: 'eda_report.html',
    },
    {
      id: 4,
      name: 'Feature Engineering',
      icon: Binary,
      summary: '13 domain physics features',
      details: 'Engineered domain-specific petroleum physics ratios: Flow Efficiency (OilRate/Choke), Pressure Ratios (WHP/BHP, WHP/FLP), and Tubing Drawdown ΔP.',
      output: 'feature_schema.pkl',
    },
    {
      id: 5,
      name: 'Model Training',
      icon: Cpu,
      summary: 'Cross-validated hyper-parameter tuning',
      details: 'Trained 5 candidate algorithms using 5-fold time-series split cross-validation with Bayesian hyperparameter optimization.',
      output: 'models_checkpoint/',
    },
    {
      id: 6,
      name: 'Model Evaluation',
      icon: CheckCircle,
      summary: 'Benchmark validation',
      details: 'Evaluated models on holdout test dataset. XGBoost outperformed all baselines with R² = 0.984 and MAE = 1.42 bbl/hr.',
      output: 'eval_metrics.json',
    },
    {
      id: 7,
      name: 'XGBoost Artifact',
      icon: PackageCheck,
      summary: 'Serialized model binary',
      details: 'Exported optimal XGBRegressor model weights and feature encoder transformers as production artifacts.',
      output: 'xgboost_oilwell_model.pkl',
    },
    {
      id: 8,
      name: 'FastAPI Microservice',
      icon: Server,
      summary: 'REST API endpoint',
      details: 'High-throughput async Python service exposing POST /api/v1/predict and GET /api/v1/health with sub-15ms execution latency.',
      output: 'http://localhost:8000',
    },
    {
      id: 9,
      name: 'Real-Time Prediction',
      icon: Sparkles,
      summary: 'Optimal choke search',
      details: 'Evaluates candidate choke settings (30%-65%) in real time to locate the peak oil rate optimization point.',
      output: 'ChokeOptimizationResult',
    },
    {
      id: 10,
      name: 'Operator Dashboard',
      icon: LayoutDashboard,
      summary: 'Industrial UI/UX',
      details: 'Modern React dashboard rendering real-time telemetry, interactive schematic, AI decision rationale, and copilot insights.',
      output: 'Autonomous Industrial Platform',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-petroleum-50 text-petroleum-800 rounded-lg border border-petroleum-100">
            <PackageCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">End-to-End Data & Model Journey</h3>
            <p className="text-xs text-slate-500">Interactive pipeline flow from raw telemetry to autonomous UI execution. Click any stage to inspect.</p>
          </div>
        </div>

        <span className="text-xs text-slate-400 font-mono">10 Pipeline Stages</span>
      </div>

      {/* Horizontal Pipeline Steps */}
      <div className="overflow-x-auto pb-2">
        <div className="flex items-center space-x-2 min-w-[900px]">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = selectedStage === stage.id;

            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => setSelectedStage(stage.id)}
                  className={`flex-1 p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-petroleum-900 text-white border-petroleum-900 shadow-md scale-105'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-70 mb-1 font-mono">
                    <span>STAGE 0{stage.id}</span>
                  </div>
                  <div className="flex items-center space-x-2 mb-1">
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-safety-400' : 'text-petroleum-700'}`} />
                    <span className="font-bold text-xs truncate">{stage.name}</span>
                  </div>
                  <div className={`text-[10px] truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                    {stage.summary}
                  </div>
                </button>

                {idx < stages.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Click Stage Details Modal / Expanded View */}
      {selectedStage !== null && (
        <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 relative animate-in fade-in duration-200">
          <button
            onClick={() => setSelectedStage(null)}
            className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>

          {(() => {
            const active = stages.find((s) => s.id === selectedStage);
            if (!active) return null;
            const Icon = active.icon;
            return (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Icon className="w-5 h-5 text-safety-400" />
                  <h4 className="font-extrabold text-base text-white">
                    Stage {active.id}: {active.name}
                  </h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-normal">{active.details}</p>
                <div className="pt-2 flex items-center justify-between text-xs font-mono text-slate-400 border-t border-slate-800">
                  <span>Artifact/Output:</span>
                  <span className="text-emerald-400 font-bold">{active.output}</span>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
