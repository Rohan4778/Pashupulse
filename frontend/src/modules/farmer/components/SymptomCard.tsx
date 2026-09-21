import React from 'react';
import { Check } from 'lucide-react';

interface SymptomCardProps {
  id: string;
  label: string;
  emoji: string;
  selected: boolean;
  onToggle: (id: string) => void;
}

export const SymptomCard: React.FC<SymptomCardProps> = ({
  id,
  label,
  emoji,
  selected,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={() => onToggle(id)}
      className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all duration-150 relative flex flex-col justify-between min-h-[100px] sm:min-h-[110px] w-full select-none ${
        selected
          ? 'border-red-500 bg-red-50/70 shadow-sm ring-2 ring-red-500/20 scale-[1.01]'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60 active:scale-95'
      }`}
    >
      <div className="flex items-center justify-between w-full">
        <span className="text-2xl sm:text-3xl">{emoji}</span>
        {selected ? (
          <div className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
        )}
      </div>

      <div className="mt-2 font-bold text-xs sm:text-sm text-gray-900 leading-snug">
        {label}
      </div>
    </button>
  );
};

