import React from 'react';
import { Globe2, HeartPulse, Stethoscope, TreePine, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useOfficerStore } from '../store/useOfficerStore';
import { OneHealthPanelCard } from '../components/OneHealthPanelCard';

export const OneHealthPage: React.FC = () => {
  const { t } = useLanguage();
  const { oneHealthMetrics } = useOfficerStore();

  const oh = t.officerModule.oneHealth;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {oh.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{oh.subtitle}</p>
      </div>

      {/* Tri-Pillar Concept Hero Card */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-teal-800/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-teal-300 border border-white/15">
              <Globe2 className="w-3.5 h-3.5 text-teal-300" />
              <span>WHO / WOAH / UNEP One-Health Framework</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Tri-Agency Zoonotic & Vector Surveillance Network
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/80 leading-relaxed font-medium">
              Synchronizing data across Animal Husbandry, Public Health Directorate (IDSP), and State Pollution & Meteorology Wings for early spillover containment.
            </p>
          </div>

          <div className="bg-white/10 p-4 rounded-2xl border border-white/15 text-xs font-mono space-y-1.5 shrink-0">
            <div className="text-teal-300 font-bold uppercase text-[10px] tracking-wider">Inter-Agency Bridge</div>
            <div className="text-white font-bold flex items-center gap-1.5">
              <span>Animal</span>
              <span className="text-teal-400">↔</span>
              <span>Human</span>
              <span className="text-teal-400">↔</span>
              <span>Environment</span>
            </div>
            <div className="text-emerald-400 font-bold flex items-center gap-1.5 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Active Real-Time Bridge</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {oneHealthMetrics.map((metric) => (
          <OneHealthPanelCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Inter-Agency Protocol Workflow */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-teal-600" />
          <span>Standard Operating Protocols for Zoonotic Spillovers</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100 space-y-2">
            <div className="font-extrabold text-sm text-teal-950 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-teal-700" />
              <span>1. Veterinary Triage</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Field veterinary staff flag potential zoonoses (Brucellosis, Anthrax, Rabies, Avian Influenza) with automatic IDSP notification tags.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-red-50/60 border border-red-100 space-y-2">
            <div className="font-extrabold text-sm text-red-950 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-red-700" />
              <span>2. Human Health Interlock</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              District Epidemiologist and Primary Health Centers (PHCs) receive proximity alerts to test in-contact dairy farmers and handlers.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-2">
            <div className="font-extrabold text-sm text-emerald-950 flex items-center gap-2">
              <TreePine className="w-4 h-4 text-emerald-700" />
              <span>3. Environmental Sanitization</span>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Water body disinfection, pasture quarantine, and vector abatement teams deployed to interrupt transmission cycles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

