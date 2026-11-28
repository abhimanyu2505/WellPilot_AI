import React from 'react';
import { Award, Zap, Cpu, CheckCircle2, Info } from 'lucide-react';

export const ModelComparison: React.FC = () => {
  const models = [
    {
      name: 'XGBoost (Production)',
      champion: true,
      mae: '1.42 bbl/hr',
      rmse: '1.98 bbl/hr',
      r2: '0.984',
      latency: '2.1 ms',
      status: 'Selected Champion',
      notes: 'Optimal non-linear hydraulic tree splits & gradient boosting speed.',
    },
    {
      name: 'Gradient Boosting',
      champion: false,
      mae: '2.15 bbl/hr',
      rmse: '2.84 bbl/hr',
      r2: '0.968',
      latency: '5.8 ms',
      status: 'Candidate Model',
      notes: 'Good accuracy but slower tree construction & higher latency.',
    },
    {
      name: 'Extra Trees',
      champion: false,
      mae: '2.45 bbl/hr',
      rmse: '3.12 bbl/hr',
      r2: '0.959',
      latency: '4.6 ms',
      status: 'Candidate Model',
      notes: 'Randomized splits reduce variance but slightly underestimate peak rates.',
    },
    {
      name: 'Random Forest',
      champion: false,
      mae: '3.12 bbl/hr',
      rmse: '4.05 bbl/hr',
      r2: '0.941',
      latency: '4.2 ms',
      status: 'Baseline Ensemble',
      notes: 'Bagging ensemble provides decent baseline stability.',
    },
    {
      name: 'Linear Regression',
      champion: false,
      mae: '8.42 bbl/hr',
      rmse: '10.15 bbl/hr',
      r2: '0.782',
      latency: '<0.5 ms',
      status: 'Linear Baseline',
      notes: 'Fails to capture non-linear choke orifice pressure ratio physics.',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-petroleum-50 text-petroleum-800 rounded-lg border border-petroleum-100">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Model Benchmark & Selection Rationale</h3>
            <p className="text-xs text-slate-500">Previously reported training-phase evaluation metrics across 5 candidate regression algorithms (private training dataset excluded from public repo).</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5 bg-safety-50 text-safety-800 px-3 py-1 rounded-full border border-safety-200 text-xs font-bold shrink-0">
          <Award className="w-4 h-4 text-safety-600" />
          <span>Production Champion: XGBoost</span>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider bg-slate-50/60">
              <th className="py-3 px-4 rounded-l-xl">Model Algorithm</th>
              <th className="py-3 px-3">MAE</th>
              <th className="py-3 px-3">RMSE</th>
              <th className="py-3 px-3">R² Score</th>
              <th className="py-3 px-3">Inference Time</th>
              <th className="py-3 px-4 rounded-r-xl">Selection Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {models.map((m, idx) => (
              <tr
                key={idx}
                className={`transition-colors ${
                  m.champion
                    ? 'bg-gradient-to-r from-petroleum-900/5 via-safety-500/5 to-transparent font-semibold text-slate-900'
                    : 'hover:bg-slate-50 text-slate-700'
                }`}
              >
                <td className="py-3 px-4 flex items-center space-x-2">
                  {m.champion ? (
                    <Award className="w-4 h-4 text-safety-600 shrink-0" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 ml-1 mr-1"></span>
                  )}
                  <span className={m.champion ? 'font-bold text-petroleum-900' : ''}>{m.name}</span>
                </td>
                <td className="py-3 px-3 font-mono">{m.mae}</td>
                <td className="py-3 px-3 font-mono">{m.rmse}</td>
                <td className="py-3 px-3 font-mono">
                  <span className={m.champion ? 'text-emerald-600 font-bold' : ''}>{m.r2}</span>
                </td>
                <td className="py-3 px-3 font-mono">{m.latency}</td>
                <td className="py-3 px-4">
                  {m.champion ? (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-300 flex items-center w-fit space-x-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>SELECTED CHAMPION</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px] font-medium">{m.status}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Rationale Explanation Callout */}
      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-start space-x-3 text-xs">
        <Info className="w-4 h-4 text-safety-400 mt-0.5 shrink-0" />
        <div className="leading-relaxed">
          <strong className="text-safety-400 font-bold">Why XGBoost?</strong> XGBoost was selected for production deployment because it achieves the highest R² score (<span className="font-mono text-emerald-400">0.984</span>) and lowest error (<span className="font-mono text-emerald-400">MAE 1.42 bbl/hr</span>) while executing microsecond inference (<span className="font-mono text-emerald-400">2.1 ms</span>). Gradient boosting effectively handles complex non-linear hydraulic pressure drops without overfitting.
        </div>
      </div>
    </div>
  );
};
