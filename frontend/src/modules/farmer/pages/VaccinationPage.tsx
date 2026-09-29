import React, { useState } from 'react';
import { Syringe, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { VaccinationCard } from '../components/VaccinationCard';
import { VaccineStatus } from '../types/farmer.types';

export const VaccinationPage: React.FC = () => {
  const { t } = useLanguage();
  const { vaccinations, markVaccineCompleted, fetchFarmerData } = useFarmerStore();
  const [selectedTab, setSelectedTab] = useState<VaccineStatus>('upcoming');

  React.useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  const page = t.farmerModule.vaccination;

  const tabs: { id: VaccineStatus; label: string }[] = [
    { id: 'upcoming', label: page.tabs.upcoming },
    { id: 'completed', label: page.tabs.completed },
    { id: 'missed', label: page.tabs.missed },
  ];

  const filteredRecords = vaccinations.filter((v) => v.status === selectedTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Free Village Camp Notice Banner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-brand-medium to-brand-deep text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-200" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-base sm:text-lg leading-tight">
              {page.campNoticeTitle}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {page.campNoticeDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 ${
              selectedTab === tab.id
                ? 'bg-brand-deep text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Vaccine Record Grid */}
      {filteredRecords.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredRecords.map((record) => (
            <VaccinationCard
              key={record.id}
              record={record}
              onMarkCompleted={markVaccineCompleted}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-darkest flex items-center justify-center mx-auto shadow-inner">
            <Syringe className="w-8 h-8 text-brand-medium" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{page.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{page.emptyDesc}</p>
          </div>
        </div>
      )}
    </div>
  );
};

