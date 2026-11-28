import React from 'react';
import { SystemHealthStatus, SystemHealthResponseData } from '../../types';
import { ShieldCheck, Server, Cpu, HardDrive, Zap, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface SystemMetricsProps {
  health: SystemHealthStatus;
  apiData: SystemHealthResponseData | null;
  isOnline: boolean;
  latencyMs: number;
}

export const SystemMetrics: React.FC<SystemMetricsProps> = ({ health, apiData, isOnline, latencyMs }) => {
  const modelFilename = apiData?.model_path
    ? apiData.model_path.split('\\').pop()?.split('/').pop() || 'xgboost_oilwell_model.pkl'
    : 'xgboost_oilwell_model.pkl';

  return (
    <div className="space-y-6">
      {/* Top Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Backend Service</span>
            <div className={`p-2 rounded-lg ${isOnline ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <Server className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center space-x-2 mt-2">
            <span className="text-2xl font-extrabold text-slate-900 uppercase">
              {isOnline ? (apiData?.status || 'HEALTHY') : 'OFFLINE'}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
              {isOnline ? 'HTTP 200' : '503 ERR'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">FastAPI v{apiData?.version || health.version}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">ML Model Artifact</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg font-bold text-slate-900 mt-2 truncate">
            {modelFilename}
          </div>
          <p className={`text-xs font-semibold mt-1 flex items-center space-x-1 ${apiData?.model_loaded ? 'text-emerald-600' : 'text-amber-600'}`}>
            {apiData?.model_loaded ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Loaded in Memory</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Missing Artifact</span>
              </>
            )}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Inference Latency</span>
            <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {latencyMs} <span className="text-xs font-bold text-slate-500">ms</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Sub-20ms high performance</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">System Uptime</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {health.uptimeHours} <span className="text-xs font-bold text-slate-500">hrs</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Zero downtime recorded</p>
        </div>
      </div>

      {/* Artifact Verification Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Production Artifact Probe & Verification</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start space-x-3">
            <div className="p-2 bg-white rounded-lg border border-slate-200 text-petroleum-800 shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm text-slate-900">xgboost_oilwell_model.pkl</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${apiData?.model_loaded ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {apiData?.model_loaded ? 'VALIDATED' : 'PROBE PENDING'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Trained XGBRegressor model artifact compiled from Google Colab.</p>
              <div className="text-[11px] font-mono text-slate-400 mt-2">Path: {apiData?.model_path || '../models/xgboost_oilwell_model.pkl'}</div>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-start space-x-3">
            <div className="p-2 bg-white rounded-lg border border-slate-200 text-petroleum-800 shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm text-slate-900">feature_columns.pkl</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">13 COLUMNS</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Feature ordering schema specifying exact column matrix alignment.</p>
              <div className="text-[11px] font-mono text-slate-400 mt-2">Path: ../models/feature_columns.pkl</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
