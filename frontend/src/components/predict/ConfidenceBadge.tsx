import React from 'react';
import { ConfidenceDetails } from '../../types';
import { ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence: ConfidenceDetails;
  showDetails?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence, showDetails = false }) => {
  const Icon = confidence.level === 'GREEN' ? ShieldCheck : confidence.level === 'YELLOW' ? AlertTriangle : ShieldAlert;

  return (
    <div className="inline-flex flex-col">
      <div className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-xs font-bold ${confidence.colorClass} shadow-2xs`}>
        <span className={`w-2 h-2 rounded-full ${confidence.badgeBg} animate-pulse`}></span>
        <Icon className="w-3.5 h-3.5" />
        <span>AI Confidence: {confidence.score}%</span>
      </div>

      {showDetails && confidence.reasons && confidence.reasons.length > 0 && (
        <div className="mt-1.5 text-[11px] text-slate-500 font-medium space-y-0.5">
          {confidence.reasons.map((r, idx) => (
            <div key={idx} className="flex items-center space-x-1">
              <span className="text-slate-400">•</span>
              <span>{r}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
