import React, { useState, useEffect, lazy, Suspense, useCallback } from 'react';
import { Navbar } from './components/common/Navbar';
import { Sidebar, PageTab } from './components/common/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { LivePredictionPage } from './pages/LivePredictionPage';
import { CopilotDrawer } from './components/copilot/CopilotDrawer';
import { NotificationPanel } from './components/alerts/NotificationPanel';
import { ExecutiveSummaryModal } from './components/reports/ExecutiveSummaryModal';
import {
  HistoricalRecommendation,
  ChokeOptimizationResult,
  SensorReading,
  DigitalTwinMode,
  AlertItem
} from './types';
import { mockCurrentSensorReading } from './mock/mockTelemetry';
import { mockCurrentResult } from './mock/mockPredictions';
import { mockSystemHealth } from './mock/mockModelInfo';
import { evaluateIndustrialAlerts } from './utils/alerts';
import { playWarningSound, playCriticalSound } from './utils/audio';
import { Zap, EyeOff, Sliders, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy-loaded secondary pages
const WhatIfAnalysisPage = lazy(() =>
  import('./pages/WhatIfAnalysisPage').then(module => ({ default: module.WhatIfAnalysisPage }))
);
const MLPipelinePage = lazy(() =>
  import('./pages/MLPipelinePage').then(module => ({ default: module.MLPipelinePage }))
);
const RecommendationHistoryPage = lazy(() =>
  import('./pages/RecommendationHistoryPage').then(module => ({ default: module.RecommendationHistoryPage }))
);
const ModelInsightsPage = lazy(() =>
  import('./pages/ModelInsightsPage').then(module => ({ default: module.ModelInsightsPage }))
);
const SystemHealthPage = lazy(() =>
  import('./pages/SystemHealthPage').then(module => ({ default: module.SystemHealthPage }))
);

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageTab>('dashboard');
  const [sessionHistory, setSessionHistory] = useState<HistoricalRecommendation[]>([]);
  const [latestTelemetry, setLatestTelemetry] = useState<SensorReading>(mockCurrentSensorReading);
  const [latestPrediction, setLatestPrediction] = useState<ChokeOptimizationResult>(mockCurrentResult);

  // Digital Twin Mode
  const [mode, setMode] = useState<DigitalTwinMode>('LIVE');

  // Alerts State
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);

  // Executive Report Modal
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  // Presentation Mode
  const [isPresentation, setIsPresentation] = useState<boolean>(false);

  // Demo Toast Indicator
  const [demoToast, setDemoToast] = useState<string | null>(null);

  // Evaluate alerts & trigger Web Audio sound on telemetry updates
  useEffect(() => {
    const generatedAlerts = evaluateIndustrialAlerts(latestTelemetry);
    
    generatedAlerts.forEach((alert) => {
      const exists = alerts.some((a) => a.title === alert.title);
      if (!exists) {
        if (alert.severity === 'CRITICAL') {
          playCriticalSound();
        } else if (alert.severity === 'WARNING') {
          playWarningSound();
        }
      }
    });

    setAlerts(generatedAlerts);
  }, [latestTelemetry]);

  // Presenter Demo Mode Trigger
  const handleTriggerDemoMode = useCallback(() => {
    setLatestTelemetry({
      Time_hr: 120,
      Choke_pct: 55,
      OilRate_bbl_hr: 156,
      WHP_psi: 218,
      FLP_psi: 155,
      BHP_psi: 2890,
    });

    const demoResult: ChokeOptimizationResult = {
      recommended_choke: 55.0,
      predicted_oil_rate: 158.28,
      expected_gain: 2.28,
      action: 'MAINTAIN',
      recommendation_reason: 'Current choke setting of 55% is already optimal for current pressure conditions (158.28 bbl/hr).',
    };

    setLatestPrediction(demoResult);

    setDemoToast('Presenter Demo Mode Triggered: Loaded Peak Telemetry (158.28 bbl/hr)');
    setTimeout(() => setDemoToast(null), 4000);
  }, []);

  // Presentation Mode 8-second auto-cycle loop
  useEffect(() => {
    if (!isPresentation) return;

    const tabs: PageTab[] = ['dashboard', 'predict', 'whatif', 'pipeline', 'insights'];
    let currentIdx = 0;

    const interval = setInterval(() => {
      currentIdx = (currentIdx + 1) % tabs.length;
      setActiveTab(tabs[currentIdx]);
    }, 8000);

    return () => clearInterval(interval);
  }, [isPresentation]);

  const togglePresentation = () => {
    const next = !isPresentation;
    setIsPresentation(next);
    if (next && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleRecommendationGenerated = (result: ChokeOptimizationResult, reading: SensorReading) => {
    if (mode === 'LIVE') {
      setLatestTelemetry(reading);
      setLatestPrediction(result);
    }
    const newRecord: HistoricalRecommendation = {
      id: `REC-${1009 + sessionHistory.length}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      reading,
      result,
    };
    setSessionHistory((prev) => [newRecord, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative selection:bg-safety-500 selection:text-white">
      
      {/* Demo Mode Notification Toast */}
      {demoToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-safety-600 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-2xl flex items-center space-x-2 animate-bounce border border-white/20">
          <Sparkles className="w-4 h-4 fill-white" />
          <span>{demoToast}</span>
        </div>
      )}

      {/* Presentation Mode Top Banner */}
      {isPresentation && (
        <div className="bg-slate-950 text-white px-6 py-3 flex items-center justify-between z-50 border-b border-slate-800 shadow-2xl">
          <div className="flex items-center space-x-3">
            <Zap className="w-6 h-6 text-safety-500 fill-safety-500" />
            <div>
              <div className="font-extrabold text-base tracking-wide text-white">WellPilot AI</div>
              <div className="text-xs text-safety-500 font-semibold">
                AI-Powered Autonomous Production Optimization Platform
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-xs text-emerald-400 font-mono flex items-center space-x-1 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>PRESENTATION AUTO-CYCLE (8s)</span>
            </span>
            <button
              onClick={togglePresentation}
              className="flex items-center space-x-1 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Exit Fullscreen</span>
            </button>
          </div>
        </div>
      )}

      {/* Digital Twin Sandbox Indicator Banner */}
      {mode === 'SIMULATION' && (
        <div className="bg-safety-500 text-white text-center text-xs font-extrabold py-1.5 tracking-wider uppercase flex items-center justify-center space-x-2 shadow-inner">
          <Sliders className="w-4 h-4 animate-spin" />
          <span>Digital Twin Sandbox Active — Live Operating Parameters Are Protected & Un-mutated</span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        mode={mode}
        onToggleMode={() => setMode(prev => prev === 'LIVE' ? 'SIMULATION' : 'LIVE')}
        alerts={alerts}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        onOpenReport={() => setIsReportOpen(true)}
        onTogglePresentation={togglePresentation}
        isPresentation={isPresentation}
        onTriggerDemoMode={handleTriggerDemoMode}
      />

      <div className="flex flex-1">
        {/* Left Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1600px] mx-auto w-full overflow-y-auto pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense
                fallback={
                  <div className="py-12 flex flex-col items-center justify-center space-y-3">
                    <Loader2 className="w-8 h-8 text-petroleum-800 animate-spin" />
                    <span className="text-xs font-semibold text-slate-500">Loading WellPilot Module...</span>
                  </div>
                }
              >
                {activeTab === 'dashboard' && <DashboardPage onNavigate={setActiveTab} />}
                {activeTab === 'predict' && (
                  <LivePredictionPage onRecommendationGenerated={handleRecommendationGenerated} />
                )}
                {activeTab === 'whatif' && <WhatIfAnalysisPage />}
                {activeTab === 'pipeline' && <MLPipelinePage />}
                {activeTab === 'history' && (
                  <RecommendationHistoryPage sessionHistory={sessionHistory} />
                )}
                {activeTab === 'insights' && <ModelInsightsPage />}
                {activeTab === 'health' && <SystemHealthPage />}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Notification Center Panel Overlay */}
      <NotificationPanel
        alerts={alerts}
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        onClearAll={() => setAlerts([])}
      />

      {/* Executive Summary PDF Report Modal */}
      <ExecutiveSummaryModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        telemetry={latestTelemetry}
        prediction={latestPrediction}
        health={mockSystemHealth}
      />

      {/* AI Copilot Drawer */}
      <CopilotDrawer telemetry={latestTelemetry} prediction={latestPrediction} />
    </div>
  );
};

export default App;
