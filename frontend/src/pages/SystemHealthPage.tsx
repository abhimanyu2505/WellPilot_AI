import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { SystemHealthResponseData } from '../types';
import {
  HeartPulse,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Server,
  PackageCheck,
  Zap,
  Layers,
  ShieldCheck
} from 'lucide-react';

export const SystemHealthPage: React.FC = () => {
  const [apiHealth, setApiHealth] = useState<SystemHealthResponseData | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const fetchHealth = async () => {
    setIsRefreshing(true);
    const start = performance.now();
    try {
      const data = await apiService.getHealth();
      const duration = Math.max(1, Math.round(performance.now() - start));
      setApiHealth(data);
      setIsOnline(true);
      setLatencyMs(duration);
      setErrorDetail(null);
    } catch (err: any) {
      console.warn('System health fetch error:', err);
      setIsOnline(false);
      setApiHealth(null);
      setLatencyMs(null);
      setErrorDetail(err?.message || 'Unable to reach FastAPI backend at VITE_API_BASE_URL.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const modelLoaded = Boolean(isOnline && apiHealth?.model_loaded);

  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">System & Backend Diagnostic</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Live probe of FastAPI service connectivity (`GET /api/v1/health`), ML model artifact status, and HTTP round-trip latency.
          </p>
        </div>

        <button
          onClick={fetchHealth}
          disabled={isRefreshing}
          className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs px-3.5 py-2 rounded-xl transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Check Status</span>
        </button>
      </div>

      {/* Offline / Missing Model Notice */}
      {!isOnline && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start space-x-3 text-rose-900 text-xs">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-sm">Backend Service Offline</div>
            <p className="mt-0.5 text-rose-700">
              {errorDetail} Start the FastAPI server (`uvicorn app.main:app --port 8000`) to enable live API diagnostics and inference.
            </p>
          </div>
        </div>
      )}

      {isOnline && !modelLoaded && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-sm">ML Model Artifacts Not Loaded</div>
            <p className="mt-0.5 text-amber-800">
              The FastAPI backend is reachable, but compatible `models/xgboost_oilwell_model.pkl` and `models/feature_columns.pkl` artifacts are not loaded. Model artifacts are excluded from the public repository; place an authorized compatible model in `models/` to enable `/api/v1/predict`.
            </p>
          </div>
        </div>
      )}

      {/* Status Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Backend Service</span>
            <Server className={`w-4 h-4 ${isOnline ? 'text-emerald-600' : 'text-rose-600'}`} />
          </div>
          <div className="flex items-center space-x-2 mt-2">
            <span
              className={`w-3 h-3 rounded-full ${
                !isOnline
                  ? 'bg-rose-500'
                  : modelLoaded
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-amber-500 animate-pulse'
              }`}
            ></span>
            <div className="text-xl font-extrabold text-slate-900 uppercase">
              {!isOnline ? 'OFFLINE' : apiHealth?.status || 'ONLINE'}
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {isOnline ? `FastAPI v${apiHealth?.version || '1.0.0'}` : 'Connection refused / timeout'}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>ML Model Artifact</span>
            <PackageCheck className="w-4 h-4 text-petroleum-800" />
          </div>
          <div className="text-lg font-extrabold text-petroleum-900 mt-2 font-mono truncate">
            {apiHealth?.model_path || 'models/xgboost_oilwell_model.pkl'}
          </div>
          {modelLoaded ? (
            <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center space-x-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Loaded & Ready</span>
            </p>
          ) : (
            <p className="text-xs text-amber-600 font-semibold mt-1 flex items-center space-x-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isOnline ? 'Artifact Missing / Unloaded' : 'Probe Unavailable'}</span>
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Health Probe Latency</span>
            <Zap className="w-4 h-4 text-safety-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-2 font-mono">
            {latencyMs !== null ? `${latencyMs} ms` : 'N/A'}
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">Measured client HTTP round-trip</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase">
            <span>Optimization Grid</span>
            <Layers className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 mt-2 font-mono">8 Chokes</div>
          <p className="text-xs text-slate-400 mt-1 font-mono">30%–65% | 13 Engineered Features</p>
        </div>
      </div>

      {/* Microservice Verification Card */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-md space-y-3">
        <div className="flex items-center space-x-2 text-safety-400 font-bold text-sm">
          <ShieldCheck className="w-5 h-5" />
          <span>Backend Health Endpoint (`GET /api/v1/health`)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono pt-2 border-t border-slate-800">
          <div>
            Backend Reachable:{' '}
            <strong className={isOnline ? 'text-emerald-400' : 'text-rose-400'}>
              {isOnline ? 'YES (HTTP 200)' : 'NO'}
            </strong>
          </div>
          <div>
            API Version: <strong className="text-white">v{apiHealth?.version || '1.0.0'}</strong>
          </div>
          <div>
            Inference Engine:{' '}
            <strong className={modelLoaded ? 'text-emerald-400' : 'text-amber-400'}>
              {modelLoaded ? 'READY' : 'REQUIRES MODEL ARTIFACTS'}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
