import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Calendar,
  UserCheck,
  Phone,
  ClipboardList,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { CaseStatusBadge } from '../components/CaseStatusBadge';

export const CaseListPage: React.FC = () => {
  const { t } = useLanguage();
  const { cases, fetchFarmerData } = useFarmerStore();
  const [filterStatus, setFilterStatus] = useState<string>('all');

  React.useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  const page = t.farmerModule.cases;
  const symptomDict = t.farmerModule.report.symptoms;

  const filterTabs: { id: string; label: string }[] = [
    { id: 'all', label: page.filterAll },
    { id: 'pending', label: page.status.pending },
    { id: 'under_review', label: page.status.under_review },
    { id: 'resolved', label: page.status.resolved },
  ];

  const filteredCases = cases.filter((c) => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {page.title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
        </div>

        <Link
          to="/farmer/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all active:scale-95 shrink-0"
        >
          <Stethoscope className="w-4 h-4" />
          <span>{page.reportNewProblemBtn}</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
              filterStatus === tab.id
                ? 'bg-brand-deep text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Case List Grid */}
      {filteredCases.length > 0 ? (
        <div className="space-y-4">
          {filteredCases.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4 hover:border-brand-teal/40 transition-all"
            >
              {/* Top Bar with Case ID, Animal & Status */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-800">
                    #{item.id}
                  </span>
                  <span className="font-extrabold text-base sm:text-lg text-gray-900">
                    {item.animalName}
                  </span>
                  <span className="text-xs text-gray-500 capitalize">
                    ({item.customAnimalName || item.animalCategory || item.animalType})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-xs text-gray-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.reportDate}</span>
                  </div>
                  <CaseStatusBadge status={item.status} />
                </div>
              </div>

              {/* Reported Symptoms Tags */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  {page.symptomsReported}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.symptoms.map((sKey, i) => {
                    const label = (symptomDict as Record<string, string>)[sKey] || sKey;
                    return (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-red-50 text-red-800 text-xs font-semibold border border-red-200/60"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Description */}
              {item.description && (
                <p className="text-xs sm:text-sm text-gray-700 bg-gray-50/80 p-3 rounded-2xl border border-gray-100 leading-relaxed">
                  "{item.description}"
                </p>
              )}

              {/* Doctor Assignment & Advice Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50/70 to-emerald-50/70 border border-teal-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-950">
                    <UserCheck className="w-4 h-4 text-teal-700" />
                    <span>{page.assignedDoctor}: {item.assignedVetName || page.noDoctorAssigned}</span>
                  </div>
                  {item.assignedVetMobile && (
                    <a
                      href={`tel:${item.assignedVetMobile}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-white rounded-lg text-teal-900 border border-teal-300 text-[11px] font-bold shadow-2xs hover:bg-teal-50"
                    >
                      <Phone className="w-3 h-3 text-teal-700" />
                      <span>{item.assignedVetMobile}</span>
                    </a>
                  )}
                </div>

                {item.vetNotes && (
                  <div className="text-xs text-teal-900/90 pt-1 border-t border-teal-200/60">
                    <strong>{page.doctorAdvice}:</strong> {item.vetNotes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty state */
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-darkest flex items-center justify-center mx-auto shadow-inner">
            <ClipboardList className="w-8 h-8 text-brand-medium" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{page.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{page.emptyDesc}</p>
          </div>
          <div className="pt-2">
            <Link
              to="/farmer/report"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 shadow-xs"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{page.reportNewProblemBtn}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

