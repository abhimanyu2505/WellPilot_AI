import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, EyeOff, Maximize2, Minimize2 } from 'lucide-react';

interface CollapsiblePanelProps {
  id: string;
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  badge?: string;
  badgeColor?: string;
  defaultExpanded?: boolean;
  allowHide?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  id,
  title,
  subtitle,
  icon: Icon,
  badge,
  badgeColor = 'bg-slate-100 text-slate-700',
  defaultExpanded = true,
  allowHide = true,
  headerAction,
  children,
  className = '',
}) => {
  const storageKey = `wellpilot_panel_${id}`;

  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem(storageKey);
    return saved !== null ? saved === 'true' : defaultExpanded;
  });

  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem(storageKey, String(isExpanded));
  }, [isExpanded, storageKey]);

  if (isHidden) {
    return (
      <div className="bg-slate-100/60 border border-dashed border-slate-300 rounded-xl p-3 flex items-center justify-between text-xs text-slate-500">
        <span className="font-medium text-slate-600">Hidden section: {title}</span>
        <button
          onClick={() => setIsHidden(false)}
          className="text-petroleum-700 hover:text-petroleum-900 font-semibold underline text-[11px]"
        >
          Unhide Section
        </button>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${
        isFullscreen ? 'fixed inset-4 z-50 overflow-y-auto bg-white shadow-2xl border-slate-300' : ''
      } ${className}`}
    >
      {/* Panel Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex items-center justify-between gap-4">
        <div className="flex items-center space-x-3 min-w-0">
          {Icon && (
            <div className="p-2 bg-petroleum-50 rounded-xl border border-petroleum-100 text-petroleum-800 shrink-0">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center space-x-2.5">
              <h3 className="font-bold text-slate-900 text-base tracking-tight truncate">{title}</h3>
              {badge && (
                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 ${badgeColor}`}>
                  {badge}
                </span>
              )}
            </div>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {headerAction}

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Expand Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {allowHide && (
            <button
              onClick={() => setIsHidden(true)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Hide section"
            >
              <EyeOff className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors flex items-center space-x-1"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="p-5 sm:p-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
