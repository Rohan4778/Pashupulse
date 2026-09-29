import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Search,
  Table as TableIcon,
  LayoutGrid,
  ShieldAlert,
  Globe,
  Syringe,
  AlertTriangle,
  CheckCircle2,
  X,
  Radio,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { DistrictRiskHeatmapCard } from '../components/DistrictRiskHeatmapCard';
import { MaharashtraGeoMap } from '../components/MaharashtraGeoMap';
import { RiskLevel } from '../types/officer.types';
import {
  GIS_UI_STRINGS,
  localizeDistrictName,
  localizeQuarantineStatus,
  localizeRiskLevelBadge,
} from '../../../i18n/gisLocalizer';
import { localizeCondition } from '../../../i18n/clinicalLocalizer';


export const RiskMapPage: React.FC = () => {
  const { t, language } = useLanguage();
  const {
    riskZones,
    districtStats,
    vaccinationProgress,
    outbreakClusters,
    updateDistrictRisk,
    fetchOfficerData,
  } = useOfficerStore();

  const [selectedFilter, setSelectedFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [activeLayer, setActiveLayer] = useState<'epidemic' | 'vaccine' | 'vector'>('epidemic');
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  React.useEffect(() => {
    fetchOfficerData();
  }, [fetchOfficerData]);

  const rm = t.officerModule.riskMap;

  // Key KPI stats
  const totalDistricts = 36;
  const activeOutbreaks =
    outbreakClusters.length > 0
      ? outbreakClusters.length
      : riskZones.filter((z) => z.quarantineStatus === 'Active').length || 2;
  const highRiskDistricts = riskZones.filter((z) => z.riskLevel === 'high').length;
  const avgVaccination =
    vaccinationProgress.length > 0
      ? Math.round(
          vaccinationProgress.reduce((acc, curr) => acc + curr.coveragePercent, 0) /
            vaccinationProgress.length
        )
      : 88;

  // Filtered and searched zones
  const filteredZones = useMemo(() => {
    return riskZones.filter((z) => {
      const matchesFilter = selectedFilter === 'all' || z.riskLevel === selectedFilter;
      const localizedName = localizeDistrictName(z.district, language);
      const matchesSearch =
        !searchQuery.trim() ||
        z.district.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        localizedName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        z.dominantDisease.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [riskZones, selectedFilter, searchQuery, language]);

  const handleFocusDistrict = (districtName: string) => {
    setSelectedDistrict(districtName);
    const mapEl = document.getElementById('maharashtra-geo-map-container');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case 'high':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            {localizeRiskLevelBadge('high', language)}
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            {localizeRiskLevelBadge('medium', language)}
          </span>
        );
      case 'low':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {localizeRiskLevelBadge('low', language)}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header with Real-time Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {GIS_UI_STRINGS.pageTitle[language]}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              {GIS_UI_STRINGS.livePostGisFeed[language]}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {GIS_UI_STRINGS.pageSubtitle[language]}
          </p>
        </div>

        {selectedDistrict && (
          <div className="flex items-center gap-2 bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 px-3.5 py-1.5 rounded-xl text-xs font-bold text-teal-900 dark:text-teal-200 shadow-2xs">
            <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{GIS_UI_STRINGS.focusedOn[language]} {localizeDistrictName(selectedDistrict, language)}</span>
            <button
              type="button"
              onClick={() => setSelectedDistrict(null)}
              className="ml-1 p-0.5 rounded-md hover:bg-teal-200/60 dark:hover:bg-teal-800 text-teal-700 dark:text-teal-300"
              title={GIS_UI_STRINGS.clearFocus[language]}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* KPI Stats Row (4 Metric Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1614] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{GIS_UI_STRINGS.districtsMonitored[language]}</span>
            <Globe className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {totalDistricts} <span className="text-xs font-normal text-slate-400">/ 36</span>
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>{GIS_UI_STRINGS.boundaryActive[language]}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1614] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{GIS_UI_STRINGS.outbreakContainments[language]}</span>
            <ShieldAlert className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-600 dark:text-red-400">
            {activeOutbreaks} <span className="text-xs font-normal text-slate-400">{language === 'mr' ? 'क्षेत्रे' : language === 'hi' ? 'क्षेत्र' : 'Zones'}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
            {GIS_UI_STRINGS.containmentZonesSubtitle[language]}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1614] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{GIS_UI_STRINGS.highAlertSurveillance[language]}</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {highRiskDistricts} <span className="text-xs font-normal text-slate-400">{language === 'mr' ? 'जिल्हे' : language === 'hi' ? 'जिले' : 'Districts'}</span>
          </div>
          <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
            {GIS_UI_STRINGS.immediateTriage[language]}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1614] border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
            <span>{GIS_UI_STRINGS.avgVaccination[language]}</span>
            <Syringe className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl font-black text-teal-600 dark:text-teal-400">
            {avgVaccination}%
          </div>
          <div className="text-[11px] text-teal-600 dark:text-teal-400 font-medium">
            {GIS_UI_STRINGS.targetHerd[language]}
          </div>
        </div>
      </div>

      {/* Hero Visual Centerpiece: Real Leaflet Maharashtra GIS Map */}
      <div id="maharashtra-geo-map-container" className="w-full">
        <MaharashtraGeoMap
          riskZones={riskZones}
          districtStats={districtStats}
          vaccinationProgress={vaccinationProgress}
          outbreakClusters={outbreakClusters}
          activeFilter={selectedFilter}
          activeLayer={activeLayer}
          onLayerChange={setActiveLayer}
          onDistrictSelect={setSelectedDistrict}
          selectedDistrictName={selectedDistrict}
        />
      </div>

      {/* Surveillance Matrix & Risk Registry Section */}
      <div className="space-y-4 pt-2">
        {/* Filter and Search Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#0e1614] p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={GIS_UI_STRINGS.searchPlaceholder[language]}
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#16221e] border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Risk Level Filter Chips & View Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#16221e] p-1 rounded-xl">
              {(['all', 'high', 'medium', 'low'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedFilter(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize flex items-center gap-1.5 ${
                    selectedFilter === lvl
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lvl === 'high' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  {lvl === 'medium' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                  {lvl === 'low' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                  <span>
                    {lvl === 'all'
                      ? GIS_UI_STRINGS.allZones[language]
                      : lvl === 'high'
                      ? GIS_UI_STRINGS.highRisk[language]
                      : lvl === 'medium'
                      ? GIS_UI_STRINGS.underWatch[language]
                      : GIS_UI_STRINGS.normal[language]}
                  </span>
                </button>
              ))}
            </div>

            {/* View Mode Toggle: Table vs Cards */}
            <div className="flex items-center bg-slate-100 dark:bg-[#16221e] p-1 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
                title="Table Matrix View"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
                title="Card Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Section Heading & Counter */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
              {rm.districtMatrixTitle}
            </h3>
            <span className="text-xs text-slate-400 font-normal">
              {GIS_UI_STRINGS.zoneCount[language](filteredZones.length, riskZones.length)}
            </span>
          </div>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="bg-white dark:bg-[#0e1614] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-[#121c19] border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.district[language]}</th>
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.riskLevel[language]}</th>
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.riskScore[language]}</th>
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.activeCases[language]}</th>
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.dominantDisease[language]}</th>
                    <th className="py-3 px-4">{GIS_UI_STRINGS.tableHeaders.containmentStatus[language]}</th>
                    <th className="py-3 px-4 text-right">{GIS_UI_STRINGS.tableHeaders.actions[language]}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredZones.map((zone) => {
                    const isSelected =
                      selectedDistrict &&
                      zone.district.toLowerCase() === selectedDistrict.toLowerCase();
                    return (
                      <tr
                        key={zone.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-[#14201c] transition-colors ${
                          isSelected ? 'bg-teal-50/60 dark:bg-teal-950/30' : ''
                        }`}
                      >
                        {/* District Name with Badge */}
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                              {zone.district.substring(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <div className="font-bold">{localizeDistrictName(zone.district, language)}</div>
                              <div className="text-[10px] text-slate-400 font-normal">
                                ID: {zone.id}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Risk Level Badge */}
                        <td className="py-3 px-4">{getRiskBadge(zone.riskLevel)}</td>

                        {/* Risk Score Progress Bar */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2 max-w-[120px]">
                            <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  zone.riskScore >= 75
                                    ? 'bg-red-500'
                                    : zone.riskScore >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-500'
                                }`}
                                style={{ width: `${Math.min(100, zone.riskScore)}%` }}
                              />
                            </div>
                            <span className="font-mono font-bold text-[11px] text-slate-700 dark:text-slate-300">
                              {zone.riskScore}
                            </span>
                          </div>
                        </td>

                        {/* Active Cases */}
                        <td className="py-3 px-4 font-bold">
                          <span
                            className={
                              zone.activeCasesCount > 10
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-slate-700 dark:text-slate-300'
                            }
                          >
                            {zone.activeCasesCount}
                          </span>
                        </td>

                        {/* Dominant Disease */}
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 font-medium">
                            {localizeCondition(zone.dominantDisease, language) || (language === 'mr' ? 'नियमित पाळत' : language === 'hi' ? 'नियमित निगरानी' : 'Routine surveillance')}
                          </span>
                        </td>

                        {/* Containment Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`font-semibold ${
                              zone.quarantineStatus === 'Active'
                                ? 'text-red-600 dark:text-red-400'
                                : zone.quarantineStatus === 'Under Watch'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {localizeQuarantineStatus(zone.quarantineStatus, language)}
                          </span>
                        </td>

                        {/* Action: Focus on Map */}
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleFocusDistrict(zone.district)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/40 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 font-bold text-xs transition-colors border border-teal-200/60 dark:border-teal-800/60"
                          >
                            <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                            <span>{GIS_UI_STRINGS.viewOnMap[language]}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Card Grid View (Alternative structured layout) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredZones.map((zone) => (
              <div
                key={zone.id}
                className={`transition-all rounded-3xl ${
                  selectedDistrict &&
                  zone.district.toLowerCase() === selectedDistrict.toLowerCase()
                    ? 'ring-4 ring-teal-500 ring-offset-2'
                    : ''
                }`}
              >
                <DistrictRiskHeatmapCard
                  zone={zone}
                  onUpdateRisk={(id, lvl, quarantine) =>
                    updateDistrictRisk(id, lvl, quarantine)
                  }
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty Search State */}
        {filteredZones.length === 0 && (
          <div className="p-12 text-center bg-white dark:bg-[#0e1614] rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <Radio className="w-8 h-8 text-slate-400 mx-auto animate-pulse" />
            <div className="font-bold text-slate-700 dark:text-slate-300">
              No administrative zones match "{searchQuery}"
            </div>
            <p className="text-xs text-slate-400">
              Try searching by a different district name or clear the risk filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedFilter('all');
              }}
              className="px-4 py-1.5 rounded-xl bg-slate-900 text-white dark:bg-slate-800 text-xs font-bold hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
