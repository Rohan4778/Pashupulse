import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ClipboardList, ArrowRight, Stethoscope, Calendar } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useVetStore } from '../store/useVetStore';
import { CaseStatusBadge } from '../components/CaseStatusBadge';

export const CaseQueuePage: React.FC = () => {
  const { t } = useLanguage();
  const { cases, fetchVetData } = useVetStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const page = t.vetModule.cases;

  const filterTabs: { id: string; label: string }[] = [
    { id: 'all', label: page.filters.all },
    { id: 'pending', label: page.filters.pending },
    { id: 'under_review', label: page.filters.under_review },
    { id: 'resolved', label: page.filters.resolved },
    { id: 'escalated', label: page.filters.escalated },
  ];

  const filteredCases = cases.filter((c) => {
    const matchesFilter = selectedFilter === 'all' || c.status === selectedFilter;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      c.id.toLowerCase().includes(query) ||
      c.animalName.toLowerCase().includes(query) ||
      c.farmerName.toLowerCase().includes(query) ||
      c.village.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 space-y-3 shadow-2xs">
        {/* Search input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={page.searchPlaceholder}
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                selectedFilter === tab.id
                  ? 'bg-brand-deep text-white shadow-xs'
                  : 'bg-gray-100/80 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cases List */}
      {filteredCases.length > 0 ? (
        <div className="space-y-3">
          {filteredCases.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-brand-teal/40 transition-all group"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                {/* Top Pill with ID & Date */}
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-800 border border-gray-200">
                    #{item.id}
                  </span>
                  <CaseStatusBadge status={item.status} size="sm" />
                  <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.reportDate}</span>
                  </span>
                </div>

                {/* Animal & Farmer Name */}
                <div className="flex flex-wrap items-baseline gap-2">
                  <h3 className="font-extrabold text-base sm:text-lg text-gray-900 leading-snug">
                    {item.animalName}
                  </h3>
                  <span className="text-xs text-gray-500 capitalize">
                    ({item.animalType} • {item.breed})
                  </span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-700 font-semibold">
                    Farmer: {item.farmerName} ({item.village})
                  </span>
                </div>

                {/* Description snippet */}
                <p className="text-xs text-gray-600 line-clamp-1 italic">
                  "{item.description}"
                </p>
              </div>

              {/* Action: View Case File */}
              <div className="shrink-0 w-full sm:w-auto">
                <Link
                  to={`/vet/cases/${item.id}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-50 hover:bg-brand-deep text-brand-darkest hover:text-white font-bold text-xs sm:text-sm border border-teal-200 hover:border-transparent transition-all shadow-2xs"
                >
                  <Stethoscope className="w-4 h-4" />
                  <span>{page.viewDetails}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-darkest flex items-center justify-center mx-auto shadow-inner">
            <ClipboardList className="w-8 h-8 text-brand-medium" />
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

