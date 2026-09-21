import React, { useState } from 'react';
import { Megaphone, CheckCircle2, Calendar, Send, Globe, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useOfficerStore } from '../store/useOfficerStore';
import { DistrictName, SharedAdvisory } from '../types/officer.types';
import { MAHARASHTRA_DISTRICTS } from '../../../shared/constants/maharashtraDistricts';
import { advisoryIntelligenceApi } from '../../../services/api/advisoryIntelligenceApi';

export const AdvisoryManagementPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { advisories, addAdvisory, toggleAdvisoryActive, fetchOfficerData } = useOfficerStore();

  React.useEffect(() => {
    fetchOfficerData();
  }, [fetchOfficerData]);

  const adv = t.officerModule.advisories;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SharedAdvisory['category']>('Disease Outbreak');
  const [district, setDistrict] = useState<DistrictName | 'All Districts'>('All Districts');
  const [severity, setSeverity] = useState<SharedAdvisory['severity']>('high');
  const [content, setContent] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [draftingAi, setDraftingAi] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const handleGenerateAiDraft = async () => {
    setDraftingAi(true);
    setAiNotice(null);
    try {
      const targetDist = district === 'All Districts' ? 'Satara' : district;
      const res = await advisoryIntelligenceApi.generateOfficerAdvisory(targetDist, 'en');
      if (res.success && res.data) {
        const d = res.data;
        setTitle(d.title);
        setCategory('Disease Outbreak');
        setSeverity(d.riskLevel === 'HIGH' || d.riskLevel === 'CRITICAL' ? 'high' : 'normal');

        let draftText = `${d.summary}\n\n`;
        if (d.immediateActions && d.immediateActions.length > 0) {
          draftText += `RECOMMENDED SURVEILLANCE ACTIONS:\n${d.immediateActions.map((a: string) => `• ${a}`).join('\n')}\n\n`;
        }
        if (d.preventionActions && d.preventionActions.length > 0) {
          draftText += `BIOSECURITY & PREVENTION MEASURES:\n${d.preventionActions.map((a: string) => `• ${a}`).join('\n')}\n\n`;
        }
        if (d.zoneStatusNotice) {
          draftText += `[SURVEILLANCE ZONES]: ${d.zoneStatusNotice} (${d.containmentRadiusKm ?? 3} km inner / ${d.surveillanceRadiusKm ?? 10} km outer buffer). Note: Distances are non-statutory planning defaults and require on-ground physical confirmation by local veterinary officers.\n\n`;
        }
        draftText += `[SURVEILLANCE GUIDANCE]: ${d.disclaimer}`;
        setContent(draftText);
        setAiNotice(`AI surveillance draft generated for ${targetDist} using illustrative planning zones. Please review and verify on-ground before broadcasting.`);
      }
    } catch (err) {
      console.error('Failed to generate AI advisory draft:', err);
    } finally {
      setDraftingAi(false);
    }
  };

  const categories: SharedAdvisory['category'][] = [
    'Disease Outbreak',
    'Vaccination Drive',
    'Heat Stress',
    'Biosecurity',
    'Seasonal Care',
  ];

  const districts: (DistrictName | 'All Districts')[] = [
    'All Districts',
    ...MAHARASHTRA_DISTRICTS,
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    addAdvisory({
      title: title.trim(),
      category,
      district,
      content: content.trim(),
      severity,
      issuedBy: user?.name ? `${user.name} (Joint Director)` : 'Directorate of Animal Husbandry',
    });

    setSuccessMsg(adv.successMsg);
    setTitle('');
    setContent('');
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const severityBadge = (s: SharedAdvisory['severity']) => {
    switch (s) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'normal':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'info':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {adv.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{adv.subtitle}</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Advisory Broadcast Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold">
                <Megaphone className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-gray-900">
                  {adv.createTitle}
                </h3>
                <p className="text-xs text-gray-500">
                  Broadcasted instantly to Farmer and Veterinarian field applications
                </p>
              </div>
            </div>

            {/* AI Assistant Button */}
            <button
              type="button"
              onClick={handleGenerateAiDraft}
              disabled={draftingAi}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-teal-700 to-slate-900 hover:from-teal-600 hover:to-slate-800 text-white text-xs font-bold shadow-sm transition-all shrink-0 border border-teal-500/30"
            >
              <Sparkles className={`w-4 h-4 text-brand-mint ${draftingAi ? 'animate-spin' : ''}`} />
              <span>{draftingAi ? 'Drafting RAG Guidance...' : 'Draft AI Advisory'}</span>
            </button>
          </div>

          {aiNotice && (
            <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{aiNotice}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Title */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {adv.titleField} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={adv.titlePlaceholder}
                className="block w-full px-4 py-2.5 text-sm font-semibold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {adv.categoryField}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SharedAdvisory['category'])}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none font-semibold"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Target District */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {adv.districtField}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as DistrictName | 'All Districts')}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none font-semibold"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority / Severity */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {adv.severityField}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['urgent', 'high', 'normal', 'info'] as const).map((sev) => (
                  <button
                    type="button"
                    key={sev}
                    onClick={() => setSeverity(sev)}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold uppercase transition-all ${
                      severity === sev
                        ? sev === 'urgent'
                          ? 'bg-red-600 text-white border-red-600 shadow-xs'
                          : sev === 'high'
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                          : sev === 'normal'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {/* Content / Guidelines */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {adv.contentField} <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={adv.contentPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              className="py-3 px-6 rounded-2xl bg-slate-900 hover:bg-black text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all active:scale-98"
            >
              <Send className="w-4 h-4 text-amber-400" />
              <span>{adv.publishBtn}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Broadcasted Advisories Feed */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <Globe className="w-5 h-5 text-teal-600" />
          <span>{adv.activeAdvisoriesTitle}</span>
        </h3>

        <div className="space-y-3">
          {advisories.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-3xl border-2 p-5 sm:p-6 shadow-sm space-y-3 transition-all ${
                item.active ? 'border-gray-200/90' : 'border-gray-200 opacity-60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-800">
                    #{item.id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase border ${severityBadge(
                      item.severity
                    )}`}
                  >
                    {item.severity}
                  </span>
                  <span className="text-xs font-bold text-teal-900 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
                    {item.category}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{item.publishedDate}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleAdvisoryActive(item.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
                      item.active
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {item.active ? 'Active on Feed' : 'Archived'}
                  </button>
                </div>
              </div>

              <h4 className="font-extrabold text-base text-gray-900">
                {item.title}
              </h4>

              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                {item.content}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 pt-1">
                <span>Target Area: <strong>{item.district}</strong></span>
                <span>Issued by: <strong>{item.issuedBy}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

