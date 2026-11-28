import React, { useState } from 'react';
import { SensorReading } from '../../types';
import { EngineeringTooltip } from '../common/EngineeringTooltip';
import { Flame, Gauge, Sliders, ArrowRight, Database, Activity, Layers } from 'lucide-react';

interface WellSchematicProps {
  reading: SensorReading;
}

export const WellSchematic: React.FC<WellSchematicProps> = ({ reading }) => {
  const [activeHoverNode, setActiveHoverNode] = useState<string | null>(null);

  const nodes = [
    {
      id: 'reservoir',
      title: 'Subsurface Reservoir',
      type: 'Reservoir Rock',
      value: 'Drive Mechanism',
      subtext: 'Gas Expansion & Water Influx',
      icon: Layers,
      color: 'from-amber-900 to-amber-950',
      borderColor: 'border-amber-700/50',
      tooltip: 'Deep oil reservoir layer providing natural drive pressure driving crude oil into the wellbore.',
    },
    {
      id: 'bhp',
      title: 'Bottomhole Pressure (BHP)',
      type: 'Subsurface Sensor',
      value: `${reading.BHP_psi} psi`,
      subtext: 'Reservoir Drawdown Level',
      icon: Gauge,
      color: 'from-emerald-950 to-slate-900',
      borderColor: 'border-emerald-500/40',
      tooltip: 'Measured static & dynamic pressure at the sandface bottomhole (BHP). Drives fluid up the production tubing.',
    },
    {
      id: 'tubing',
      title: 'Production Tubing',
      type: 'Vertical Conduit',
      value: 'Hydrostatic Column',
      subtext: `ΔP = ${reading.BHP_psi - reading.WHP_psi} psi`,
      icon: Activity,
      color: 'from-slate-900 to-petroleum-950',
      borderColor: 'border-slate-700',
      tooltip: 'Steel production string conducting oil to the surface. Hydrostatic head causes pressure drop from BHP to WHP.',
    },
    {
      id: 'whp',
      title: 'Wellhead Pressure (WHP)',
      type: 'Surface Tree Sensor',
      value: `${reading.WHP_psi} psi`,
      subtext: 'Pre-Choke Pressure',
      icon: Gauge,
      color: 'from-blue-950 to-slate-900',
      borderColor: 'border-blue-500/40',
      tooltip: 'Fluid pressure at the Christmas tree before entering the choke orifice (WHP). Must exceed FLP for positive flow.',
    },
    {
      id: 'choke',
      title: 'Automated Choke Valve',
      type: 'Control Actuator',
      value: `${reading.Choke_pct}%`,
      subtext: 'Aperture Opening',
      icon: Sliders,
      color: 'from-safety-950 to-slate-900',
      borderColor: 'border-safety-500/50',
      tooltip: 'Adjustable control valve throttling oil production flow rate and maintaining stable backpressure.',
    },
    {
      id: 'flp',
      title: 'Flowline Pressure (FLP)',
      type: 'Downstream Sensor',
      value: `${reading.FLP_psi} psi`,
      subtext: 'Manifold Pressure',
      icon: Gauge,
      color: 'from-sky-950 to-slate-900',
      borderColor: 'border-sky-500/40',
      tooltip: 'Pressure in the surface line downstream of the choke valve (FLP) delivering oil to the processing facility.',
    },
    {
      id: 'separator',
      title: '3-Phase Separator',
      type: 'Processing Vessel',
      value: `${reading.OilRate_bbl_hr} bbl/hr`,
      subtext: 'Liquid Oil Rate',
      icon: Database,
      color: 'from-emerald-950 to-slate-950',
      borderColor: 'border-emerald-500/50',
      tooltip: 'Surface separation facility measuring net oil volume rate, gas volume, and produced water.',
    },
  ];

  return (
    <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-petroleum-950 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
      {/* Background Subtle Tech Pattern */}
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-safety-500" />
            <h3 className="font-extrabold text-white text-base tracking-wide uppercase">
              Industrial Well Nodal Schematic
            </h3>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
              REAL-TIME FLOW
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Physical fluid dynamic path from deep reservoir through tubing column, surface choke, to production separator.
          </p>
        </div>

        <div className="flex items-center space-x-4 text-xs font-mono text-slate-300 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>BHP: {reading.BHP_psi} psi</span>
          </div>
          <span className="text-slate-600">|</span>
          <div className="flex items-center space-x-1.5">
            <span>WHP: {reading.WHP_psi} psi</span>
          </div>
        </div>
      </div>

      {/* Interactive Vector Flow Schematic Diagram */}
      <div className="relative z-10 my-4 bg-slate-900/80 rounded-2xl p-5 border border-slate-800 backdrop-blur-md">
        
        {/* Flow Line SVG Overlay with Animation */}
        <div className="hidden lg:block relative mb-8">
          <svg className="w-full h-12 overflow-visible" viewBox="0 0 1000 40" fill="none">
            <path
              d="M 50 20 L 950 20"
              stroke="#334155"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M 50 20 L 950 20"
              stroke="#ea580c"
              strokeWidth="4"
              strokeDasharray="12,12"
              strokeLinecap="round"
              className="animate-[dash_2s_linear_infinite]"
            />
          </svg>
        </div>

        {/* Nodes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {nodes.map((node, index) => {
            const Icon = node.icon;
            const isHovered = activeHoverNode === node.id;

            return (
              <div
                key={node.id}
                onMouseEnter={() => setActiveHoverNode(node.id)}
                onMouseLeave={() => setActiveHoverNode(null)}
                className={`relative group rounded-xl p-3.5 border transition-all duration-300 cursor-pointer bg-gradient-to-b ${node.color} ${node.borderColor} ${
                  isHovered ? 'scale-105 shadow-xl shadow-safety-500/10 border-safety-500' : 'hover:border-slate-500'
                }`}
              >
                {/* Node Step Badge */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-2">
                  <span>STEP 0{index + 1}</span>
                  {index < nodes.length - 1 && (
                    <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-safety-400 transition-colors" />
                  )}
                </div>

                {/* Icon & Title */}
                <div className="flex items-center space-x-2 mb-2">
                  <div className="p-1.5 bg-white/10 rounded-lg shrink-0">
                    <Icon className="w-4 h-4 text-safety-400" />
                  </div>
                  <div className="text-xs font-bold text-white truncate leading-tight">{node.title}</div>
                </div>

                {/* Live Value */}
                <div className="text-sm font-extrabold text-emerald-400 font-mono tracking-tight my-1">
                  {node.value}
                </div>
                <div className="text-[10px] text-slate-400 font-medium truncate">{node.subtext}</div>

                {/* Hover Details Card Popup */}
                {isHovered && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 p-3 bg-slate-900 text-white text-xs rounded-xl shadow-2xl border border-slate-700 z-50 pointer-events-none">
                    <div className="font-extrabold text-safety-400 text-xs mb-1">{node.title}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1.5">{node.type}</div>
                    <p className="text-slate-300 leading-normal text-[11px] font-normal">{node.tooltip}</p>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-900" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hydraulic Nodal Summary Strip */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-safety-500"></span>
          <span>Tubing Drawdown: <strong className="text-white">{reading.BHP_psi - reading.WHP_psi} psi</strong></span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-blue-400"></span>
          <span>Choke Drop (ΔP): <strong className="text-white">{reading.WHP_psi - reading.FLP_psi} psi</strong></span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Pressure Ratio: <strong className="text-white">{(reading.WHP_psi / reading.BHP_psi).toFixed(3)}</strong></span>
        </div>
      </div>
    </div>
  );
};
