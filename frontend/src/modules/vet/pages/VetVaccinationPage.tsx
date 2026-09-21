import React, { useState } from 'react';
import { Syringe, CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useVetStore } from '../store/useVetStore';

export const VetVaccinationPage: React.FC = () => {
  const { t } = useLanguage();
  const { vaccinations, updateVaccinationStatus } = useVetStore();
  const [selectedTab, setSelectedTab] = useState<'upcoming' | 'completed' | 'missed'>('upcoming');
  const [activeModalId, setActiveModalId] = useState<string | null>(null);
  const [batchInput, setBatchInput] = useState('FMD-2026-B91');

  const vTexts = t.vetModule.vaccination;
  const vacFarmerTexts = t.farmerModule.vaccination;

  const filteredTasks = vaccinations.filter((v) => v.status === selectedTab);

  const handleConfirmCompleted = (id: string) => {
    updateVaccinationStatus(id, 'completed', batchInput.trim() || 'STD-BATCH-2026');
    setActiveModalId(null);
  };

  const handleMarkMissed = (id: string) => {
    if (window.confirm('Mark this scheduled vaccination as missed/absent?')) {
      updateVaccinationStatus(id, 'missed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {vTexts.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{vTexts.subtitle}</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(['upcoming', 'completed', 'missed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSelectedTab(tab)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all shrink-0 ${
              selectedTab === tab
                ? 'bg-brand-deep text-white shadow-xs'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {vacFarmerTexts.tabs[tab]} ({vaccinations.filter((v) => v.status === tab).length})
          </button>
        ))}
      </div>

      {/* Tasks Grid */}
      {filteredTasks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredTasks.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-brand-teal/40 transition-all"
            >
              <div className="space-y-3">
                {/* Animal & Village */}
                <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 leading-tight">
                      {item.animalName}
                    </h3>
                    <div className="text-xs text-gray-500">
                      {item.animalType} • Farmer: <strong>{item.farmerName}</strong>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                    {item.village}
                  </span>
                </div>

                {/* Vaccine & Disease Target */}
                <div className="p-3 rounded-2xl bg-purple-50/70 border border-purple-100 space-y-1">
                  <div className="font-bold text-xs sm:text-sm text-purple-950 flex items-center gap-1.5">
                    <Syringe className="w-4 h-4 text-purple-700" />
                    <span>{item.vaccineName}</span>
                  </div>
                  <div className="text-[11px] text-purple-800">
                    Target: <strong>{item.diseaseTarget}</strong>
                  </div>
                </div>

                {/* Due Date & Batch */}
                <div className="text-xs text-gray-600 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>
                      Due Date: <strong>{item.dueDate}</strong>
                    </span>
                  </div>
                  {item.batchNumber && (
                    <div className="text-[11px] font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-md inline-block border border-emerald-200">
                      Batch: {item.batchNumber}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons for upcoming tasks */}
              {item.status === 'upcoming' && (
                <div className="pt-3 border-t border-gray-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModalId(item.id)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{vTexts.markCompletedBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkMissed(item.id)}
                    className="py-2 px-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition-colors"
                    title={vTexts.markMissedBtn}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-darkest flex items-center justify-center mx-auto shadow-inner">
            <Syringe className="w-8 h-8 text-brand-medium" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{vTexts.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{vTexts.emptyDesc}</p>
          </div>
        </div>
      )}

      {/* Batch Number Logging Modal */}
      {activeModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Syringe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900">
                  {vTexts.confirmCompletedTitle}
                </h3>
                <p className="text-xs text-gray-500">Record cold-chain vaccine batch</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {vTexts.batchNumberLabel}
              </label>
              <input
                type="text"
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder={vTexts.batchNumberPlaceholder}
                className="block w-full px-4 py-2.5 text-sm font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModalId(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmCompleted(activeModalId)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                Confirm & Log Vaccine
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

