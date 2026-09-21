import React from 'react';
import { ShieldAlert, PieChart as PieIcon, Radio } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { OutbreakClusterCard } from '../components/OutbreakClusterCard';
import { DiseaseCategoryPieChart } from '../components/DiseaseCategoryPieChart';

export const OutbreakAnalyticsPage: React.FC = () => {
  const { t } = useLanguage();
  const { outbreakClusters, diseaseCategories } = useOfficerStore();

  const ob = t.officerModule.outbreaks;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {ob.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{ob.subtitle}</p>
      </div>

      {/* Top Outbreak Intelligence Summary */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-black rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-red-800/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-12 h-12 rounded-2xl bg-red-600/30 text-red-400 flex items-center justify-center border border-red-500/40">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg sm:text-xl text-white">
                  Statewide Epidemic Threat Level: LEVEL-2 ALERT
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              </div>
              <p className="text-xs text-red-200">
                Active FMD and Lumpy Skin Disease ring-containment cordons enforced.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/10 px-4 py-2 rounded-2xl border border-white/15 text-xs font-mono">
            <div>Active Clusters: <strong>{outbreakClusters.length}</strong></div>
            <div>Quarantine Zones: <strong>4 Talukas</strong></div>
          </div>
        </div>
      </div>

      {/* Two-Column Grid: Active Clusters (Left) + Disease Distribution Pie Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Outbreak Clusters Feed (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <Radio className="w-5 h-5 text-red-600 animate-pulse" />
            <span>{ob.activeClustersTitle}</span>
          </h3>

          <div className="space-y-4">
            {outbreakClusters.map((cluster) => (
              <OutbreakClusterCard key={cluster.id} cluster={cluster} />
            ))}
          </div>
        </div>

        {/* Right: Pathogen Category Distribution Chart & Protocol Card (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Pie Chart Card */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-3">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-base text-gray-900 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-purple-600" />
                <span>{ob.diseaseCategoryTitle}</span>
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Pathogen category representation across reported surveillance cases
              </p>
            </div>

            <DiseaseCategoryPieChart data={diseaseCategories} />
          </div>

          {/* Statutory Containment Guidelines */}
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-3">
            <h4 className="font-extrabold text-sm text-gray-900 uppercase tracking-wider">
              Statutory Epidemic Containment Protocols
            </h4>
            <ul className="space-y-2 text-xs text-gray-700">
              <li className="flex items-start gap-2 bg-red-50/50 p-2.5 rounded-xl border border-red-100">
                <span className="font-bold text-red-700">1.</span>
                <span>Immediate 5 km radius animal transit lockdown upon index case confirmation.</span>
              </li>
              <li className="flex items-start gap-2 bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                <span className="font-bold text-amber-700">2.</span>
                <span>Deploy ring vaccination teams with 48h emergency cold-chain buffer stock.</span>
              </li>
              <li className="flex items-start gap-2 bg-teal-50/50 p-2.5 rounded-xl border border-teal-100">
                <span className="font-bold text-teal-700">3.</span>
                <span>Daily epidemiological cluster velocity logs dispatched to State Directorate.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

