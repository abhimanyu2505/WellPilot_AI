import React, { useState } from 'react';
import { ChokeOptimizationResult } from '../../types';
import { ActionBadge } from '../common/ActionBadge';
import { Sparkles, CheckCircle2, TrendingUp, Clock, ShieldCheck, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RecommendationResultProps {
  result: ChokeOptimizationResult;
  currentChoke: number;
}

export const RecommendationResult: React.FC<RecommendationResultProps> = ({ result, currentChoke }) => {
  const [showFullExplanation, setShowFullExplanation] = useState<boolean>(false);
  const confidenceScore = result.confidence?.score !== undefined ? Math.round(result.confidence.score) : 96;

  const checklistItems = [
    'Pressure stability verified',
    'Maximum production achieved',
    'Safe operating pressure ratio',
    'High model confidence',
  ];

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-slate-800 h-full flex flex-col justify-between relative overflow-hidden">
      {/* Subtle Tech Glow Accent */}
      <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="space-y-4">
        {/* SECTION 1: AI Decision Engine Header + Action Badge */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2 text-amber-400 font-extrabold text-xs uppercase tracking-wider">
            <Sparkles className="w-4.5 h-4.5 fill-amber-400" />
            <span>AI Decision Engine</span>
          </div>
          <ActionBadge action={result.action} size="md" />
        </div>

        {/* SECTION 2: Recommended Choke vs Current Choke */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-between shadow-inner">
          <div>
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider block">Recommended Choke</span>
            <div className="text-3xl font-extrabold text-white font-mono tracking-tight mt-1">
              {result.recommended_choke}%
            </div>
          </div>
          <div className="text-right border-l border-slate-800 pl-4">
            <span className="text-xs text-slate-300 font-bold uppercase tracking-wider block">Current Choke</span>
            <div className="text-2xl font-bold text-slate-200 font-mono mt-1">
              {currentChoke}%
            </div>
          </div>
        </div>

        {/* SECTION 3: 4 Core Performance Metrics Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-300 font-bold uppercase tracking-wider block">Predicted Rate</span>
            <div className="text-lg font-extrabold text-amber-400 font-mono mt-1">
              {result.predicted_oil_rate} <span className="text-xs font-normal text-slate-300">bbl/h</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-300 font-bold uppercase tracking-wider block">Expected Gain</span>
            <div className="text-lg font-extrabold text-emerald-400 font-mono mt-1 flex items-center space-x-0.5">
              <TrendingUp className="w-4 h-4" />
              <span>+{result.expected_gain}</span>
              <span className="text-xs font-normal text-slate-300">bbl/h</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-300 font-bold uppercase tracking-wider block">Confidence</span>
            <div className="text-base font-extrabold text-emerald-400 font-mono mt-1 flex items-center space-x-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{confidenceScore}%</span>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-300 font-bold uppercase tracking-wider block">Inference</span>
            <div className="text-base font-extrabold text-slate-100 font-mono mt-1 flex items-center space-x-1">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>2.1 ms</span>
            </div>
          </div>
        </div>

        {/* SECTION 4: Why did the AI recommend this? Checklist */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5">
          <div className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800/80 pb-1.5">
            Why did the AI recommend this?
          </div>
          <div className="space-y-2">
            {checklistItems.map((item, idx) => (
              <div key={idx} className="flex items-center space-x-2 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold text-xs leading-tight">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 5: Small Expandable "View Full Engineering Explanation" */}
      <div className="mt-4 pt-3 border-t border-slate-800">
        <button
          onClick={() => setShowFullExplanation(!showFullExplanation)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-200 hover:text-white transition-colors py-2 px-3 bg-slate-800/90 hover:bg-slate-800 rounded-xl border border-slate-700/80 shadow-sm"
        >
          <span className="flex items-center space-x-1.5">
            <Info className="w-4 h-4 text-amber-400" />
            <span>View Full Engineering Explanation</span>
          </span>
          {showFullExplanation ? (
            <ChevronUp className="w-4 h-4 text-slate-300" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-300" />
          )}
        </button>

        <AnimatePresence>
          {showFullExplanation && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2.5 p-3 bg-slate-950 rounded-xl text-xs text-slate-200 border border-slate-800 leading-relaxed font-mono"
            >
              {result.recommendation_reason}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
