import React from 'react';
import { BookOpen, Gauge, Layers, ShieldCheck } from 'lucide-react';

export const PhysicsPrimer: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center space-x-2 mb-4">
        <BookOpen className="w-5 h-5 text-petroleum-800" />
        <h3 className="font-bold text-slate-900 text-base">Petroleum Engineering Physics Primer</h3>
      </div>
      <p className="text-xs text-slate-500 mb-6">
        Underlying Nodal Analysis fluid dynamics equations and engineered features used by the ML Autonomous Controller.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Pressure Drops */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center space-x-2 text-petroleum-800 font-bold text-xs mb-2">
            <Gauge className="w-4 h-4 text-petroleum-600" />
            <span>Tubing & Choke Pressure Drops</span>
          </div>
          <div className="font-mono text-xs bg-white p-2 rounded border border-slate-200 text-slate-800 font-semibold mb-2">
            ΔP_tubing = BHP - WHP<br/>
            ΔP_choke = WHP - FLP
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Measures energy loss in the wellbore. Maintaining WHP &gt; FLP prevents flow reversal and sonic critical flow transition.
          </p>
        </div>

        {/* Card 2: Pressure Ratios */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center space-x-2 text-petroleum-800 font-bold text-xs mb-2">
            <Layers className="w-4 h-4 text-petroleum-600" />
            <span>Pressure Expansion Ratios</span>
          </div>
          <div className="font-mono text-xs bg-white p-2 rounded border border-slate-200 text-slate-800 font-semibold mb-2">
            Ratio_BHP_WHP = BHP / WHP<br/>
            Ratio_WHP_FLP = WHP / FLP
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Quantifies fluid expansion ratio. Ratios above 0.55 indicate sub-critical choke regime where production rate is choke sensitive.
          </p>
        </div>

        {/* Card 3: Flow Efficiency */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center space-x-2 text-safety-600 font-bold text-xs mb-2">
            <ShieldCheck className="w-4 h-4 text-safety-500" />
            <span>Flow Efficiency Indicator</span>
          </div>
          <div className="font-mono text-xs bg-white p-2 rounded border border-slate-200 text-slate-800 font-semibold mb-2">
            FlowEfficiency = OilRate / Choke_pct
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Top feature in XGBoost. Normalizes oil output per percentage point of choke opening to evaluate drawdown efficiency.
          </p>
        </div>
      </div>
    </div>
  );
};
