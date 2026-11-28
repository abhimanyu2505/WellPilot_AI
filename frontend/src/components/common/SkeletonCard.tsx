import React from 'react';

export const SkeletonMetricCard: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-3 bg-slate-200 rounded w-24"></div>
          <div className="h-7 bg-slate-300 rounded w-16 mt-2"></div>
          <div className="h-2.5 bg-slate-200 rounded w-32 mt-2"></div>
        </div>
        <div className="w-10 h-10 bg-slate-200 rounded-xl"></div>
      </div>
    </div>
  );
};

export const SkeletonChart: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-pulse space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-4 bg-slate-300 rounded w-48"></div>
          <div className="h-3 bg-slate-200 rounded w-72"></div>
        </div>
        <div className="h-6 bg-slate-200 rounded w-32"></div>
      </div>
      <div className="h-64 bg-slate-100 rounded-xl w-full flex items-end p-4 space-x-3">
        <div className="h-2/3 bg-slate-200 rounded flex-1"></div>
        <div className="h-4/5 bg-slate-300 rounded flex-1"></div>
        <div className="h-1/2 bg-slate-200 rounded flex-1"></div>
        <div className="h-3/4 bg-slate-300 rounded flex-1"></div>
        <div className="h-full bg-slate-200 rounded flex-1"></div>
      </div>
    </div>
  );
};
