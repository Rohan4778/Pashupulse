import React from 'react';
import { Syringe, CheckCircle2, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { VaccinationProgressChart } from '../components/VaccinationProgressChart';
import { OfficerKPICard } from '../components/OfficerKPICard';

export const VaccinationCoveragePage: React.FC = () => {
  const { t } = useLanguage();
  const { vaccinationProgress } = useOfficerStore();

  const vac = t.officerModule.vaccination;

  const totalTarget = vaccinationProgress.reduce((sum, v) => sum + v.target, 0);
  const totalAchieved = vaccinationProgress.reduce((sum, v) => sum + v.achieved, 0);
  const totalPending = totalTarget - totalAchieved;
  const totalMissed = Math.round(totalTarget * 0.04);
  const overallCoverage = ((totalAchieved / totalTarget) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {vac.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{vac.subtitle}</p>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <OfficerKPICard
          title={vac.stats.totalAnimals}
          value={totalTarget.toLocaleString()}
          icon={ShieldCheck}
          colorTheme="blue"
          subtitle="Target registered herds"
        />
        <OfficerKPICard
          title={vac.stats.vaccinated}
          value={totalAchieved.toLocaleString()}
          icon={CheckCircle2}
          colorTheme="emerald"
          trend={{ value: `${overallCoverage}%`, isPositive: true, label: 'coverage' }}
        />
        <OfficerKPICard
          title={vac.stats.pending}
          value={totalPending.toLocaleString()}
          icon={Clock}
          colorTheme="amber"
          subtitle="Scheduled in current cycle"
        />
        <OfficerKPICard
          title={vac.stats.missed}
          value={totalMissed.toLocaleString()}
          icon={AlertTriangle}
          colorTheme="red"
          subtitle="Refused / out-of-reach herds"
        />
      </div>

      {/* Vaccination Coverage Chart Card */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <Syringe className="w-5 h-5 text-teal-600" />
              <span>{vac.districtCoverageTitle}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Comparative review of prophylactic livestock immunization progress
            </p>
          </div>
        </div>

        <VaccinationProgressChart data={vaccinationProgress} />
      </div>

      {/* District-wise Vaccination Telemetry Table */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-extrabold text-base text-gray-900">
            District Vaccination Execution Breakdown
          </h3>
          <span className="text-xs font-mono font-bold bg-teal-50 text-teal-800 px-3 py-1 rounded-xl border border-teal-200">
            Statewide Average: {overallCoverage}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 tracking-wider">
                <th className="py-3.5 px-6">District Division</th>
                <th className="py-3.5 px-4">Campaign Target</th>
                <th className="py-3.5 px-4">Doses Administered</th>
                <th className="py-3.5 px-4">Pending Doses</th>
                <th className="py-3.5 px-6 text-right">Coverage Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {vaccinationProgress.map((item) => (
                <tr key={item.district} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-gray-900">
                    {item.district}
                  </td>
                  <td className="py-3.5 px-4 text-gray-600 font-mono">
                    {item.target.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-800 font-mono">
                    {item.achieved.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-amber-800 font-mono">
                    {(item.target - item.achieved).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <div className="w-24 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-teal-600 h-full rounded-full"
                          style={{ width: `${item.coveragePercent}%` }}
                        />
                      </div>
                      <span className="font-extrabold font-mono text-gray-900">
                        {item.coveragePercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

