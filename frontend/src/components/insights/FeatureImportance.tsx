import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { mockFeatureImportances } from '../../mock/mockModelInfo';
import { Cpu, Info } from 'lucide-react';

export const FeatureImportance: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-bold text-slate-900 text-base">XGBoost Feature Importances</h3>
        </div>
        <span className="text-xs font-semibold text-petroleum-800 bg-petroleum-50 px-2.5 py-1 rounded-md border border-petroleum-200">
          Model: xgboost_oilwell_model.pkl
        </span>
      </div>
      <p className="text-xs text-slate-500 mb-6">
        Feature gain importance calculated from the trained production XGBoost Regressor model.
      </p>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={mockFeatureImportances} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
            <XAxis type="number" domain={[0, 0.45]} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis type="category" dataKey="feature" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
              formatter={(val: any) => [`${(Number(val) * 100).toFixed(1)}%`, 'Gain Importance']}
            />
            <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
              {mockFeatureImportances.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.category === 'Flow Efficiency'
                      ? '#ea580c'
                      : entry.category === 'Pressure Drop'
                      ? '#1d4ed8'
                      : entry.category === 'Pressure Ratio'
                      ? '#0284c7'
                      : '#64748b'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Feature Definitions List */}
      <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockFeatureImportances.slice(0, 4).map((item) => (
          <div key={item.feature} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs text-slate-900">{item.feature}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-petroleum-800 border border-slate-200">
                {(item.importance * 100).toFixed(1)}% Importance
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
