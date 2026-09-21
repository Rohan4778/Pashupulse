import React from 'react';
import { Clock, Stethoscope, CheckCircle2, AlertTriangle } from 'lucide-react';
import { VetCaseStatus } from '../types/vet.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface CaseStatusBadgeProps {
  status: VetCaseStatus;
  size?: 'sm' | 'md';
}

export const CaseStatusBadge: React.FC<CaseStatusBadgeProps> = ({ status, size = 'md' }) => {
  const { t } = useLanguage();
  const labels = t.vetModule.cases.filters;

  const config: Record<
    VetCaseStatus,
    { label: string; bg: string; icon: React.ElementType; dot: string }
  > = {
    pending: {
      label: labels.pending.replace('🟡 ', ''),
      bg: 'bg-amber-50 text-amber-800 border-amber-300 ring-amber-500/20',
      icon: Clock,
      dot: 'bg-amber-500',
    },
    under_review: {
      label: labels.under_review.replace('🔵 ', ''),
      bg: 'bg-blue-50 text-blue-800 border-blue-300 ring-blue-500/20',
      icon: Stethoscope,
      dot: 'bg-blue-500 animate-pulse',
    },
    resolved: {
      label: labels.resolved.replace('🟢 ', ''),
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    escalated: {
      label: labels.escalated.replace('🔴 ', ''),
      bg: 'bg-red-50 text-red-800 border-red-300 ring-red-500/20',
      icon: AlertTriangle,
      dot: 'bg-red-600 animate-ping',
    },
  };

  const current = config[status] || config.pending;
  const IconComponent = current.icon;
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full border shadow-2xs ring-1 ${current.bg} ${padding}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <IconComponent className="w-3.5 h-3.5" />
      <span>{current.label}</span>
    </span>
  );
};

