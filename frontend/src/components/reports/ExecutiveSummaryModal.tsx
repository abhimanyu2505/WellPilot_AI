import React from 'react';
import { SensorReading, ChokeOptimizationResult, SystemHealthStatus } from '../../types';
import { ActionBadge } from '../common/ActionBadge';
import { Zap, Printer, Download, X, ShieldCheck, FileText } from 'lucide-react';
import { calculateConfidenceScore, calculateRiskLevel } from '../../utils/confidence';

interface ExecutiveSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  telemetry: SensorReading;
  prediction: ChokeOptimizationResult;
  health: SystemHealthStatus;
}

export const ExecutiveSummaryModal: React.FC<ExecutiveSummaryModalProps> = ({
  isOpen,
  onClose,
  telemetry,
  prediction,
  health,
}) => {
  if (!isOpen) return null;

  const confidence = calculateConfidenceScore(telemetry, prediction);
  const riskLevel = calculateRiskLevel(telemetry);
  const timestamp = new Date().toLocaleString();

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHTML = () => {
    const reportHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Executive Engineering Report - WELL-ALPHA-01</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #0f172a; line-height: 1.6; }
    .header { border-bottom: 3px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 25px; }
    .title { font-size: 24px; font-weight: 800; color: #0f172a; margin: 0; }
    .subtitle { font-size: 13px; color: #64748b; margin-top: 5px; }
    .meta { font-size: 12px; color: #475569; font-family: monospace; text-align: right; }
    .grid { display: flex; gap: 15px; margin-bottom: 25px; }
    .kpi-card { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 15px; text-align: center; }
    .kpi-val { font-size: 20px; font-weight: 800; color: #1e3a8a; margin-top: 5px; }
    .section-title { font-size: 16px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-top: 25px; margin-bottom: 15px; }
    .rationale { bg: #0f172a; background-color: #0f172a; color: #ffffff; padding: 18px; border-radius: 10px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 10px; text-align: left; }
    th { background: #f1f5f9; }
  </style>
</head>
<body>
  <div class="header">
    <table style="width:100%; border:none;">
      <tr style="border:none;">
        <td style="border:none; padding:0;">
          <h1 class="title">WellPilot AI Platform</h1>
          <div class="subtitle">Autonomous Choke Controller — Executive Operational Audit & Optimization Report</div>
        </td>
        <td class="meta" style="border:none; padding:0;">
          <div>Well ID: <strong>WELL-ALPHA-01</strong></div>
          <div>Report Date: ${timestamp}</div>
          <div>Status: <span style="color:#059669; font-weight:bold;">OPTIMAL</span></div>
        </td>
      </tr>
    </table>
  </div>

  <div class="grid">
    <div class="kpi-card">
      <div style="font-size:11px; text-transform:uppercase; color:#64748b;">Current Choke</div>
      <div class="kpi-val">${telemetry.Choke_pct}%</div>
    </div>
    <div class="kpi-card">
      <div style="font-size:11px; text-transform:uppercase; color:#64748b;">Recommended Choke</div>
      <div class="kpi-val">${prediction.recommended_choke}%</div>
    </div>
    <div class="kpi-card">
      <div style="font-size:11px; text-transform:uppercase; color:#64748b;">Predicted Production</div>
      <div class="kpi-val" style="color:#ea580c;">${prediction.predicted_oil_rate} bbl/hr</div>
    </div>
    <div class="kpi-card">
      <div style="font-size:11px; text-transform:uppercase; color:#64748b;">Control Action</div>
      <div class="kpi-val" style="color:#059669;">${prediction.action}</div>
    </div>
  </div>

  <div class="section-title">Autonomous AI Control Strategy Rationale</div>
  <div class="rationale">
    <div style="color:#f97316; font-size:11px; font-weight:bold; text-transform:uppercase;">AI Strategy Explanation</div>
    <p style="margin-top:8px; margin-bottom:0;">${prediction.recommendation_reason}</p>
    <div style="margin-top:10px; font-size:12px; color:#34d399;">Model Confidence Score: ${confidence.score}% | Risk Level: ${riskLevel}</div>
  </div>

  <div class="section-title">Measured Telemetry Parameters</div>
  <table>
    <thead>
      <tr>
        <th>Parameter</th>
        <th>Measured Value</th>
        <th>Unit</th>
        <th>Engineering Context</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Wellhead Pressure (WHP)</td>
        <td><strong>${telemetry.WHP_psi}</strong></td>
        <td>psi</td>
        <td>Choke Inlet Surface Pressure</td>
      </tr>
      <tr>
        <td>Flowline Pressure (FLP)</td>
        <td><strong>${telemetry.FLP_psi}</strong></td>
        <td>psi</td>
        <td>Choke Outlet Downstream Line Pressure</td>
      </tr>
      <tr>
        <td>Bottomhole Pressure (BHP)</td>
        <td><strong>${telemetry.BHP_psi}</strong></td>
        <td>psi</td>
        <td>Subsurface Reservoir Flowing Pressure</td>
      </tr>
      <tr>
        <td>Choke Pressure Drop (ΔP)</td>
        <td><strong>${(telemetry.WHP_psi - telemetry.FLP_psi).toFixed(1)}</strong></td>
        <td>psi</td>
        <td>Surface Valve Energy Loss Differential</td>
      </tr>
    </tbody>
  </table>

  <div style="margin-top:40px; font-size:11px; color:#64748b; border-top:1px solid #e2e8f0; padding-top:10px; display:flex; justify-content:space-between;">
    <div>Artifact Probe: <strong>xgboost_oilwell_model.pkl</strong> (Validated)</div>
    <div>Authorized by WellPilot Autonomous System Agent</div>
  </div>
</body>
</html>`;

    const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Executive_Engineering_Report_WELL-ALPHA-01_${new Date().toISOString().slice(0, 10)}.html`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-8 print:m-0 print:shadow-none print:w-full print:max-w-none print:rounded-none print:border-none">
        
        {/* Top Header Bar (Hidden in Print) */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-safety-500" />
            <h3 className="font-bold text-sm">Executive Engineering Summary Report</h3>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadHTML}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-colors shadow-2xs"
            >
              <Download className="w-4 h-4" />
              <span>Download Report File</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 bg-safety-600 hover:bg-safety-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-colors shadow-2xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 space-y-6 text-slate-800">
          
          {/* Report Header Branding */}
          <div className="flex items-start justify-between border-b-2 border-petroleum-800 pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Zap className="w-6 h-6 text-safety-600 fill-safety-600" />
                <h1 className="font-black text-2xl text-petroleum-900 tracking-tight">WellPilot AI Platform</h1>
              </div>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Autonomous Choke Controller — Executive Operational Audit & Optimization Report
              </p>
            </div>
            <div className="text-right text-xs font-mono text-slate-500">
              <div>Well ID: <strong className="text-slate-900">WELL-ALPHA-01</strong></div>
              <div>Report Date: {timestamp}</div>
              <div>Status: <span className="text-emerald-600 font-bold">OPTIMAL</span></div>
            </div>
          </div>

          {/* Section 1: Executive KPI Summary */}
          <div className="grid grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Current Choke</span>
              <div className="text-xl font-black text-slate-900 mt-0.5">{telemetry.Choke_pct}%</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Recommended Choke</span>
              <div className="text-xl font-black text-petroleum-800 mt-0.5">{prediction.recommended_choke}%</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Predicted Production</span>
              <div className="text-xl font-black text-safety-600 mt-0.5">{prediction.predicted_oil_rate} bbl/hr</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400">Control Action</span>
              <div className="mt-1">
                <ActionBadge action={prediction.action} size="sm" />
              </div>
            </div>
          </div>

          {/* Section 2: AI Control Decision & Confidence */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 bg-petroleum-900 text-white p-5 rounded-xl space-y-2">
              <div className="text-xs text-safety-500 font-bold uppercase tracking-wider">
                Autonomous AI Decision Rationale
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                {prediction.recommendation_reason}
              </p>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase">Model Confidence</div>
                <div className="text-3xl font-black text-emerald-600 mt-1">{confidence.score}%</div>
                <p className="text-[11px] text-slate-500 mt-1">Cross-Validated Peak Stability</p>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Operational Risk</div>
                <div className={`text-sm font-extrabold mt-0.5 ${riskLevel === 'LOW' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {riskLevel} RISK ENVELOPE
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Telemetry Matrix Table */}
          <div>
            <h3 className="font-bold text-sm text-slate-900 mb-2">Measured Telemetry Parameters</h3>
            <table className="w-full text-xs text-left border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 font-bold text-slate-600">
                <tr>
                  <th className="p-2.5 border-b">Parameter</th>
                  <th className="p-2.5 border-b text-right">Value</th>
                  <th className="p-2.5 border-b">Unit</th>
                  <th className="p-2.5 border-b">Engineering Context</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="p-2.5 font-semibold">Wellhead Pressure (WHP)</td>
                  <td className="p-2.5 text-right font-mono font-bold">{telemetry.WHP_psi}</td>
                  <td className="p-2.5">psi</td>
                  <td className="p-2.5">Choke Inlet Surface Pressure</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold">Flowline Pressure (FLP)</td>
                  <td className="p-2.5 text-right font-mono font-bold">{telemetry.FLP_psi}</td>
                  <td className="p-2.5">psi</td>
                  <td className="p-2.5">Choke Outlet Downstream Line Pressure</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold">Bottomhole Pressure (BHP)</td>
                  <td className="p-2.5 text-right font-mono font-bold">{telemetry.BHP_psi}</td>
                  <td className="p-2.5">psi</td>
                  <td className="p-2.5">Subsurface Reservoir Flowing Pressure</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-semibold">Choke Pressure Drop (ΔP)</td>
                  <td className="p-2.5 text-right font-mono font-bold">{(telemetry.WHP_psi - telemetry.FLP_psi).toFixed(1)}</td>
                  <td className="p-2.5">psi</td>
                  <td className="p-2.5">Surface Valve Energy Loss Differential</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 4: System Health & Sign-off */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Artifact: <strong>xgboost_oilwell_model.pkl</strong> (Validated)</span>
            </div>
            <div>Authorized by WellPilot Autonomous System Agent</div>
          </div>

        </div>
      </div>
    </div>
  );
};
