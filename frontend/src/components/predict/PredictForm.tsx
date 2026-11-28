import React from 'react';
import { SensorReading } from '../../types';
import { Sliders, Zap, Loader2 } from 'lucide-react';

interface PredictFormProps {
  formData: SensorReading;
  isLoading?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onPresetLoad: (preset: 'nominal' | 'high_pressure' | 'drawdown') => void;
}

export const PredictForm: React.FC<PredictFormProps> = ({
  formData,
  isLoading = false,
  onChange,
  onSubmit,
  onPresetLoad,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-bold text-slate-900 text-base">Well Telemetry Parameters</h3>
        </div>
        
        {/* Quick Presets */}
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-400">Presets:</span>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onPresetLoad('nominal')}
            className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium transition-colors disabled:opacity-50"
          >
            Nominal (55%)
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onPresetLoad('high_pressure')}
            className="text-xs px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors disabled:opacity-50"
          >
            High Pressure
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onPresetLoad('drawdown')}
            className="text-xs px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 hover:bg-orange-100 font-medium transition-colors disabled:opacity-50"
          >
            Drawdown Risk
          </button>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Time (Hours)</label>
            <input
              type="number"
              name="Time_hr"
              value={formData.Time_hr}
              onChange={onChange}
              step="1"
              min="0"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Current Choke (%)</label>
            <input
              type="number"
              name="Choke_pct"
              value={formData.Choke_pct}
              onChange={onChange}
              step="0.5"
              min="0"
              max="100"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Oil Rate (bbl/hr)</label>
            <input
              type="number"
              name="OilRate_bbl_hr"
              value={formData.OilRate_bbl_hr}
              onChange={onChange}
              step="0.1"
              min="0"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Wellhead Pressure - WHP (psi)</label>
            <input
              type="number"
              name="WHP_psi"
              value={formData.WHP_psi}
              onChange={onChange}
              step="0.1"
              min="0"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Flowline Pressure - FLP (psi)</label>
            <input
              type="number"
              name="FLP_psi"
              value={formData.FLP_psi}
              onChange={onChange}
              step="0.1"
              min="0"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Bottomhole Pressure - BHP (psi)</label>
            <input
              type="number"
              name="BHP_psi"
              value={formData.BHP_psi}
              onChange={onChange}
              step="0.1"
              min="0"
              disabled={isLoading}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 focus:border-transparent text-sm font-semibold text-slate-900 bg-slate-50/50 disabled:opacity-60"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 pt-3">
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center space-x-2 bg-gradient-to-r from-petroleum-800 to-petroleum-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-md hover:from-petroleum-900 hover:to-petroleum-800 transition-all duration-200 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 text-safety-500 animate-spin" />
                <span>Running XGBoost Optimization...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-safety-500 fill-safety-500" />
                <span>Simulate & Optimize Choke</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
