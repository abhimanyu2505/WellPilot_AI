import React, { useState } from 'react';
import { HistoricalRecommendation } from '../types';
import { mockHistoricalRecommendations } from '../mock/mockPredictions';
import { History, CheckCircle2, Clock, ChevronDown, ChevronUp, Sparkles, TrendingUp, Sliders } from 'lucide-react';
import { ActionBadge } from '../components/common/ActionBadge';

interface RecommendationHistoryPageProps {
  sessionHistory?: HistoricalRecommendation[];
}

export const RecommendationHistoryPage: React.FC<RecommendationHistoryPageProps> = ({ sessionHistory = [] }) => {
  const combinedHistory = [...sessionHistory, ...mockHistoricalRecommendations];
  const [expandedId, setExpandedId] = useState<string | null>(combinedHistory[0]?.id || null);

  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Control Action Log & History</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            This page tracks every optimization decision made by the AI.
          </p>
        </div>

        <span className="bg-petroleum-50 text-petroleum-800 text-xs font-mono font-bold px-3 py-1 rounded-full border border-petroleum-200">
          {combinedHistory.length} Total Records
        </span>
      </div>

      {/* Industrial Timeline Section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
          <Clock className="w-5 h-5 text-petroleum-800" />
          <h3 className="font-bold text-slate-900 text-base">Chronological Decision Timeline</h3>
        </div>

        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {combinedHistory.map((item) => {
            const isExpanded = expandedId === item.id;
            const confidencePct = Math.round((item.result.confidence?.score || 96));

            return (
              <div key={item.id} className="relative group">
                {/* Timeline Dot Indicator */}
                <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-petroleum-800 border-2 border-white shadow-sm ring-2 ring-petroleum-100 group-hover:scale-125 transition-transform" />

                {/* Timeline Card */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-all shadow-2xs">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="w-full p-4 bg-slate-50/70 hover:bg-slate-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div className="flex items-center space-x-4 min-w-0">
                      <div className="font-mono text-xs font-bold text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shrink-0">
                        {item.timestamp.slice(11, 16)}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center space-x-2.5">
                          <span className="font-extrabold text-slate-900 text-sm font-mono">
                            Target Choke: {item.result.recommended_choke}%
                          </span>
                          <ActionBadge action={item.result.action} size="sm" />
                          {sessionHistory.some((s) => s.id === item.id) ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-300 flex items-center space-x-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Live Session</span>
                            </span>
                          ) : (
                            <span className="bg-amber-50 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-200 flex items-center space-x-1">
                              <Sparkles className="w-3 h-3 text-amber-600" />
                              <span>Demo Sample</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{item.result.recommendation_reason}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-mono font-extrabold text-emerald-600 flex items-center space-x-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>+{item.result.expected_gain} bbl/hr</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">Confidence: {confidencePct}%</div>
                      </div>

                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {/* Expandable Parameter Details */}
                  {isExpanded && (
                    <div className="p-4 bg-white border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-sans block">Base Choke</span>
                        <strong className="text-slate-900">{item.reading.Choke_pct}%</strong>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-sans block">Measured Oil Rate</span>
                        <strong className="text-slate-900">{item.reading.OilRate_bbl_hr} bbl/hr</strong>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-sans block">Wellhead WHP</span>
                        <strong className="text-slate-900">{item.reading.WHP_psi} psi</strong>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-sans block">Bottomhole BHP</span>
                        <strong className="text-slate-900">{item.reading.BHP_psi} psi</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
