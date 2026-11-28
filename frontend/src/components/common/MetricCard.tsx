import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  title: string;
  value: number | string;
  unit: string;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'blue' | 'orange' | 'emerald' | 'indigo' | 'rose';
  trend?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  color = 'blue',
  trend,
}) => {
  const colorStyles = {
    blue: {
      border: 'border-blue-100 hover:border-blue-300',
      iconBg: 'bg-petroleum-800 text-white shadow-petroleum-900/20',
    },
    orange: {
      border: 'border-orange-100 hover:border-orange-300',
      iconBg: 'bg-safety-600 text-white shadow-safety-600/20',
    },
    emerald: {
      border: 'border-emerald-100 hover:border-emerald-300',
      iconBg: 'bg-emerald-600 text-white shadow-emerald-600/20',
    },
    indigo: {
      border: 'border-indigo-100 hover:border-indigo-300',
      iconBg: 'bg-indigo-600 text-white shadow-indigo-600/20',
    },
    rose: {
      border: 'border-rose-100 hover:border-rose-300',
      iconBg: 'bg-rose-600 text-white shadow-rose-600/20',
    },
  }[color];

  return (
    <motion.div
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      className={`bg-white rounded-2xl p-5 border ${colorStyles.border} shadow-sm hover:shadow-md transition-all duration-200 relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-petroleum-500`}
      tabIndex={0}
      role="region"
      aria-label={`${title}: ${value} ${unit}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">{title}</span>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</span>
            <span className="text-xs font-bold text-slate-500 uppercase">{unit}</span>
          </div>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-1.5 font-medium">{subtitle}</p>
          )}
          {trend && (
            <span className="inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {trend}
            </span>
          )}
        </div>
        <div className={`p-3 rounded-xl ${colorStyles.iconBg} shadow-md shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
};
