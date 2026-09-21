import React from 'react';
import { LucideIcon } from 'lucide-react';

interface OfficerKPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
    label: string;
  };
  colorTheme?: 'teal' | 'red' | 'amber' | 'emerald' | 'purple' | 'blue';
}

export const OfficerKPICard: React.FC<OfficerKPICardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  colorTheme = 'teal',
}) => {
  const themeClasses: Record<
    string,
    { bg: string; iconBg: string; text: string; border: string; trendBg: string }
  > = {
    teal: {
      bg: 'bg-white',
      iconBg: 'bg-teal-50 text-teal-700 border-teal-200/90',
      text: 'text-gray-900',
      border: 'border-gray-200/90 hover:border-teal-400/60 shadow-xs',
      trendBg: 'bg-teal-50 text-teal-800 border-teal-200/80',
    },
    red: {
      bg: 'bg-red-50/30',
      iconBg: 'bg-red-100/80 text-red-700 border-red-200',
      text: 'text-red-950',
      border: 'border-red-200/80 hover:border-red-400 shadow-xs',
      trendBg: 'bg-red-100/70 text-red-800 border-red-200',
    },
    amber: {
      bg: 'bg-amber-50/30',
      iconBg: 'bg-amber-100/80 text-amber-700 border-amber-200',
      text: 'text-amber-950',
      border: 'border-amber-200/80 hover:border-amber-400 shadow-xs',
      trendBg: 'bg-amber-100/70 text-amber-800 border-amber-200',
    },
    emerald: {
      bg: 'bg-emerald-50/30',
      iconBg: 'bg-emerald-100/80 text-emerald-700 border-emerald-200',
      text: 'text-emerald-950',
      border: 'border-emerald-200/80 hover:border-emerald-400 shadow-xs',
      trendBg: 'bg-emerald-100/70 text-emerald-800 border-emerald-200',
    },
    purple: {
      bg: 'bg-purple-50/30',
      iconBg: 'bg-purple-100/80 text-purple-700 border-purple-200',
      text: 'text-purple-950',
      border: 'border-purple-200/80 hover:border-purple-400 shadow-xs',
      trendBg: 'bg-purple-100/70 text-purple-800 border-purple-200',
    },
    blue: {
      bg: 'bg-blue-50/30',
      iconBg: 'bg-blue-100/80 text-blue-700 border-blue-200',
      text: 'text-blue-950',
      border: 'border-blue-200/80 hover:border-blue-400 shadow-xs',
      trendBg: 'bg-blue-100/70 text-blue-800 border-blue-200',
    },
  };

  const current = themeClasses[colorTheme] || themeClasses.teal;

  return (
    <div
      className={`rounded-2xl sm:rounded-3xl p-4 sm:p-5 border transition-all duration-200 flex flex-col justify-between overflow-hidden relative group hover:shadow-md ${current.bg} ${current.border}`}
    >
      {/* Top Row: Icon on left, Trend / Badge on right */}
      <div className="flex items-center justify-between gap-2">
        <div
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center border shrink-0 transition-transform group-hover:scale-105 ${current.iconBg}`}
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>

        {trend ? (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border shrink-0 ${
              trend.isPositive
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
            }`}
          >
            <span>{trend.isPositive ? '↑' : '↓'}</span>
            <span>{trend.value}</span>
            <span className="text-gray-400 font-normal">({trend.label})</span>
          </span>
        ) : subtitle ? (
          <span
            className={`text-[10px] sm:text-[11px] font-semibold px-2 py-0.5 rounded-lg border shrink-0 truncate max-w-[110px] ${current.trendBg}`}
            title={subtitle}
          >
            {subtitle}
          </span>
        ) : null}
      </div>

      {/* Main Metric Value & Title */}
      <div className="mt-3.5 space-y-1">
        <div className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${current.text}`}>
          {value}
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-gray-500 leading-snug line-clamp-2" title={title}>
          {title}
        </div>
      </div>
    </div>
  );
};
