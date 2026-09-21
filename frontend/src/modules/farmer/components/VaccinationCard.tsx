import React from 'react';
import { Syringe, Calendar, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { VaccineRecord, VaccineStatus } from '../types/farmer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface VaccinationCardProps {
  record: VaccineRecord;
  onMarkCompleted?: (id: string) => void;
}

export const VaccinationCard: React.FC<VaccinationCardProps> = ({
  record,
  onMarkCompleted,
}) => {
  const { t } = useLanguage();
  const vacTexts = t.farmerModule.vaccination;

  const statusConfig: Record<VaccineStatus, { label: string; badge: string; icon: React.ElementType }> = {
    upcoming: {
      label: vacTexts.tabs.upcoming,
      badge: 'bg-amber-50 text-amber-800 border-amber-300',
      icon: Clock,
    },
    completed: {
      label: vacTexts.tabs.completed,
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      icon: CheckCircle2,
    },
    missed: {
      label: vacTexts.tabs.missed,
      badge: 'bg-red-50 text-red-800 border-red-300',
      icon: AlertTriangle,
    },
  };

  const currentStatus = statusConfig[record.status] || statusConfig.upcoming;
  const StatusIcon = currentStatus.icon;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-brand-teal/40 transition-all">
      <div className="space-y-3">
        {/* Header with Animal & Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-bold text-gray-900 text-base leading-tight">
              {record.animalName}
            </div>
            <div className="text-xs text-gray-500 capitalize">
              {record.animalType}
              {record.customAnimalName || record.animalCategory || record.animalType}
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${currentStatus.badge}`}
          >
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{currentStatus.label}</span>
          </span>
        </div>

        {/* Vaccine Name */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100">
          <Syringe className="w-4 h-4 text-brand-medium shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-gray-800 leading-snug">
              {record.vaccineName}
            </div>
            <div className="text-xs text-gray-500">
              {vacTexts.vaccineTarget}: <strong>{record.diseaseTarget}</strong>
            </div>
          </div>
        </div>

        {/* Date Info */}
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Calendar className="w-4 h-4 text-gray-400" />
          {record.status === 'completed' ? (
            <span>
              {vacTexts.completedOn}: <strong className="text-emerald-700">{record.completedDate || record.dueDate}</strong>
            </span>
          ) : (
            <span>
              {vacTexts.dueDate}: <strong className="text-amber-800">{record.dueDate}</strong>
            </span>
          )}
        </div>
      </div>

      {/* Action to Mark Completed if not yet done */}
      {record.status !== 'completed' && onMarkCompleted && (
        <div className="pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onMarkCompleted(record.id)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>{vacTexts.markCompletedBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
};

