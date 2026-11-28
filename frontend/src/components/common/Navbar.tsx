import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Zap, AlertTriangle, Globe, Bell, FileText, Eye, PlayCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { apiService } from '../../services/api';
import { SystemHealthResponseData, DigitalTwinMode, AlertItem } from '../../types';

interface NavbarProps {
  mode: DigitalTwinMode;
  onToggleMode: () => void;
  alerts: AlertItem[];
  onOpenAlerts: () => void;
  onOpenReport: () => void;
  onTogglePresentation: () => void;
  isPresentation: boolean;
  onTriggerDemoMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  onToggleMode,
  alerts,
  onOpenAlerts,
  onOpenReport,
  onTogglePresentation,
  isPresentation,
  onTriggerDemoMode,
}) => {
  const { t, i18n } = useTranslation();
  const [healthData, setHealthData] = useState<SystemHealthResponseData | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<string>(new Date().toLocaleTimeString());

  const unreadAlerts = alerts.filter(a => !a.read).length;

  const fetchHealth = async () => {
    try {
      const data = await apiService.getHealth();
      setHealthData(data);
      setIsOnline(true);
    } catch (err) {
      setIsOnline(false);
    }
  };

  useEffect(() => {
    fetchHealth();
    const healthInterval = setInterval(fetchHealth, 10000);
    const clockInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => {
      clearInterval(healthInterval);
      clearInterval(clockInterval);
    };
  }, []);

  // Presenter Keyboard Shortcut: Press 'D' key to trigger Demo Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'd' && !['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) {
        onTriggerDemoMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onTriggerDemoMode]);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3 shadow-xs print:hidden">
      <div className="flex items-center justify-between">
        {/* Left Branding */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-petroleum-800 to-petroleum-600 flex items-center justify-center text-white shadow-md shadow-petroleum-800/20">
            <Zap className="w-5 h-5 text-safety-500 fill-safety-500" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg text-slate-900 tracking-tight">{t('nav.brand')}</h1>
              <span className="bg-petroleum-100 text-petroleum-800 text-xs font-semibold px-2 py-0.5 rounded-full border border-petroleum-200">
                v{healthData?.version || '1.0.0'} API
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">{t('nav.subtitle')}</p>
          </div>
        </div>

        {/* Right Status & Controls */}
        <div className="flex items-center space-x-3">
          {/* Presenter Demo Mode Shortcut */}
          <button
            onClick={onTriggerDemoMode}
            title="Presenter Demo Mode (Press 'D' Key)"
            className="flex items-center space-x-1.5 bg-gradient-to-r from-safety-600 to-safety-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl shadow-xs hover:from-safety-700 hover:to-safety-600 transition-all"
          >
            <PlayCircle className="w-4 h-4 fill-white text-safety-600" />
            <span>Demo Mode [D]</span>
          </button>

          {/* Mode Toggle */}
          <button
            onClick={onToggleMode}
            className={`flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
              mode === 'SIMULATION'
                ? 'bg-safety-50 text-safety-700 border-safety-300'
                : 'bg-emerald-50 text-emerald-700 border-emerald-300'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${mode === 'SIMULATION' ? 'bg-safety-500' : 'bg-emerald-500'}`}></span>
            <span>{mode === 'SIMULATION' ? 'SIMULATION MODE' : 'LIVE MODE'}</span>
          </button>

          {/* Presentation Mode */}
          <button
            onClick={onTogglePresentation}
            title="Presentation Mode"
            className={`flex items-center space-x-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition-colors ${
              isPresentation ? 'bg-petroleum-800 text-white border-petroleum-900' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-safety-500" />
            <span className="hidden lg:inline">{isPresentation ? 'Exit Presentation' : 'Presentation'}</span>
          </button>

          {/* Executive Summary PDF */}
          <button
            onClick={onOpenReport}
            title="Executive Summary PDF Report"
            className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-petroleum-800" />
            <span className="hidden xl:inline">Executive Report</span>
          </button>

          {/* Notifications Bell */}
          <button
            onClick={onOpenAlerts}
            className="relative p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors border border-slate-200"
          >
            <Bell className="w-4 h-4 text-slate-600" />
            {unreadAlerts > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                {unreadAlerts}
              </span>
            )}
          </button>

          {/* Language Switcher */}
          <div className="hidden sm:flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
            <button
              onClick={() => changeLanguage('en')}
              className={`text-xs px-2 py-0.5 rounded-lg font-bold transition-colors ${
                i18n.language.startsWith('en') ? 'bg-white text-petroleum-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => changeLanguage('hi')}
              className={`text-xs px-2 py-0.5 rounded-lg font-bold transition-colors ${
                i18n.language.startsWith('hi') ? 'bg-white text-petroleum-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => changeLanguage('mr')}
              className={`text-xs px-2 py-0.5 rounded-lg font-bold transition-colors ${
                i18n.language.startsWith('mr') ? 'bg-white text-petroleum-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
          </div>

          {/* Clock */}
          <div className="hidden xl:flex items-center space-x-1.5 text-xs text-slate-500 font-mono bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{currentTime}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
