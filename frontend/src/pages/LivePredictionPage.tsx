import React, { useState, useEffect } from 'react';
import { PredictForm } from '../components/predict/PredictForm';
import { ChokeCurveChart } from '../components/predict/ChokeCurveChart';
import { RecommendationResult } from '../components/predict/RecommendationResult';
import { mockCurrentSensorReading } from '../mock/mockTelemetry';
import { mockCandidateCurve, mockCurrentResult } from '../mock/mockPredictions';
import { SensorReading, ChokeOptimizationResult, CandidateCurvePoint } from '../types';
import { apiService } from '../services/api';
import { SlidersHorizontal, AlertCircle, RefreshCw, Cpu, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LivePredictionPageProps {
  onRecommendationGenerated?: (result: ChokeOptimizationResult, reading: SensorReading) => void;
}

const REASONING_STEPS = [
  'Receiving telemetry parameters...',
  'Validating sensor pressure interlocks...',
  'Computing 13 engineered hydraulic feature ratios...',
  'Evaluating WHP / BHP drawdown pressure boundaries...',
  'Running XGBoost decision tree inference...',
  'Comparing candidate choke apertures (30% to 65%)...',
  'Selecting global oil flow rate optimum...',
  'Generating AI control recommendation...',
];

export const LivePredictionPage: React.FC<LivePredictionPageProps> = ({ onRecommendationGenerated }) => {
  const [formData, setFormData] = useState<SensorReading>(mockCurrentSensorReading);
  const [result, setResult] = useState<ChokeOptimizationResult>(mockCurrentResult);
  const [curveData, setCurveData] = useState<CandidateCurvePoint[]>(mockCandidateCurve);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [errorStatusCode, setErrorStatusCode] = useState<number | null>(null);

  // Simulated AI Reasoning Stepper State
  const [isReasoning, setIsReasoning] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [hasCompletedInitial, setHasCompletedInitial] = useState<boolean>(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  const handlePresetLoad = (preset: 'nominal' | 'high_pressure' | 'drawdown') => {
    if (preset === 'nominal') {
      setFormData({ Time_hr: 120, Choke_pct: 55, OilRate_bbl_hr: 156, WHP_psi: 218, FLP_psi: 155, BHP_psi: 2890 });
    } else if (preset === 'high_pressure') {
      setFormData({ Time_hr: 120, Choke_pct: 40, OilRate_bbl_hr: 106.4, WHP_psi: 262, FLP_psi: 183, BHP_psi: 3104 });
    } else if (preset === 'drawdown') {
      setFormData({ Time_hr: 120, Choke_pct: 65, OilRate_bbl_hr: 150.5, WHP_psi: 210, FLP_psi: 150, BHP_psi: 2850 });
    }
  };

  const executePredictionWithReasoning = async (inputData: SensorReading) => {
    setIsLoading(true);
    setIsReasoning(true);
    setCurrentStepIdx(0);
    setErrorMessage(null);
    setErrorStatusCode(null);

    // Animate reasoning steps over 2.4 seconds (300ms per step)
    const stepInterval = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev < REASONING_STEPS.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 300);

    try {
      const apiResult = await apiService.predictChoke(inputData);

      const updatedCurve: CandidateCurvePoint[] = apiResult.candidate_predictions?.length
        ? apiResult.candidate_predictions.map((pt) => ({
            choke: pt.choke,
            predicted_rate: pt.predicted_oil_rate,
            isCurrent: pt.choke === inputData.Choke_pct,
            isRecommended: pt.choke === apiResult.recommended_choke,
          }))
        : [30, 35, 40, 45, 50, 55, 60, 65].map((chokeVal) => ({
            choke: chokeVal,
            predicted_rate: apiResult.predicted_oil_rate,
            isCurrent: chokeVal === inputData.Choke_pct,
            isRecommended: chokeVal === apiResult.recommended_choke,
          }));

      // Wait until reasoning animation completes (2.4s total)
      setTimeout(() => {
        setResult(apiResult);
        setCurveData(updatedCurve);
        setIsReasoning(false);
        setIsLoading(false);
        setHasCompletedInitial(true);

        if (onRecommendationGenerated) {
          onRecommendationGenerated(apiResult, inputData);
        }
      }, 2400);

    } catch (err: any) {
      clearInterval(stepInterval);
      console.error('Prediction API Error:', err);
      const status = err.response?.status ?? null;
      const rawDetail = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to connect to backend service';
      const detail = Array.isArray(rawDetail)
        ? rawDetail.map((d: any) => `${d.loc?.join('.')}: ${d.msg}`).join('; ')
        : String(rawDetail);
      setErrorStatusCode(status);
      setErrorMessage(detail);
      setHasCompletedInitial(false);
      setIsReasoning(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    executePredictionWithReasoning(formData);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executePredictionWithReasoning(formData);
  };

  return (
    <div className="space-y-6">
      {/* 1-Sentence Purpose Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-6 h-6 text-petroleum-800" />
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Live Choke Optimization Simulator</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Interactive simulation tool to analyze candidate choke settings and receive live AI recommendations.
          </p>
        </div>

        <span className="bg-safety-50 text-safety-700 text-xs font-bold px-3 py-1 rounded-full border border-safety-200 font-mono">
          POST /api/v1/predict
        </span>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start space-x-3 text-rose-800">
          <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div className="flex-1">
            <div className="font-bold text-sm">
              {errorStatusCode === 503
                ? 'ML Model Artifacts Unavailable (HTTP 503)'
                : errorStatusCode === 422
                ? 'Telemetry Input Validation Error (HTTP 422)'
                : 'Backend Service Connection Error'}
            </div>
            <p className="text-xs text-rose-700 mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => executePredictionWithReasoning(formData)}
            className="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Input Parameters Form */}
      <PredictForm
        formData={formData}
        isLoading={isLoading}
        onChange={handleInputChange}
        onSubmit={handleSubmit}
        onPresetLoad={handlePresetLoad}
      />

      {/* SIMULATED AI REASONING ANIMATION STEPPER */}
      <AnimatePresence>
        {isReasoning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="bg-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-safety-400 font-bold text-sm">
                <Sparkles className="w-5 h-5 fill-safety-400 animate-spin" />
                <span>XGBoost Autonomous Decision Engine Executing...</span>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-500/30">
                Step {currentStepIdx + 1} / {REASONING_STEPS.length}
              </span>
            </div>

            <div className="space-y-2">
              {REASONING_STEPS.map((stepText, idx) => {
                const isPassed = idx < currentStepIdx;
                const isCurrent = idx === currentStepIdx;

                return (
                  <div
                    key={idx}
                    className={`flex items-center space-x-3 text-xs p-2.5 rounded-xl transition-all duration-200 ${
                      isCurrent
                        ? 'bg-petroleum-900/90 text-white font-bold border border-safety-500/40 shadow-md'
                        : isPassed
                        ? 'text-slate-400 opacity-70'
                        : 'text-slate-600 opacity-40'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-safety-400 animate-spin shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-700 inline-block shrink-0"></span>
                    )}
                    <span>{stepText}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid: Curve Chart + Recommendation Result (Appears ONLY after reasoning completes) */}
      {!isReasoning && hasCompletedInitial && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2">
            <ChokeCurveChart curveData={curveData} />
          </div>
          <div className="lg:col-span-1">
            <RecommendationResult result={result} currentChoke={formData.Choke_pct} />
          </div>
        </motion.div>
      )}
    </div>
  );
};
