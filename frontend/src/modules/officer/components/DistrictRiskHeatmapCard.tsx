import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, MapPin, Radio, ShieldCheck, Syringe } from 'lucide-react';
import { DistrictRiskZone, RiskLevel } from '../types/officer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface DistrictRiskHeatmapCardProps {
  zone: DistrictRiskZone;
  onUpdateRisk?: (id: string, level: RiskLevel, quarantine: 'Active' | 'Under Watch' | 'Normal') => void;
}

export const DistrictRiskHeatmapCard: React.FC<DistrictRiskHeatmapCardProps> = ({
  zone,
  onUpdateRisk,
}) => {
  const { t } = useLanguage();
  const rm = t.officerModule.riskMap;

  const levelStyles: Record<
    RiskLevel,
    { badge: string; border: string; bg: string; icon: React.ElementType }
  > = {
    high: {
      badge: 'bg-red-100 text-red-800 border-red-300 ring-red-500/20',
      border: 'border-red-300 hover:border-red-500',
      bg: 'bg-red-50/30',
      icon: ShieldAlert,
    },
    medium: {
      badge: 'bg-amber-100 text-amber-800 border-amber-300 ring-amber-500/20',
      border: 'border-amber-300 hover:border-amber-500',
      bg: 'bg-amber-50/30',
      icon: AlertTriangle,
    },
    low: {
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300 ring-emerald-500/20',
      border: 'border-emerald-300 hover:border-emerald-500',
      bg: 'bg-emerald-50/30',
      icon: CheckCircle2,
    },
  };

  const current = levelStyles[zone.riskLevel] || levelStyles.low;
  const LevelIcon = current.icon;

  return (
    <div
      className={`rounded-3xl border-2 p-4 sm:p-6 shadow-sm transition-all space-y-4 ${current.bg} ${current.border}`}
    >
      {/* Top District Header & Risk Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200/80 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
            {zone.district.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900">
              {zone.district} District
            </h3>
            <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
              <Radio className="w-3 h-3 text-teal-600 animate-pulse" />
              <span>Telemetry Updated: {zone.lastUpdated}</span>
            </span>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border shadow-2xs ring-1 ${current.badge}`}
        >
          <LevelIcon className="w-3.5 h-3.5" />
          <span>
            {zone.riskLevel === 'high'
              ? rm.highRisk
              : zone.riskLevel === 'medium'
              ? rm.mediumRisk
              : rm.lowRisk}
          </span>
        </span>
      </div>

      {/* Numerical Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 text-xs">
        <div className="p-3 bg-white rounded-2xl border border-gray-200/80 space-y-0.5 shadow-2xs">
          <span className="text-gray-400 block text-[10px] uppercase font-bold">
            Risk Score Index
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-gray-900">
            {zone.riskScore} <span className="text-xs text-gray-400 font-normal">/ 100</span>
          </span>
        </div>

        <div className="p-3 bg-white rounded-2xl border border-gray-200/80 space-y-0.5 shadow-2xs">
          <span className="text-gray-400 block text-[10px] uppercase font-bold">
            Active Cases
          </span>
          <span className="text-lg sm:text-xl font-extrabold text-amber-900">
            {zone.activeCasesCount}
          </span>
        </div>

        <div className="p-3 bg-white rounded-2xl border border-gray-200/80 space-y-0.5 shadow-2xs col-span-2 sm:col-span-1">
          <span className="text-gray-400 block text-[10px] uppercase font-bold">
            Quarantine Status
          </span>
          <span
            className={`font-bold text-xs inline-flex items-center gap-1 ${
              zone.quarantineStatus === 'Active'
                ? 'text-red-700'
                : zone.quarantineStatus === 'Under Watch'
                ? 'text-amber-700'
                : 'text-emerald-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{zone.quarantineStatus}</span>
          </span>
        </div>
      </div>

      {/* Dominant Pathogen & Hotspots */}
      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-gray-500 font-bold uppercase text-[10px]">
            Dominant Pathogen:
          </span>
          <span className="font-extrabold text-gray-900 bg-white px-2.5 py-0.5 rounded-lg border border-gray-200">
            {zone.dominantDisease}
          </span>
        </div>

        <div className="space-y-1">
          <span className="text-gray-500 font-bold uppercase text-[10px] flex items-center gap-1">
            <MapPin className="w-3 h-3 text-red-500" />
            <span>Identified Cluster Hotspots:</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {zone.hotspotVillages.map((village, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-gray-200 font-semibold text-gray-700 text-[11px]"
              >
                <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                <span>{village}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Ring Vaccination Note */}
      <div className="p-3 rounded-2xl bg-white border border-gray-200 text-xs text-gray-600 font-medium flex items-center gap-2">
        <Syringe className="w-4 h-4 text-teal-600 shrink-0" />
        <div>
          <strong>Vaccine Deployment:</strong> {zone.ringVaccinationStatus}
        </div>
      </div>

      {/* Quick Risk Adjustment Buttons */}
      {onUpdateRisk && (
        <div className="pt-2 flex flex-wrap items-center gap-1.5 border-t border-gray-200/60">
          <span className="text-[10px] font-bold uppercase text-gray-400 mr-1">Override:</span>
          <button
            type="button"
            onClick={() => onUpdateRisk(zone.id, 'high', 'Active')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              zone.riskLevel === 'high'
                ? 'bg-red-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-red-50'
            }`}
          >
            High Risk
          </button>
          <button
            type="button"
            onClick={() => onUpdateRisk(zone.id, 'medium', 'Under Watch')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              zone.riskLevel === 'medium'
                ? 'bg-amber-500 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-amber-50'
            }`}
          >
            Watch
          </button>
          <button
            type="button"
            onClick={() => onUpdateRisk(zone.id, 'low', 'Normal')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              zone.riskLevel === 'low'
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-emerald-50'
            }`}
          >
            Normal
          </button>
        </div>
      )}
    </div>
  );
};
