import React, { useState } from 'react';
import { Compass, Radio, SlidersHorizontal, Activity, Syringe, Bug, Info } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { DistrictRiskHeatmapCard } from '../components/DistrictRiskHeatmapCard';

export const RiskMapPage: React.FC = () => {
  const { t } = useLanguage();
  const { riskZones, updateDistrictRisk, fetchOfficerData } = useOfficerStore();
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [activeLayer, setActiveLayer] = useState<'epidemic' | 'vaccine' | 'vector'>('epidemic');

  React.useEffect(() => {
    fetchOfficerData();
  }, [fetchOfficerData]);

  const rm = t.officerModule.riskMap;

  const filteredZones = riskZones.filter((z) => {
    if (selectedFilter === 'all') return true;
    return z.riskLevel === selectedFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {rm.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{rm.subtitle}</p>
      </div>

      {/* GIS Geographic Map Canvas */}
      <div className="bg-slate-950 rounded-3xl p-6 text-white shadow-xl border border-slate-800 space-y-4 relative overflow-hidden">
        {/* Background Grid */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, #38bdf8 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Top Floating Map Controls */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Compass className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <span>{rm.mapCanvasTitle}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  WGS84 TELEMETRY
                </span>
              </h3>
              <p className="text-xs text-slate-400">{rm.mapCanvasSubtitle}</p>
            </div>
          </div>

          {/* Layer Selector Chips */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setActiveLayer('epidemic')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                activeLayer === 'epidemic'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Outbreak Heatmap</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLayer('vaccine')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                activeLayer === 'vaccine'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Syringe className="w-3.5 h-3.5" />
              <span>Ring Vaccine Density</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLayer('vector')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                activeLayer === 'vector'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bug className="w-3.5 h-3.5" />
              <span>Vector Index</span>
            </button>
          </div>
        </div>

        {/* Interactive GIS Simulated Vector Matrix */}
        <div className="relative z-10 min-h-[300px] sm:min-h-[340px] flex flex-col justify-between py-2">
          {/* Schematic Regional Nodes - Scrollable grid for all 36 districts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 my-auto max-h-[380px] sm:max-h-[420px] overflow-y-auto pr-1">
            {riskZones.map((zone) => (
              <div
                key={zone.id}
                className={`p-3.5 rounded-2xl border backdrop-blur-md transition-all flex flex-col justify-between gap-3 ${
                  zone.riskLevel === 'high'
                    ? 'bg-red-950/60 border-red-500/60 text-red-200 ring-2 ring-red-500/20'
                    : zone.riskLevel === 'medium'
                    ? 'bg-amber-950/60 border-amber-500/60 text-amber-200'
                    : 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="font-extrabold text-white">{zone.district}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-black/40">
                      {zone.riskScore}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 truncate">
                    {zone.dominantDisease}
                  </div>
                </div>

                <div className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      zone.riskLevel === 'high'
                        ? 'bg-red-500 animate-ping'
                        : zone.riskLevel === 'medium'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                  />
                  <span>{zone.quarantineStatus}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom GIS status footer */}
          <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <Radio className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              <span>Layer: {activeLayer.toUpperCase()} STREAM • Lat: 18.5204° N, Lon: 73.8567° E</span>
            </span>
            <span className="text-[11px] text-amber-300 font-semibold bg-amber-950/40 px-3 py-1 rounded-xl border border-amber-800/50 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{rm.mapGisNotice}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs for Risk Classification */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
            Filter Surveillance Matrix:
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['all', 'high', 'medium', 'low'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedFilter(lvl)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all capitalize flex items-center gap-1.5 ${
                selectedFilter === lvl
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {lvl === 'high' && <span className="w-2 h-2 rounded-full bg-red-500" />}
              {lvl === 'medium' && <span className="w-2 h-2 rounded-full bg-amber-500" />}
              {lvl === 'low' && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
              <span>
                {lvl === 'all'
                  ? 'All Zones'
                  : lvl === 'high'
                  ? 'High Risk'
                  : lvl === 'medium'
                  ? 'Under Watch'
                  : 'Normal'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* District Matrix Cards Grid */}
      <div className="space-y-3">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900">
          {rm.districtMatrixTitle}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredZones.map((zone) => (
            <DistrictRiskHeatmapCard
              key={zone.id}
              zone={zone}
              onUpdateRisk={(id, lvl, quarantine) =>
                updateDistrictRisk(id, lvl, quarantine)
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};
