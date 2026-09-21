import React, { useState } from 'react';
import { Search, ClipboardList, Eye } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { SurveillanceCaseStatus, SharedCase } from '../types/officer.types';
import { MAHARASHTRA_DISTRICTS } from '../../../shared/constants/maharashtraDistricts';

export const CaseOversightPage: React.FC = () => {
  const { t } = useLanguage();
  const { cases, fetchOfficerData } = useOfficerStore();

  React.useEffect(() => {
    fetchOfficerData();
  }, [fetchOfficerData]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [activeModalCase, setActiveModalCase] = useState<SharedCase | null>(null);

  const page = t.officerModule.cases;

  const districts: { id: string; label: string }[] = [
    { id: 'all', label: page.filters.allDistricts },
    ...MAHARASHTRA_DISTRICTS.map((d) => ({ id: d, label: d })),
  ];

  const statuses: { id: string; label: string }[] = [
    { id: 'all', label: page.filters.allStatuses },
    { id: 'pending', label: 'Pending Triage' },
    { id: 'under_review', label: 'Under Review' },
    { id: 'resolved', label: 'Resolved' },
    { id: 'escalated', label: 'Escalated' },
  ];

  const filteredCases = cases.filter((c) => {
    const matchesDistrict = selectedDistrict === 'all' || c.district === selectedDistrict;
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      c.id.toLowerCase().includes(query) ||
      c.animalName.toLowerCase().includes(query) ||
      c.district.toLowerCase().includes(query) ||
      c.species.toLowerCase().includes(query) ||
      (c.assignedVetName && c.assignedVetName.toLowerCase().includes(query));

    return matchesDistrict && matchesStatus && matchesSearch;
  });

  const statusBadge = (status: SurveillanceCaseStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'under_review':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'resolved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'escalated':
        return 'bg-red-50 text-red-800 border-red-300 animate-pulse';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 sm:p-5 shadow-2xs space-y-3.5">
        {/* Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={page.searchPlaceholder}
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none transition-all font-medium"
          />
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* District Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
              Filter by District
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="block w-full px-3 py-2 text-xs font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">
              Filter by Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="block w-full px-3 py-2 text-xs font-bold text-gray-800 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
            >
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Case Table / Card Feed */}
      {filteredCases.length > 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-[11px] uppercase font-bold text-gray-500 tracking-wider">
                  <th className="py-3.5 px-4 sm:px-6">{page.columns.caseId}</th>
                  <th className="py-3.5 px-4">{page.columns.animalType}</th>
                  <th className="py-3.5 px-4">{page.columns.district}</th>
                  <th className="py-3.5 px-4">{page.columns.status}</th>
                  <th className="py-3.5 px-4">{page.columns.assignedVet}</th>
                  <th className="py-3.5 px-4">{page.columns.date}</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">{page.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {filteredCases.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-gray-900">
                      #{item.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{item.animalName}</div>
                      <div className="text-[11px] text-gray-500 capitalize">
                        {item.species} • {item.breed}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-gray-800">{item.district}</span>
                      <span className="text-gray-400 block text-[11px]">
                        {item.village}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                          item.status
                        )}`}
                      >
                        {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-700">
                      {item.assignedVetName || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-gray-500">{item.reportDate}</td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <button
                        type="button"
                        onClick={() => setActiveModalCase(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-900 text-slate-700 hover:text-white font-bold text-xs transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{page.viewDetails}</span>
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
            <ClipboardList className="w-8 h-8 text-slate-500" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{page.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{page.emptyDesc}</p>
          </div>
        </div>
      )}

      {/* Case Inspector Modal */}
      {activeModalCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold bg-slate-100 px-2 py-0.5 rounded-md text-gray-800">
                  #{activeModalCase.id}
                </span>
                <h3 className="font-extrabold text-base text-gray-900">
                  {activeModalCase.animalName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalCase(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">District</span>
                  <span className="font-bold text-gray-900">{activeModalCase.district} ({activeModalCase.village})</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Farmer</span>
                  <span className="font-bold text-gray-900">{activeModalCase.farmerName} ({activeModalCase.farmerMobile})</span>
                </div>
              </div>

              <div className="p-3 bg-red-50/70 rounded-2xl border border-red-100 space-y-1">
                <span className="text-red-800 font-bold uppercase text-[10px] block">Reported Symptoms & Notes</span>
                <p className="text-xs text-red-950 italic font-medium">"{activeModalCase.description}"</p>
              </div>

              {activeModalCase.assignedVetName && (
                <div className="p-3 bg-teal-50/70 rounded-2xl border border-teal-100 space-y-0.5">
                  <span className="text-teal-800 font-bold uppercase text-[10px] block">Attending Veterinary Officer</span>
                  <span className="font-bold text-teal-950 text-xs">{activeModalCase.assignedVetName}</span>
                </div>
              )}

              {activeModalCase.resolutionNotes && (
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-0.5">
                  <span className="text-emerald-800 font-bold uppercase text-[10px] block">Clinical Resolution</span>
                  <span className="text-xs text-emerald-950 font-medium">{activeModalCase.resolutionNotes}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModalCase(null)}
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

