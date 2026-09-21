import React from 'react';
import { Clock, Stethoscope, CheckCircle2 } from 'lucide-react';
import { CaseStatus } from '../types/farmer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface CaseStatusBadgeProps {
  status: CaseStatus;
  size?: 'sm' | 'md';
}

export const CaseStatusBadge: React.FC<CaseStatusBadgeProps> = ({ status, size = 'md' }) => {
  const { t } = useLanguage();
  const labels = t.farmerModule.cases.status;

  const config = {
    pending: {
      label: labels.pending,
      bg: 'bg-amber-50 text-amber-800 border-amber-300 ring-amber-500/20',
      icon: Clock,
      dot: 'bg-amber-500',
    },
    under_review: {
      label: labels.under_review,
      bg: 'bg-blue-50 text-blue-800 border-blue-300 ring-blue-500/20',
      icon: Stethoscope,
      dot: 'bg-blue-500 animate-pulse',
    },
    resolved: {
      label: labels.resolved,
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-emerald-500/20',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
  }[status] || {
    label: status,
    bg: 'bg-gray-50 text-gray-800 border-gray-300 ring-gray-500/20',
    icon: Clock,
    dot: 'bg-gray-500',
  };

  const IconComponent = config.icon;
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full border shadow-2xs ring-1 ${config.bg} ${padding}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      <IconComponent className="w-3.5 h-3.5" />
      <span>{config.label}</span>
    </span>
  );
};

