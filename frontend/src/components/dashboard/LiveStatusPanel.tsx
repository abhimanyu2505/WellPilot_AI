import React from 'react';
import { SystemHealthResponseData } from '../../types';
import { Server, ShieldCheck, Zap, Activity, Clock, Cpu } from 'lucide-react';

interface LiveStatusPanelProps {
  apiHealth: SystemHealthResponseData | null;
  isOnline: boolean;
  latencyMs: number;
  lastPredictionTime: string;
}

export const LiveStatusPanel: React.FC<LiveStatusPanelProps> = ({
  apiHealth,
  isOnline,
  latencyMs,
  lastPredictionTime,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
          <Activity className="w-4 h-4 text-petroleum-800" />
          <span>Industrial Telemetry & System Status</span>
        </h3>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
          POLLING 10s
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
        {/* Item 1 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">Backend Connection</div>
          <div className="font-bold text-slate-900 mt-1 flex items-center space-x-1.5">
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
            <span>{isOnline ? 'Connected' : 'Offline'}</span>
          </div>
        </div>

        {/* Item 2 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">AI Engine Status</div>
          <div className="font-bold text-emerald-700 mt-1 flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>AI Ready</span>
          </div>
        </div>

        {/* Item 3 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">Trained Model</div>
          <div className="font-bold text-slate-900 mt-1 flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-petroleum-800" />
            <span className="truncate">{apiHealth?.model_loaded ? 'xgboost.pkl' : 'Pending'}</span>
          </div>
        </div>

        {/* Item 4 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">Telemetry Pipeline</div>
          <div className="font-bold text-slate-900 mt-1 flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Telemetry Active</span>
          </div>
        </div>

        {/* Item 5 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">API Latency</div>
          <div className="font-bold text-slate-900 mt-1 flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-safety-500" />
            <span>{latencyMs} ms</span>
          </div>
        </div>

        {/* Item 6 */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
          <div className="text-[10px] text-slate-400 font-semibold uppercase">Last Inference</div>
          <div className="font-mono text-slate-700 mt-1 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{lastPredictionTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
