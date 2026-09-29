import React from 'react';

interface RiskIndicatorProps {
  score: number;
}

export const RiskIndicator: React.FC<RiskIndicatorProps> = ({ score }) => {
  const getColor = (s: number) => {
    if (s >= 75) return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60';
    if (s >= 40) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60';
    return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60';
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getColor(score)}`}>
      Risk: {score}/100
    </span>
  );
};
