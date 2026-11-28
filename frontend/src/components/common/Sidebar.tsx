import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  SlidersHorizontal,
  History,
  Cpu,
  HeartPulse,
  Sliders,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type PageTab = 'dashboard' | 'predict' | 'whatif' | 'pipeline' | 'insights' | 'history' | 'health';

interface SidebarProps {
  activeTab: PageTab;
  setActiveTab: (tab: PageTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { t } = useTranslation();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('wellpilot_sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('wellpilot_sidebar_collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, desc: 'What is happening?' },
    { id: 'predict', label: t('nav.predict'), icon: SlidersHorizontal, desc: 'What should I do?' },
    { id: 'whatif', label: 'Digital Twin', icon: Sliders, desc: 'What happens if I change?' },
    { id: 'pipeline', label: 'ML Pipeline', icon: Layers, desc: 'How was AI built?' },
    { id: 'insights', label: t('nav.insights'), icon: Cpu, desc: 'Why AI recommended this?' },
    { id: 'history', label: t('nav.history'), icon: History, desc: 'What happened previously?' },
    { id: 'health', label: t('nav.health'), icon: HeartPulse, desc: 'Can I trust the platform?' },
  ];

  return (
    <aside
      className={`bg-white border-r border-slate-200 min-h-[calc(100vh-61px)] p-3 flex flex-col justify-between shrink-0 print:hidden transition-all duration-300 relative ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="space-y-2">
        {/* Toggle Collapse Button Header */}
        <div className="flex items-center justify-between px-2 py-1.5 mb-1 border-b border-slate-100">
          {!isCollapsed && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Navigation
            </span>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ${
              isCollapsed ? 'mx-auto' : ''
            }`}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as PageTab)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left ${
                  isActive
                    ? 'bg-petroleum-800 text-white shadow-md shadow-petroleum-900/20 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    isActive ? 'text-safety-500' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                {!isCollapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-sm leading-tight truncate">{item.label}</div>
                    <div className={`text-[10px] mt-0.5 truncate ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                      {item.desc}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Well Quick Stat Card */}
      {!isCollapsed ? (
        <div className="bg-gradient-to-br from-slate-950 via-petroleum-900 to-slate-900 text-white rounded-xl p-3.5 border border-slate-800 shadow-sm mt-6">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1">
            <span className="text-[11px] font-semibold text-slate-400">ACTIVE WELL</span>
            <span className="bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[10px] font-extrabold flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ONLINE</span>
            </span>
          </div>
          <div className="font-extrabold text-sm text-white tracking-wider font-mono">WELL-ALPHA-01 (DEMO)</div>
          <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span>Control Mode:</span>
            <span className="text-safety-400 font-bold">ADVISORY ML</span>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex justify-center" title="WELL-ALPHA-01 (ONLINE)">
          <div className="w-8 h-8 rounded-xl bg-petroleum-900 border border-slate-700 flex items-center justify-center text-safety-500 font-bold text-xs">
            <Sparkles className="w-4 h-4 fill-safety-500" />
          </div>
        </div>
      )}
    </aside>
  );
};
