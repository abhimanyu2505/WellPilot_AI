import React, { useState } from 'react';
import { HistoricalRecommendation } from '../../types';
import { ActionBadge } from '../common/ActionBadge';
import { GitCommit, Download, Calendar, ArrowDown } from 'lucide-react';

interface DecisionTimelineProps {
  records: HistoricalRecommendation[];
}

export const DecisionTimeline: React.FC<DecisionTimelineProps> = ({ records }) => {
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filtered = records.filter((r) => filterAction === 'ALL' || r.result.action === filterAction);

  const exportTimelineCSV = () => {
    const headers = ['Time', 'Choke (%)', 'Recommended (%)', 'Action', 'Oil Rate (bbl/hr)', 'Reason'];
    const rows = filtered.map(r => [
      r.timestamp,
      r.reading.Choke_pct,
      r.result.recommended_choke,
      r.result.action,
      r.result.predicted_oil_rate,
      `"${r.result.recommendation_reason.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `decision_timeline_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
            <GitCommit className="w-5 h-5 text-petroleum-800" />
            <span>AI Decision Timeline</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Chronological audit log of autonomous choke optimization recommendations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Action Filter */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs">
            {['ALL', 'MAINTAIN', 'OPEN_CHOKE', 'CLOSE_CHOKE'].map((act) => (
              <button
                key={act}
                onClick={() => setFilterAction(act)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  filterAction === act ? 'bg-white text-petroleum-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {act === 'ALL' ? 'All' : act.replace('_', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={exportTimelineCSV}
            className="flex items-center space-x-1 bg-slate-900 text-white text-xs font-semibold px-3 py-2 rounded-xl hover:bg-slate-800 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Timeline Steps */}
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
        {filtered.map((item, index) => (
          <div key={item.id} className="relative group">
            {/* Dot Node */}
            <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white border-2 border-petroleum-800 flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
              <span className="w-1.5 h-1.5 rounded-full bg-safety-500"></span>
            </div>

            <div className="bg-slate-50 hover:bg-slate-100/80 p-4 rounded-xl border border-slate-200 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center space-x-3">
                  <span className="text-xs font-mono text-slate-400 flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>{item.timestamp}</span>
                  </span>
                  <ActionBadge action={item.result.action} size="sm" />
                </div>
                <div className="text-xs font-bold text-slate-900">
                  Choke: <span className="text-slate-500">{item.reading.Choke_pct}%</span> → <span className="text-petroleum-800 bg-petroleum-50 px-2 py-0.5 rounded border border-petroleum-200">{item.result.recommended_choke}%</span>
                </div>
              </div>

              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                {item.result.recommendation_reason}
              </p>

              <div className="mt-2 text-[11px] text-slate-500 font-mono flex items-center space-x-4">
                <span>Predicted Rate: <strong>{item.result.predicted_oil_rate} bbl/hr</strong></span>
                <span>Expected Gain: <strong className="text-emerald-600">+{item.result.expected_gain} bbl/hr</strong></span>
              </div>
            </div>

            {index < filtered.length - 1 && (
              <div className="flex justify-center my-1 text-slate-300">
                <ArrowDown className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
