import React, { useState, useEffect } from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, Stethoscope, ShieldAlert, Cpu, BookOpen, RefreshCw } from 'lucide-react';
import { AISuggestion } from '../types/vet.types';
import { useLanguage } from '../../../i18n/LanguageContext';
import { advisoryIntelligenceApi, GeneratedAdvisory } from '../../../services/api/advisoryIntelligenceApi';
import {
  localizeCondition,
  localizeReason,
  localizeCheck,
  localizeAction,
  localizeZoonotic,
  localizeDisclaimer,
  localizeLikelihood,
} from '../../../i18n/clinicalLocalizer';

interface AISuggestionPanelProps {
  suggestion?: AISuggestion;
  caseId?: string;
}

export const AISuggestionPanel: React.FC<AISuggestionPanelProps> = ({ suggestion, caseId }) => {
  const { t, language } = useLanguage();
  const cd = t.vetModule.caseDetails;

  const [activeTab, setActiveTab] = useState<'triage' | 'rag'>('triage');
  const [ragSummary, setRagSummary] = useState<GeneratedAdvisory | null>(null);
  const [ragLoading, setRagLoading] = useState<boolean>(false);

  const fetchRagSummary = async () => {
    if (!caseId) return;
    setRagLoading(true);
    try {
      const res = await advisoryIntelligenceApi.generateVetSummary(caseId, language);
      if (res.success && res.data) {
        setRagSummary(res.data);
      }
    } catch (e) {
      console.error('Failed to load RAG clinical summary:', e);
    } finally {
      setRagLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'rag' && caseId) {
      fetchRagSummary();
    }
  }, [activeTab, caseId, language]);

  if (!suggestion && !caseId) {
    return (
      <div className="bg-white rounded-3xl border border-gray-200/90 p-5 text-center text-xs text-gray-500 space-y-2">
        <Cpu className="w-6 h-6 text-brand-teal mx-auto opacity-40" />
        <p>
          {language === 'mr'
            ? 'या केससाठी अद्याप स्वयंचलित AI विभेदक ट्रायज तयार केलेले नाही.'
            : language === 'hi'
            ? 'इस केस हेतु अभी तक स्वचालित AI ट्राइएज उत्पन्न नहीं हुआ है।'
            : 'No automated AI differential triage generated for this case yet.'}
        </p>
      </div>
    );
  }

  const likelihoodBadge = (likelihood: 'High' | 'Moderate' | 'Low' | string) => {
    const l = likelihood.toLowerCase();
    switch (l) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'moderate':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'low':
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const isGeminiAi =
    suggestion?.assessmentSource === 'AI_GEMINI' ||
    suggestion?.assessmentSource === 'GEMINI' ||
    suggestion?.aiProvider === 'GEMINI' ||
    suggestion?.aiProvider === 'GOOGLE_GEMINI';
  const aiModel = suggestion?.aiModel || (isGeminiAi ? 'gemini-3.5-flash-lite' : 'deterministic-rules-v1.0');

  const matchLabel = language === 'mr' ? 'शक्यता' : language === 'hi' ? 'संभावना' : 'Match';
  const confidenceLabel = language === 'mr' ? 'विश्वासार्हता' : language === 'hi' ? 'विश्वसनीयता' : 'Confidence';

  return (
    <div className="bg-gradient-to-br from-teal-950 via-slate-900 to-brand-darkest rounded-3xl p-5 sm:p-6 text-white shadow-xl shadow-teal-950/20 border border-teal-800/40 space-y-5 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 relative z-10 border-b border-teal-800/60 pb-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 text-brand-mint text-[10px] font-extrabold uppercase tracking-wider border border-teal-400/30">
              <Sparkles className="w-3 h-3 text-brand-mint" />
              <span>
                {language === 'mr'
                  ? 'AI निर्णय सहाय्यक'
                  : language === 'hi'
                  ? 'AI निर्णय सहायक'
                  : 'AI Decision Support'}
              </span>
            </div>
            {isGeminiAi ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Gemini AI ({aiModel})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold border border-slate-700">
                {language === 'mr'
                  ? 'नियम-आधारित पर्यायी मूल्यमापन'
                  : language === 'hi'
                  ? 'नियम-आधारित वैकल्पिक मूल्यांकन'
                  : 'Deterministic Rule Fallback'}
              </span>
            )}
            {suggestion?.confidence && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800 text-teal-300 border border-teal-800/50">
                {localizeLikelihood(suggestion.confidence, language)} {confidenceLabel}
              </span>
            )}
          </div>
          <h3 className="font-extrabold text-base sm:text-lg text-white">
            {cd.aiPanelTitle}
          </h3>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-teal-800/60">
          <button
            type="button"
            onClick={() => setActiveTab('triage')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              activeTab === 'triage'
                ? 'bg-teal-500 text-slate-950 shadow-xs'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            {language === 'mr' ? 'ट्रायज इंजिन' : language === 'hi' ? 'ट्राइएज इंजन' : 'Triage Engine'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rag')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              activeTab === 'rag'
                ? 'bg-teal-500 text-slate-950 shadow-xs'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            {language === 'mr' ? 'RAG सारांश' : language === 'hi' ? 'RAG सारांश' : 'RAG Summary'}
          </button>
        </div>
      </div>

      {/* TAB 1: TRIAGE (GEMINI OR DETERMINISTIC FALLBACK) */}
      {activeTab === 'triage' && suggestion && (
        <div className="space-y-5 relative z-10">
          {/* Zoonotic Warning Banner if present */}
          {suggestion.zoonoticWarning && (
            <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs flex items-start gap-2.5 leading-relaxed font-semibold">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{localizeZoonotic(suggestion.zoonoticWarning, language)}</span>
            </div>
          )}

          {/* AI Clinical Reasoning / Overall Assessment if present */}
          {(suggestion.overallAssessment || suggestion.reasoning) && (
            <div className="p-3.5 rounded-2xl bg-teal-950/60 border border-teal-500/30 text-teal-100 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-brand-mint font-bold text-[11px] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-brand-mint" />
                <span>
                  {language === 'mr'
                    ? 'क्लिनिकल विभेदक कारणमीमांसा'
                    : language === 'hi'
                    ? 'नैदानिक विभेदक तर्क'
                    : 'Clinical Differential Rationale'}
                </span>
              </div>
              {suggestion.overallAssessment && (
                <p className="font-medium text-white leading-relaxed">
                  {localizeReason(suggestion.overallAssessment, language, aiModel)}
                </p>
              )}
              {suggestion.reasoning && suggestion.reasoning !== suggestion.overallAssessment && (
                <p className="text-gray-300 text-[11px] leading-relaxed">
                  {localizeReason(suggestion.reasoning, language, aiModel)}
                </p>
              )}
            </div>
          )}

          {/* Suspected Conditions */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-teal-200 uppercase tracking-wider flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-brand-mint" />
              <span>{cd.suspectedConditionsTitle}</span>
            </div>

            <div className="space-y-2">
              {suggestion.suspectedConditions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-teal-400/30 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs sm:text-sm text-white">
                      {localizeCondition(item.condition, language)}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${likelihoodBadge(
                        item.likelihood
                      )}`}
                    >
                      {localizeLikelihood(item.likelihood, language)} {matchLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    {localizeReason(item.reason, language, aiModel)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Checks */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-teal-200 uppercase tracking-wider">
              {cd.recommendedChecksTitle}
            </div>
            <ul className="space-y-1.5">
              {suggestion.recommendedChecks.map((check, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-emerald-100 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/40"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-mint shrink-0 mt-0.5" />
                  <span>{localizeCheck(check, language)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Suggested Actions */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-teal-200 uppercase tracking-wider">
              {cd.suggestedActionsTitle}
            </div>
            <ul className="space-y-1.5">
              {suggestion.suggestedActions.map((action, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-blue-100 bg-blue-950/40 p-2.5 rounded-xl border border-blue-800/40"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-blue-300 shrink-0 mt-0.5" />
                  <span>{localizeAction(action, language)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mandatory Statutory Disclaimer */}
          <div className="text-[10px] text-teal-300/70 italic text-center pt-2 border-t border-teal-800/30">
            ⚠️ {localizeDisclaimer(suggestion.disclaimer, language)}
          </div>
        </div>
      )}

      {/* TAB 2: RAG CLINICAL SUMMARY */}
      {activeTab === 'rag' && (
        <div className="space-y-4 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-300">
              <BookOpen className="w-3.5 h-3.5 text-brand-mint" />
              <span>
                {language === 'mr'
                  ? 'प्रमाणित क्लिनिकल मार्गदर्शन'
                  : language === 'hi'
                  ? 'प्रमाणित नैदानिक मार्गदर्शन'
                  : 'Grounded Clinical Guidance'}
              </span>
            </div>
            <button
              onClick={fetchRagSummary}
              disabled={ragLoading}
              className="text-[11px] text-teal-300 hover:text-white flex items-center gap-1 bg-white/5 px-2 py-1 rounded-lg"
            >
              <RefreshCw className={`w-3 h-3 ${ragLoading ? 'animate-spin' : ''}`} />
              <span>
                {language === 'mr' ? 'अद्यतन करा' : language === 'hi' ? 'अपडेट करें' : 'Update'}
              </span>
            </button>
          </div>

          {ragLoading ? (
            <div className="py-6 text-center text-xs text-teal-200/70 animate-pulse">
              {language === 'mr'
                ? `केस ${caseId} साठी RAG क्लिनिकल माहिती गोळा करत आहे...`
                : language === 'hi'
                ? `केस ${caseId} हेतु RAG क्लिनिकल जानकारी एकत्र की जा रही है...`
                : `Synthesizing RAG clinical evidence for case ${caseId}...`}
            </div>
          ) : ragSummary ? (
            <div className="space-y-3">
              <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-1">
                <div className="text-xs font-bold text-teal-200">{ragSummary.title}</div>
                <p className="text-[11px] text-gray-300 leading-relaxed">{ragSummary.summary}</p>
              </div>

              {ragSummary.immediateActions && ragSummary.immediateActions.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-brand-mint uppercase tracking-wider block">
                    {language === 'mr'
                      ? 'निदान व नमुना संकलन कार्यपद्धती'
                      : language === 'hi'
                      ? 'निदान एवं नमूना संग्रहण प्रोटोकॉल'
                      : 'Diagnostic & Sampling Protocols'}
                  </span>
                  <ul className="space-y-1 text-xs text-gray-200">
                    {ragSummary.immediateActions.map((act, i) => (
                      <li key={i} className="flex items-start gap-1.5 bg-black/20 p-2 rounded-xl">
                        <span className="text-teal-400 font-bold">•</span>
                        <span>{localizeCheck(act, language)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {ragSummary.sources && ragSummary.sources.length > 0 && (
                <div className="pt-2 border-t border-teal-800/40 flex flex-wrap items-center gap-1.5 text-[10px] text-teal-300/80">
                  <span className="font-bold">
                    {language === 'mr' ? 'संदर्भ:' : language === 'hi' ? 'स्रोत:' : 'Sources:'}
                  </span>
                  {ragSummary.sources.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-black/30 border border-teal-800/50 text-teal-200"
                    >
                      {s.organization}
                    </span>
                  ))}
                </div>
              )}

              {/* Mandatory Disclaimer */}
              <div className="text-[10px] text-teal-300/70 italic text-center pt-1 border-t border-teal-800/30">
                ⚠️ {localizeDisclaimer(ragSummary.disclaimer, language)}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-gray-400">
              {language === 'mr'
                ? 'RAG क्लिनिकल सारांश मिळविण्यासाठी \'अद्यतन करा\' वर क्लिक करा.'
                : language === 'hi'
                ? 'RAG क्लिनिकल सारांश प्राप्त करने हेतु \'अपडेट करें\' पर क्लिक करें।'
                : "Click 'Update' to generate RAG clinical differential summary."}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
