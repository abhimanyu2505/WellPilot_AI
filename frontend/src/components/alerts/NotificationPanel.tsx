import React, { useEffect } from 'react';
import { AlertItem } from '../../types';
import { Bell, X, Info, AlertTriangle, AlertOctagon, CheckCheck, Volume2, VolumeX, Check } from 'lucide-react';
import { getSoundEnabled, setSoundEnabled, playWarningSound, playCriticalSound } from '../../utils/audio';

interface NotificationPanelProps {
  alerts: AlertItem[];
  isOpen: boolean;
  onClose: () => void;
  onClearAll: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  alerts,
  isOpen,
  onClose,
  onClearAll,
}) => {
  const [soundOn, setSoundOnState] = React.useState<boolean>(getSoundEnabled());

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOnState(next);
    setSoundEnabled(next);
  };

  const handleTestBeep = () => {
    playWarningSound();
    setTimeout(() => {
      playCriticalSound();
    }, 400);
  };

  // Keyboard shortcut listener: Press 'T' key to test alert sound
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 't' && !['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        handleTestBeep();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed top-16 right-6 w-96 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden flex flex-col max-h-[80vh] animate-in fade-in slide-in-from-top-2 duration-200">
      {/* Panel Header */}
      <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bell className="w-5 h-5 text-safety-500" />
          <h3 className="font-bold text-sm">Industrial Safety Alerts</h3>
          <span className="bg-safety-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full">
            {alerts.length}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Test Sound Button */}
          <button
            onClick={handleTestBeep}
            title="Test Alert Sounds (Press 'T' Key)"
            className="flex items-center space-x-1 bg-safety-600 hover:bg-safety-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition-colors shadow-2xs"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test Beep [T]</span>
          </button>

          {/* Audio Toggle */}
          <button
            onClick={toggleSound}
            title={soundOn ? 'Audio Alerts ON' : 'Audio Alerts OFF'}
            className={`p-1.5 rounded-lg border transition-colors ${
              soundOn ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="p-4 overflow-y-auto space-y-3 flex-1 bg-slate-50">
        {alerts.length > 0 ? (
          alerts.map((item) => {
            const isCrit = item.severity === 'CRITICAL';
            const isWarn = item.severity === 'WARNING';
            const Icon = isCrit ? AlertOctagon : isWarn ? AlertTriangle : Info;

            const severityStyles = isCrit
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : isWarn
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-blue-50 border-blue-200 text-blue-900';

            const badgeStyles = isCrit
              ? 'bg-rose-600 text-white'
              : isWarn
              ? 'bg-amber-600 text-white'
              : 'bg-blue-600 text-white';

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border ${severityStyles} shadow-2xs flex items-start space-x-3 transition-all`}
              >
                <div className={`p-1.5 rounded-lg ${badgeStyles} shrink-0 mt-0.5`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs">{item.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{item.timestamp}</span>
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed opacity-90">{item.message}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center justify-center">
            <CheckCheck className="w-8 h-8 text-emerald-500 mb-2 opacity-80" />
            <p>All well operating safety parameters nominal.</p>
          </div>
        )}
      </div>

      {/* Footer */}
      {alerts.length > 0 && (
        <div className="p-3 bg-white border-t border-slate-200 flex justify-end">
          <button
            onClick={onClearAll}
            className="text-xs text-slate-500 hover:text-slate-900 font-semibold px-3 py-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Clear Notifications
          </button>
        </div>
      )}
    </div>
  );
};
