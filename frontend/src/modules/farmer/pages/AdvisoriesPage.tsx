import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { AdvisoryCard } from '../components/AdvisoryCard';
import { advisoryIntelligenceApi, GeneratedAdvisory } from '../../../services/api/advisoryIntelligenceApi';
import { Sparkles, ShieldCheck, AlertCircle, BookOpen, ExternalLink, RefreshCw } from 'lucide-react';

export const AdvisoriesPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { advisories } = useFarmerStore();
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  // AI-Assisted Advisory state
  const [selectedCondition, setSelectedCondition] = useState<string>('FMD');
  const [aiAdvisory, setAiAdvisory] = useState<GeneratedAdvisory | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const page = t.farmerModule.advisories;

  const conditions = [
    { id: 'FMD', label: 'Foot & Mouth (FMD)' },
    { id: 'LSD', label: 'Lumpy Skin (LSD)' },
    { id: 'PPR', label: 'PPR (Goat Plague)' },
    { id: 'ORF', label: 'Orf (Scabby Mouth)' },
    { id: 'HS', label: 'Haemorrhagic Septicaemia (HS)' },
    { id: 'BQ', label: 'Black Quarter (BQ)' },
    { id: 'GENERAL_BIOSECURITY', label: 'General Biosecurity' },
  ];

  const fetchAiAdvisory = async (conditionKey: string) => {
    setAiLoading(true);
    try {
      const lang = language === 'mr' ? 'mr' : language === 'hi' ? 'hi' : 'en';
      const res = await advisoryIntelligenceApi.generateFarmerAdvisory({
        species: conditionKey === 'PPR' || conditionKey === 'ORF' ? 'goat' : 'cow',
        suspectedCondition: conditionKey,
        language: lang,
        district: 'Satara',
      });
      if (res.success && res.data) {
        setAiAdvisory(res.data);
      }
    } catch (e) {
      console.error('Failed to load AI advisory:', e);
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiAdvisory(selectedCondition);
  }, [selectedCondition, language]);

  const filterOptions = [
    { id: 'all', label: 'All Advisories' },
    { id: 'urgent', label: page.severity.urgent },
    { id: 'high', label: page.severity.high },
    { id: 'normal', label: page.severity.normal },
    { id: 'info', label: page.severity.info },
  ];

  const filteredAdvisories = advisories.filter((adv) => {
    if (selectedSeverity === 'all') return true;
    return adv.severity === selectedSeverity;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* AI-Assisted Grounded Advisory Card */}
      <div className="bg-gradient-to-br from-teal-900 via-slate-900 to-teal-950 rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-teal-700/50 space-y-5 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-teal-800/60 pb-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider border border-teal-400/30">
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>AI-Assisted Guidance • RAG Grounded</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white">
              {aiAdvisory ? aiAdvisory.title : 'Official Veterinary Guidelines'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-teal-950/80 text-teal-300 border border-teal-700/50 font-mono">
              Mode: LOCAL_GROUNDED
            </span>
            <button
              onClick={() => fetchAiAdvisory(selectedCondition)}
              disabled={aiLoading}
              className="p-2 rounded-xl bg-teal-800/40 hover:bg-teal-700/60 text-teal-200 transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${aiLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Condition Selector Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar relative z-10">
          {conditions.map((cond) => (
            <button
              key={cond.id}
              onClick={() => setSelectedCondition(cond.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                selectedCondition === cond.id
                  ? 'bg-teal-400 text-slate-950 shadow-md shadow-teal-400/20 scale-105'
                  : 'bg-white/10 text-teal-100 hover:bg-white/15 border border-teal-600/30'
              }`}
            >
              {cond.label}
            </button>
          ))}
        </div>

        {/* Advisory Content */}
        {aiLoading ? (
          <div className="py-8 text-center text-teal-200/70 text-sm animate-pulse">
            Retrieving verified evidence from DAHD / NADCP protocols...
          </div>
        ) : aiAdvisory ? (
          <div className="space-y-4 relative z-10">
            <p className="text-xs sm:text-sm text-teal-100 leading-relaxed bg-black/20 p-4 rounded-2xl border border-teal-800/40">
              {aiAdvisory.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Immediate Actions */}
              <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-300 tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Immediate Actions</span>
                </div>
                <ul className="space-y-1.5 text-xs text-emerald-100">
                  {aiAdvisory.immediateActions.map((act, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prevention & Biosecurity */}
              <div className="bg-teal-950/30 border border-teal-500/30 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-teal-300 tracking-wider">
                  <BookOpen className="w-4 h-4 text-teal-400" />
                  <span>Prevention & Biosecurity</span>
                </div>
                <ul className="space-y-1.5 text-xs text-teal-100">
                  {aiAdvisory.preventionActions.map((act, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-teal-400 font-bold">•</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Escalation & When to Call Vet */}
            {aiAdvisory.escalationMessage && (
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs flex items-start gap-2.5 font-semibold">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{aiAdvisory.escalationMessage}</span>
              </div>
            )}

            {/* Source Citations */}
            {aiAdvisory.sources && aiAdvisory.sources.length > 0 && (
              <div className="pt-2 border-t border-teal-800/40 flex flex-wrap items-center gap-2 text-[11px] text-teal-300/80">
                <span className="font-bold">Verified Citations:</span>
                {aiAdvisory.sources.map((s, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-teal-950/70 border border-teal-700/40 text-teal-200 font-medium"
                    title={s.citation}
                  >
                    <span>{s.organization}</span>
                    {s.url && <ExternalLink className="w-2.5 h-2.5 opacity-60" />}
                  </span>
                ))}
              </div>
            )}

            {/* Mandatory Safety Disclaimer */}
            <div className="text-[11px] text-center text-teal-300/60 italic pt-1">
              ⚠️ {aiAdvisory.disclaimer}
            </div>
          </div>
        ) : null}
      </div>

      {/* Broadcast Bulletins Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Official Broadcast Bulletins
          </h2>
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filterOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedSeverity(opt.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                selectedSeverity === opt.id
                  ? 'bg-brand-deep text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Advisories List */}
        <div className="space-y-4">
          {filteredAdvisories.map((advisory) => (
            <AdvisoryCard key={advisory.id} advisory={advisory} />
          ))}
        </div>
      </div>
    </div>
  );
};

