import React from 'react';
import { AlertTriangle, BarChart3 } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { WorkloadChart } from '../components/WorkloadChart';

export const VetWorkloadPage: React.FC = () => {
  const { t } = useLanguage();
  const { vetWorkload } = useOfficerStore();

  const wp = t.officerModule.workload;
  const overloadedVets = vetWorkload.filter((v) => v.capacityUtilization > 90);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {wp.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{wp.subtitle}</p>
      </div>

      {/* Overload Alert Ribbon if any */}
      {overloadedVets.length > 0 && (
        <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-3 shadow-2xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <span className="font-extrabold text-sm text-amber-900 block">
              Staff Overload Alert Triggered
            </span>
            <p className="leading-relaxed font-medium">
              {wp.overloadNotice} Consider deploying auxiliary mobile dispensary units to rebalance caseloads.
            </p>
          </div>
        </div>
      )}

      {/* Horizontal Recharts Capacity Chart */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-3">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-teal-600" />
              <span>{wp.distributionTitle}</span>
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">{wp.capacityUtilization}</p>
          </div>
        </div>

        <WorkloadChart data={vetWorkload} />
      </div>

      {/* Staff Telemetry Breakdown Table */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-extrabold text-base text-gray-900">
            Field Veterinarian Caseload Roster
          </h3>
          <span className="text-xs text-gray-500 font-medium">
            Active Veterinary Force: {vetWorkload.length} Doctors
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 tracking-wider">
                <th className="py-3.5 px-6">{wp.columns.vetName}</th>
                <th className="py-3.5 px-4">{wp.columns.district}</th>
                <th className="py-3.5 px-4">{wp.columns.assignedCases}</th>
                <th className="py-3.5 px-4">{wp.columns.resolvedCases}</th>
                <th className="py-3.5 px-4">{wp.columns.pendingCases}</th>
                <th className="py-3.5 px-4">{wp.columns.utilization}</th>
                <th className="py-3.5 px-6 text-right">{wp.columns.status}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {vetWorkload.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3.5 px-6">
                    <div className="font-bold text-gray-900 text-sm">{item.name}</div>
                    <div className="text-[11px] text-gray-500">{item.designation}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-gray-800">{item.assignedDistrict}</span>
                    <span className="text-gray-400 block text-[11px]">{item.assignedTaluka}</span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                    {item.assignedCases}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold">
                    {item.resolvedCases}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-amber-700 font-bold">
                    {item.pendingCases}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.capacityUtilization > 90
                              ? 'bg-red-500'
                              : item.capacityUtilization > 75
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${item.capacityUtilization}%` }}
                        />
                      </div>
                      <span className="font-mono font-extrabold text-gray-900">
                        {item.capacityUtilization}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold border ${
                        item.status === 'Overloaded'
                          ? 'bg-red-100 text-red-800 border-red-300'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      }`}
                    >
                      {item.status}
                    </span>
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

