import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface EngineeringTooltipProps {
  term: string;
  definition?: string;
  children?: React.ReactNode;
}

const TOOLTIP_DEFINITIONS: Record<string, string> = {
  'Flow Efficiency': 'Ratio of oil output relative to choke opening (Oil Rate / Choke %). Measures volumetric efficiency through the orifice.',
  'Pressure Ratio': 'Ratio of Surface Wellhead Pressure (WHP) to Bottomhole Pressure (BHP). Values below critical (~0.72) maintain sound sonic flow.',
  'Pressure Drop': 'Differential pressure drop across the choke valve orifice (WHP - FLP). Higher differential increases turbulence.',
  'Oil Rate': 'Volumetric oil production flow rate measured in barrels per hour (bbl/hr). Primary target variable.',
  'Choke Position': 'Adjustable restriction aperture (0% - 100%) controlling wellhead fluid discharge rate.',
  'BHP': 'Bottomhole Pressure (psi). Subsurface reservoir pressure driving fluid up the tubing string.',
  'WHP': 'Wellhead Pressure (psi). Fluid pressure measured at the top of the well tree before the choke valve.',
  'FLP': 'Flowline Pressure (psi). Downstream pressure measured after the choke valve in the surface transport line.',
};

export const EngineeringTooltip: React.FC<EngineeringTooltipProps> = ({ term, definition, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const text = definition || TOOLTIP_DEFINITIONS[term] || 'Petroleum engineering operating variable.';

  return (
    <div
      className="relative inline-flex items-center group cursor-help"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children ? (
        children
      ) : (
        <span className="inline-flex items-center space-x-1 text-slate-500 hover:text-slate-700 transition-colors font-medium">
          <span>{term}</span>
          <Info className="w-3.5 h-3.5 text-slate-400 group-hover:text-petroleum-600 transition-colors" />
        </span>
      )}

      {isVisible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 text-slate-100 text-xs rounded-xl shadow-xl border border-slate-700/80 z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
          <div className="font-semibold text-safety-400 mb-1 text-[11px] uppercase tracking-wider">{term}</div>
          <p className="text-slate-300 leading-relaxed font-normal">{text}</p>
          {/* Arrow */}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </div>
  );
};
