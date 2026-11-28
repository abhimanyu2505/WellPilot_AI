import React, { useState } from 'react';
import { MetricCard } from '../common/MetricCard';
import { SensorReading } from '../../types';
import { EngineeringTooltip } from '../common/EngineeringTooltip';
import { Gauge, GaugeCircle, Activity, Droplets, ChevronDown, ChevronUp, Layers, Sliders, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TelemetryOverviewProps {
  reading: SensorReading;
}

export const TelemetryOverview: React.FC<TelemetryOverviewProps> = ({ reading }) => {
  const [showEngineeringDetails, setShowEngineeringDetails] = useState<boolean>(false);

  const deltaPTubing = (reading.BHP_psi - reading.WHP_psi).toFixed(1);
  const deltaPChoke = (reading.WHP_psi - reading.FLP_psi).toFixed(1);
  const flowEfficiency = (reading.OilRate_bbl_hr / reading.Choke_pct).toFixed(2);
  const pressureRatio = (reading.WHP_psi / reading.BHP_psi).toFixed(3);

  return (
    <div className="space-y-4">
      {/* Primary 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <EngineeringTooltip term="Oil Rate">
          <div className="w-full">
            <MetricCard
              title="Measured Oil Rate"
              value={reading.OilRate_bbl_hr}
              unit="bbl/hr"
              subtitle="Production output"
              icon={Droplets}
              color="orange"
              trend="Primary Output"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="Choke Position">
          <div className="w-full">
            <MetricCard
              title="Choke Opening"
              value={reading.Choke_pct}
              unit="%"
              subtitle="Control valve setting"
              icon={Gauge}
              color="blue"
              trend="Active Setting"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="WHP">
          <div className="w-full">
            <MetricCard
              title="Wellhead Pressure"
              value={reading.WHP_psi}
              unit="psi"
              subtitle={`FLP: ${reading.FLP_psi} psi`}
              icon={GaugeCircle}
              color="indigo"
            />
          </div>
        </EngineeringTooltip>

        <EngineeringTooltip term="BHP">
          <div className="w-full">
            <MetricCard
              title="Bottomhole Pressure"
              value={reading.BHP_psi}
              unit="psi"
              subtitle={`Drawdown ΔP: ${deltaPTubing} psi`}
              icon={Activity}
              color="emerald"
            />
          </div>
        </EngineeringTooltip>
      </div>

      {/* Progressive Disclosure Toggle Banner */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
          <Layers className="w-4 h-4 text-petroleum-800" />
          <span>Advanced Petroleum Engineering Metrics</span>
          <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">
            (Nodal Analysis, Pressure Ratios, Orifice Hydraulics)
          </span>
        </div>

        <button
          onClick={() => setShowEngineeringDetails(!showEngineeringDetails)}
          className="flex items-center space-x-1.5 bg-white hover:bg-slate-100 text-petroleum-800 border border-slate-300 font-bold text-xs px-3.5 py-1.5 rounded-lg transition-colors shadow-2xs"
        >
          <span>{showEngineeringDetails ? 'Hide Engineering Details' : 'View Engineering Details'}</span>
          {showEngineeringDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Progressive Disclosure Card Drawer */}
      <AnimatePresence>
        {showEngineeringDetails && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="bg-gradient-to-br from-slate-900 to-petroleum-950 text-white rounded-2xl p-5 border border-slate-800 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <EngineeringTooltip term="Flow Efficiency">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Flow Efficiency</span>
                </EngineeringTooltip>
                <div className="text-2xl font-extrabold text-white font-mono mt-1">{flowEfficiency}</div>
                <div className="text-[11px] text-emerald-400 font-medium mt-0.5">bbl/hr per % choke</div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <EngineeringTooltip term="Pressure Ratio">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pressure Ratio (WHP/BHP)</span>
                </EngineeringTooltip>
                <div className="text-2xl font-extrabold text-safety-400 font-mono mt-1">{pressureRatio}</div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">Critical Limit: &lt; 0.720</div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <EngineeringTooltip term="Pressure Drop">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Choke Valve ΔP</span>
                </EngineeringTooltip>
                <div className="text-2xl font-extrabold text-sky-400 font-mono mt-1">{deltaPChoke} <span className="text-xs font-normal">psi</span></div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">WHP - FLP Drop</div>
              </div>

              <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                <EngineeringTooltip term="BHP">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Tubing Drawdown ΔP</span>
                </EngineeringTooltip>
                <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-1">{deltaPTubing} <span className="text-xs font-normal">psi</span></div>
                <div className="text-[11px] text-slate-300 font-medium mt-0.5">BHP - WHP Drop</div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
