import React, { useState } from 'react';
import { Search, FlaskConical, FileText } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { SharedLabSample } from '../types/officer.types';

export const LabTrackingPage: React.FC = () => {
  const { t } = useLanguage();
  const { labSamples } = useOfficerStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [activeModalSample, setActiveModalSample] = useState<SharedLabSample | null>(null);

  const lp = t.officerModule.labs;

  const statusesList: { id: string; label: string }[] = [
    { id: 'all', label: 'All Statuses' },
    { id: 'collected', label: lp.statuses.collected },
    { id: 'in_transit', label: lp.statuses.in_transit },
    { id: 'analyzing', label: lp.statuses.analyzing },
    { id: 'completed', label: lp.statuses.completed },
  ];

  const filteredSamples = labSamples.filter((s) => {
    const matchesStatus = selectedStatus === 'all' || s.status === selectedStatus;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      s.id.toLowerCase().includes(query) ||
      s.animalName.toLowerCase().includes(query) ||
      s.district.toLowerCase().includes(query) ||
      s.destinationLab.toLowerCase().includes(query) ||
      s.sampleType.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const statusBadge = (status: SharedLabSample['status']) => {
    switch (status) {
      case 'collected':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'in_transit':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'analyzing':
        return 'bg-purple-50 text-purple-800 border-purple-300 animate-pulse';
      case 'completed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {lp.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{lp.subtitle}</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 sm:p-5 shadow-2xs space-y-3.5">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lp.searchPlaceholder}
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none transition-all font-medium"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {statusesList.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStatus(s.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                selectedStatus === s.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Samples Table */}
      {filteredSamples.length > 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 tracking-wider">
                  <th className="py-3.5 px-6">{lp.columns.sampleId}</th>
                  <th className="py-3.5 px-4">{lp.columns.animal}</th>
                  <th className="py-3.5 px-4">District</th>
                  <th className="py-3.5 px-4">{lp.columns.collectionDate}</th>
                  <th className="py-3.5 px-4">{lp.columns.labStatus}</th>
                  <th className="py-3.5 px-4">{lp.columns.destinationLab}</th>
                  <th className="py-3.5 px-6 text-right">{lp.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredSamples.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-bold text-gray-900">
                      <div className="flex items-center gap-2">
                        <FlaskConical className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                        <span>{item.id}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{item.animalName}</div>
                      <div className="text-[11px] text-teal-800 font-semibold">{item.sampleType}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-800">
                      {item.district}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">{item.collectionDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                          item.status
                        )}`}
                      >
                        {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 max-w-[200px] truncate">
                      {item.destinationLab}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveModalSample(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-900 text-slate-700 hover:text-white font-bold text-xs transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View Result</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto shadow-inner">
            <FlaskConical className="w-8 h-8 text-slate-500" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{lp.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{lp.emptyDesc}</p>
          </div>
        </div>
      )}

      {/* Lab Report Modal */}
      {activeModalSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md border border-teal-200">
                  {activeModalSample.id}
                </span>
                <h3 className="font-extrabold text-base text-gray-900">
                  Laboratory Diagnostic File
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalSample(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Animal Patient</span>
                  <span className="font-bold text-gray-900">{activeModalSample.animalName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Specimen Type</span>
                  <span className="font-bold text-gray-900">{activeModalSample.sampleType}</span>
                </div>
              </div>

              <div className="p-3 bg-teal-50/70 rounded-2xl border border-teal-100 space-y-1">
                <span className="text-teal-800 font-bold uppercase text-[10px] block">Assigned Reference Lab</span>
                <span className="font-extrabold text-teal-950 text-xs">{activeModalSample.destinationLab}</span>
              </div>

              {activeModalSample.resultSummary && (
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                  <span className="text-emerald-800 font-bold uppercase text-[10px] block">Validated Diagnostic Result</span>
                  <p className="text-xs text-emerald-950 font-bold leading-relaxed flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{activeModalSample.resultSummary}</span>
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModalSample(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
              >
                Close File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

