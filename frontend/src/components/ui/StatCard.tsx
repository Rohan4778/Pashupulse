import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  subvalue?: string;
  icon?: React.ReactNode;
  trend?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, subvalue, icon, trend }) => (
  <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#16201d] border border-gray-200/90 dark:border-[#24352e] shadow-xs space-y-2">
    <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs font-semibold">
      <span>{label}</span>
      {icon && <div className="p-2 rounded-xl bg-gray-50 dark:bg-[#1a2622] text-brand-medium dark:text-emerald-400">{icon}</div>}
    </div>
    <div className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{value}</div>
    {(subvalue || trend) && (
      <div className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
        {trend && <span className="font-bold text-emerald-600 dark:text-emerald-400">{trend}</span>}
        {subvalue && <span>{subvalue}</span>}
      </div>
    )}
  </div>
);
