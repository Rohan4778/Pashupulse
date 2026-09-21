import React from 'react';
import { ShieldAlert, TrendingUp, Radar, UserCheck, Calendar } from 'lucide-react';
import { OutbreakCluster } from '../types/officer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface OutbreakClusterCardProps {
  cluster: OutbreakCluster;
}

export const OutbreakClusterCard: React.FC<OutbreakClusterCardProps> = ({ cluster }) => {
  const { t } = useLanguage();
  const ob = t.officerModule.outbreaks;

  return (
    <div className="bg-white rounded-3xl border-2 border-red-200 shadow-md p-5 sm:p-6 space-y-4 hover:border-red-400 transition-all relative overflow-hidden">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-800 border border-red-200">
              #{cluster.id}
            </span>
            <span className="font-mono text-xs font-bold text-gray-500">
              {cluster.district} • {cluster.taluka}
            </span>
          </div>
          <h3 className="font-extrabold text-base sm:text-lg text-gray-900">
            {cluster.clusterName}
          </h3>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-red-600 text-white shadow-xs animate-pulse">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>{cluster.riskLevel.toUpperCase()} CONTAINMENT</span>
        </span>
      </div>

      {/* Disease & Transmission Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-0.5">
          <span className="text-gray-400 block text-[10px] uppercase font-bold">
            Target Disease
          </span>
          <span className="font-extrabold text-red-950 text-sm">
            {cluster.disease}
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-0.5">
          <span className="text-gray-400 block text-[10px] uppercase font-bold">
            {ob.affectedCount}
          </span>
          <span className="font-extrabold text-gray-900 text-sm">
            {cluster.affectedLivestock} Head
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-red-50/70 border border-red-200 space-y-0.5 col-span-2 sm:col-span-1">
          <span className="text-red-700 block text-[10px] uppercase font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{ob.trendRate}</span>
          </span>
          <span className="font-extrabold text-red-900 text-sm">
            {cluster.transmissionRate}
          </span>
        </div>
      </div>

      {/* Containment Perimeter & Ring Status */}
      <div className="p-3.5 rounded-2xl bg-slate-900 text-white text-xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-teal-300 font-bold flex items-center gap-1.5">
            <Radar className="w-4 h-4 text-teal-400 animate-spin" />
            <span>Surveillance Planning Perimeter</span>
          </span>
          <span className="font-mono text-teal-200 font-extrabold" title="Illustrative planning perimeter; subject to on-ground veterinary confirmation">
            {cluster.containmentRadiusKm} km (Illustrative)
          </span>
        </div>
        <div className="text-[11px] text-gray-300 font-medium">
          Status: <strong>{cluster.containmentStatus}</strong> (Pending Field Delineation)
        </div>
      </div>

      {/* Detection Date & Lead Officer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 pt-1 border-t border-gray-100">
        <span className="flex items-center gap-1 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>Detected: {cluster.detectedDate}</span>
        </span>
        <span className="flex items-center gap-1 font-medium text-gray-700">
          <UserCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>Field Lead: <strong>{cluster.leadOfficer}</strong></span>
        </span>
      </div>
    </div>
  );
};

