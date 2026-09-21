import React from 'react';
import { TreePine, HeartPulse, Stethoscope, Radio } from 'lucide-react';
import { OneHealthMetric } from '../types/officer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface OneHealthPanelCardProps {
  metric: OneHealthMetric;
}

export const OneHealthPanelCard: React.FC<OneHealthPanelCardProps> = ({ metric }) => {
  const { t } = useLanguage();
  const oh = t.officerModule.oneHealth;

  const pillarConfig: Record<
    OneHealthMetric['pillar'],
    { title: string; icon: React.ElementType; badgeBg: string; border: string }
  > = {
    animal_health: {
      title: oh.pillarAnimal,
      icon: Stethoscope,
      badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
      border: 'border-teal-200 hover:border-teal-400',
    },
    public_health: {
      title: oh.pillarPublic,
      icon: HeartPulse,
      badgeBg: 'bg-red-50 text-red-800 border-red-200',
      border: 'border-red-200 hover:border-red-400',
    },
    environmental_monitoring: {
      title: oh.pillarEnv,
      icon: TreePine,
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      border: 'border-emerald-200 hover:border-emerald-400',
    },
  };

  const current = pillarConfig[metric.pillar] || pillarConfig.animal_health;
  const PillarIcon = current.icon;

  return (
    <div
      className={`bg-white rounded-3xl border-2 p-5 sm:p-6 shadow-sm transition-all space-y-3.5 ${current.border}`}
    >
      {/* Pillar Badge & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${current.badgeBg}`}
        >
          <PillarIcon className="w-3.5 h-3.5" />
          <span>{current.title}</span>
        </span>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase border ${
            metric.status === 'optimal'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : metric.status === 'warning'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {metric.status}
        </span>
      </div>

      {/* Main Metric Title & Observation */}
      <div className="space-y-1">
        <h4 className="font-extrabold text-base text-gray-900 leading-snug">
          {metric.title}
        </h4>
        <div className="text-sm font-bold text-teal-900 bg-teal-50/60 p-2.5 rounded-xl border border-teal-100">
          ⚡ {metric.metric}
        </div>
      </div>

      <p className="text-xs text-gray-600 leading-relaxed">
        {metric.details}
      </p>

      {/* Source Agency & Sync Timestamp */}
      <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400 font-medium">
        <span>{oh.sourceLabel}: <strong>{metric.sourceAgency}</strong></span>
        <span className="flex items-center gap-1">
          <Radio className="w-3 h-3 text-emerald-500 animate-pulse" />
          <span>{metric.lastSyncTime}</span>
        </span>
      </div>
    </div>
  );
};

