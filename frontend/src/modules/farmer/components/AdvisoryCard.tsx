import React, { useState } from 'react';
import { AlertTriangle, Info, CheckCircle2, ChevronDown, Calendar, Building2 } from 'lucide-react';
import { Advisory, AdvisorySeverity } from '../types/farmer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface AdvisoryCardProps {
  advisory: Advisory;
}

export const AdvisoryCard: React.FC<AdvisoryCardProps> = ({ advisory }) => {
  const { t } = useLanguage();
  const advTexts = t.farmerModule.advisories;
  const [expanded, setExpanded] = useState(false);

  const severityConfig: Record<AdvisorySeverity, { label: string; bg: string; icon: React.ElementType }> = {
    urgent: {
      label: advTexts.severity.urgent,
      bg: 'bg-red-100 text-red-900 border-red-300',
      icon: AlertTriangle,
    },
    high: {
      label: advTexts.severity.high,
      bg: 'bg-amber-100 text-amber-900 border-amber-300',
      icon: AlertTriangle,
    },
    normal: {
      label: advTexts.severity.normal,
      bg: 'bg-blue-100 text-blue-900 border-blue-300',
      icon: Info,
    },
    info: {
      label: advTexts.severity.info,
      bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      icon: CheckCircle2,
    },
  };

  const currentSeverity = severityConfig[advisory.severity] || severityConfig.normal;
  const SeverityIcon = currentSeverity.icon;

  return (
    <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-brand-teal/40 transition-all p-5 sm:p-6 space-y-4">
      {/* Header with Severity & Date */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${currentSeverity.bg}`}
          >
            <SeverityIcon className="w-3.5 h-3.5" />
            <span>{currentSeverity.label}</span>
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700">
            {advisory.category}
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>{advisory.publishDate}</span>
        </div>
      </div>

      {/* Title & Summary */}
      <div className="space-y-2">
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">
          {advisory.title}
        </h3>
        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          {advisory.summary}
        </p>
      </div>

      {/* Expandable Guidance */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full py-2 px-3.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-800 transition-colors"
        >
          <span>
            {expanded ? 'Hide Detailed Instructions' : 'View Action Steps & Guidelines'}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expanded && (
          <div className="pt-3.5 space-y-4 animate-in fade-in duration-150">
            {/* Guidelines */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                {advTexts.guidelinesTitle}
              </div>
              <ul className="space-y-1.5">
                {advisory.detailedGuidance.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-gray-700 bg-brand-soft/40 p-2.5 rounded-xl border border-brand-pale/60"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-medium shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Tips */}
            {advisory.actionTips && advisory.actionTips.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                  {advTexts.actionTipsTitle}
                </div>
                <ul className="space-y-1.5">
                  {advisory.actionTips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-amber-950 bg-amber-50 p-2.5 rounded-xl border border-amber-200"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Source */}
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 pt-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>{advTexts.sourceLabel}: {advisory.source}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

