import React, { memo } from 'react';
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
import { CandidateCurvePoint } from '../../types';
import { BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChokeCurveChartProps {
  curveData: CandidateCurvePoint[];
}

export const ChokeCurveChart: React.FC<ChokeCurveChartProps> = memo(({ curveData }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-petroleum-50 rounded-lg border border-petroleum-100 text-petroleum-800">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base tracking-tight">Candidate Choke Optimization Curve</h3>
        </div>
        <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
          Candidate Range: 30% - 65%
        </span>
      </div>
      <p className="text-xs text-slate-500 mb-6">
        XGBoost model inference results predicting resulting oil production rate (bbl/hr) across all candidate choke opening percentages.
      </p>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={curveData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis dataKey="choke" unit="%" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis domain={['auto', 'auto']} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" bbl" />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff', fontSize: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)' }}
              formatter={(val: any) => [`${val} bbl/hr`, 'Predicted Production']}
              labelFormatter={(label) => `Candidate Choke: ${label}%`}
            />
            <Bar dataKey="predicted_rate" radius={[8, 8, 0, 0]}>
              {curveData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isRecommended ? '#ea580c' : entry.isCurrent ? '#1d4ed8' : '#cbd5e1'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-center space-x-6 mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-slate-600">
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-safety-600 shadow-2xs"></span>
          <span>Optimal Recommended Choke</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-petroleum-700 shadow-2xs"></span>
          <span>Current Active Choke</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-3 h-3 rounded-full bg-slate-300"></span>
          <span>Candidate Setting</span>
        </div>
      </div>
    </motion.div>
  );
});
