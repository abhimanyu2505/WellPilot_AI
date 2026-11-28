import React, { useState, memo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart as RechartsLineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot
} from 'recharts';
import { mockTimeSeriesTelemetry } from '../../mock/mockTelemetry';
import { mockCandidateCurve } from '../../mock/mockPredictions';
import { LineChart, Sliders, Activity, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export const ProductionChart: React.FC = memo(() => {
  const [activeChartMode, setActiveChartMode] = useState<'choke_curve' | 'production' | 'pressures'>('choke_curve');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md hover:shadow-lg transition-all h-full flex flex-col justify-between"
    >
      {/* Header & Mode Selector (Replaces Top Banner) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2.5">
            <h3 className="font-extrabold text-slate-900 text-xl tracking-tight font-mono">
              WELL-ALPHA-01
            </h3>
            <span className="bg-emerald-500/10 text-emerald-700 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>LIVE</span>
            </span>
            <span className="bg-safety-50 text-safety-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-safety-200">
              Optimal Flow
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time choke aperture response curve & nodal fluid dynamic trends.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold shrink-0">
          <button
            onClick={() => setActiveChartMode('choke_curve')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 ${
              activeChartMode === 'choke_curve'
                ? 'bg-petroleum-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>AI Optimization Curve</span>
          </button>
          <button
            onClick={() => setActiveChartMode('production')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 ${
              activeChartMode === 'production'
                ? 'bg-petroleum-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Production Trend</span>
          </button>
          <button
            onClick={() => setActiveChartMode('pressures')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 ${
              activeChartMode === 'pressures'
                ? 'bg-petroleum-800 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" />
            <span>Pressure Dynamics</span>
          </button>
        </div>
      </div>

      {/* Hero Graph Canvas (~50% viewport height, h-[440px]) */}
      <div className="h-[440px] w-full relative">
        {activeChartMode === 'choke_curve' && (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={mockCandidateCurve} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
              <defs>
                <linearGradient id="colorCurveHero" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="choke" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit="%" label={{ value: 'Choke Opening Aperture (%)', position: 'insideBottom', offset: -5, fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={[140, 165]} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" bbl" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff', fontSize: '13px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}
              />
              <Line type="monotone" dataKey="predicted_rate" name="Predicted Rate (bbl/hr)" stroke="#059669" strokeWidth={4} dot={{ r: 6, fill: '#059669', strokeWidth: 2, stroke: '#ffffff' }} activeDot={{ r: 9 }} />
              {/* Target Point Marker */}
              <ReferenceDot x={55} y={158.28} r={9} fill="#ea580c" stroke="#ffffff" strokeWidth={3.5} isFront={true} />
            </RechartsLineChart>
          </ResponsiveContainer>
        )}

        {activeChartMode === 'production' && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={mockTimeSeriesTelemetry} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
              <defs>
                <linearGradient id="colorOilRateHero" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#ea580c" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="Time_hr" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" hr" />
              <YAxis yAxisId="left" orientation="left" domain={[60, 200]} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" bbl" />
              <YAxis yAxisId="right" orientation="right" domain={[150, 3200]} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" psi" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff', fontSize: '13px' }}
                itemStyle={{ color: '#cbd5e1' }}
              />
              <Area yAxisId="left" type="monotone" dataKey="OilRate_bbl_hr" name="Oil Rate (bbl/hr)" stroke="#ea580c" strokeWidth={4} fillOpacity={1} fill="url(#colorOilRateHero)" />
              <Line yAxisId="right" type="monotone" dataKey="WHP_psi" name="WHP (psi)" stroke="#1d4ed8" strokeWidth={3} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="BHP_psi" name="BHP (psi)" stroke="#059669" strokeWidth={3} dot={false} />
              <ReferenceDot yAxisId="left" x={120} y={156} r={8} fill="#ea580c" stroke="#ffffff" strokeWidth={3} isFront={true} />
            </ComposedChart>
          </ResponsiveContainer>
        )}

        {activeChartMode === 'pressures' && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={mockTimeSeriesTelemetry} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="Time_hr" tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" hr" />
              <YAxis domain={[100, 3200]} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} unit=" psi" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', color: '#fff', fontSize: '13px' }}
              />
              <Line type="monotone" dataKey="BHP_psi" name="BHP (Bottomhole)" stroke="#059669" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="WHP_psi" name="WHP (Wellhead)" stroke="#1d4ed8" strokeWidth={3} dot={false} />
              <Line type="monotone" dataKey="FLP_psi" name="FLP (Flowline)" stroke="#0284c7" strokeWidth={3} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend & Active Operating Point Callout */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-600">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-600 shadow-2xs"></span>
            <span>AI Projected Peak (158.28 bbl/hr)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-safety-500 shadow-2xs"></span>
            <span>Active Point (55% / 156 bbl/hr)</span>
          </div>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-800 px-3 py-1 rounded-lg border border-emerald-200">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Optimum Operating Zone: 52% – 58% Choke</span>
        </div>
      </div>
    </motion.div>
  );
});
