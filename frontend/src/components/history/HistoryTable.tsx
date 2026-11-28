import React, { useState } from 'react';
import { HistoricalRecommendation, ActionType } from '../../types';
import { ActionBadge } from '../common/ActionBadge';
import { Search, Download, Filter, Calendar } from 'lucide-react';

interface HistoryTableProps {
  records: HistoricalRecommendation[];
}

export const HistoryTable: React.FC<HistoryTableProps> = ({ records }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const filteredRecords = records.filter((rec) => {
    const matchesSearch = rec.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.timestamp.includes(searchTerm) ||
      rec.result.recommendation_reason.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = actionFilter === 'ALL' || rec.result.action === actionFilter;

    return matchesSearch && matchesAction;
  });

  const exportCSV = () => {
    const headers = ['ID', 'Timestamp', 'Current Choke (%)', 'Recommended Choke (%)', 'Action', 'Measured Oil Rate', 'Predicted Oil Rate', 'Reason'];
    const rows = filteredRecords.map(r => [
      r.id,
      r.timestamp,
      r.reading.Choke_pct,
      r.result.recommended_choke,
      r.result.action,
      r.reading.OilRate_bbl_hr,
      r.result.predicted_oil_rate,
      `"${r.result.recommendation_reason.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `choke_recommendation_history_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header & Controls */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-lg">Choke Control Audit Log</h3>
          <p className="text-xs text-slate-500 mt-1">
            Historical log of autonomous choke optimization recommendations and operating pressures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search ID, timestamp, reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-petroleum-500 bg-slate-50 w-56 font-medium"
            />
          </div>

          {/* Action Filter */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
            {['ALL', 'MAINTAIN', 'OPEN_CHOKE', 'CLOSE_CHOKE'].map((action) => (
              <button
                key={action}
                onClick={() => setActionFilter(action)}
                className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  actionFilter === action
                    ? 'bg-white text-petroleum-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {action === 'ALL' ? 'All' : action.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* CSV Export */}
          <button
            onClick={exportCSV}
            className="flex items-center space-x-1.5 bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold px-3 py-2 rounded-xl transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <th className="py-3.5 px-6">ID & Timestamp</th>
              <th className="py-3.5 px-4">Action</th>
              <th className="py-3.5 px-4 text-center">Choke (Current → Recommended)</th>
              <th className="py-3.5 px-4 text-right">Predicted Rate</th>
              <th className="py-3.5 px-4 text-right">WHP / FLP / BHP (psi)</th>
              <th className="py-3.5 px-6">AI Control Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
            {filteredRecords.length > 0 ? (
              filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900">{rec.id}</div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5 flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{rec.timestamp}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <ActionBadge action={rec.result.action} size="sm" />
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-semibold text-slate-600">{rec.reading.Choke_pct}%</span>
                    <span className="mx-1.5 text-slate-400">→</span>
                    <span className="font-bold text-petroleum-800 bg-petroleum-50 px-2 py-0.5 rounded-md border border-petroleum-200">
                      {rec.result.recommended_choke}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-bold text-slate-900">
                    {rec.result.predicted_oil_rate} <span className="text-[10px] text-slate-400 font-normal">bbl/hr</span>
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-[11px] text-slate-600">
                    <div>{rec.reading.WHP_psi} / {rec.reading.FLP_psi}</div>
                    <div className="text-slate-400 font-medium">BHP: {rec.reading.BHP_psi}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-600 leading-normal max-w-xs">
                    {rec.result.recommendation_reason}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                  No historical records matching the filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
