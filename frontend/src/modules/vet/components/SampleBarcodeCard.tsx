import React from 'react';
import { QrCode, FlaskConical, Calendar, Building2, ThermometerSnowflake, CheckCircle2, Clock } from 'lucide-react';
import { SampleRecord, SampleStatus } from '../types/vet.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface SampleBarcodeCardProps {
  sample: SampleRecord;
}

export const SampleBarcodeCard: React.FC<SampleBarcodeCardProps> = ({ sample }) => {
  const { t } = useLanguage();
  const sTexts = t.vetModule.samples;

  const statusConfig: Record<
    SampleStatus,
    { label: string; bg: string; icon: React.ElementType }
  > = {
    collected: {
      label: sTexts.statuses.collected,
      bg: 'bg-blue-50 text-blue-800 border-blue-200',
      icon: CheckCircle2,
    },
    in_transit: {
      label: sTexts.statuses.in_transit,
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: Clock,
    },
    analyzing: {
      label: sTexts.statuses.analyzing,
      bg: 'bg-purple-50 text-purple-800 border-purple-200',
      icon: FlaskConical,
    },
    completed: {
      label: sTexts.statuses.completed,
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
    },
  };

  const currentStatus = statusConfig[sample.status] || statusConfig.collected;
  const StatusIcon = currentStatus.icon;

  const typeLabel = sTexts.types[sample.sampleType] || sample.sampleType;

  return (
    <div className="bg-white rounded-3xl border-2 border-gray-200/90 shadow-sm hover:shadow-md hover:border-brand-teal/40 transition-all p-5 sm:p-6 space-y-4 relative overflow-hidden">
      {/* Top Bar with Sample ID and Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center font-mono font-extrabold text-sm border border-teal-200 shadow-2xs">
            <FlaskConical className="w-5 h-5 text-teal-700" />
          </div>
          <div>
            <div className="font-mono text-base font-extrabold text-gray-900 tracking-wider">
              {sample.id}
            </div>
            <div className="text-xs text-gray-500 font-semibold">
              Case Ref: <span className="font-mono text-gray-700">#{sample.caseId}</span>
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${currentStatus.bg}`}
        >
          <StatusIcon className="w-3.5 h-3.5" />
          <span>{currentStatus.label}</span>
        </span>
      </div>

      {/* Patient & Specimen Info */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
            Animal Patient
          </span>
          <span className="font-extrabold text-gray-900">{sample.animalName}</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400 font-bold uppercase tracking-wider text-[10px]">
            Specimen Type
          </span>
          <span className="font-bold text-teal-900 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
            {typeLabel}
          </span>
        </div>
      </div>

      {/* Requisition Details Grid */}
      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 space-y-2 text-xs">
        <div className="flex items-start gap-2 text-gray-700">
          <Calendar className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>Collected: <strong>{sample.collectionDate}</strong></span>
        </div>

        <div className="flex items-start gap-2 text-gray-700">
          <ThermometerSnowflake className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
          <span>Storage: <strong>{sample.storageTemp}</strong></span>
        </div>

        <div className="flex items-start gap-2 text-gray-700">
          <Building2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span className="truncate">Lab: <strong>{sample.destinationLab}</strong></span>
        </div>
      </div>

      {/* Digital Barcode / QR Section (Specimen Label Generator) */}
      <div className="p-3.5 rounded-2xl bg-white border-2 border-dashed border-gray-200 flex items-center justify-between gap-4">
        {/* QR Code graphic placeholder */}
        <div className="w-14 h-14 bg-slate-900 rounded-xl p-1.5 flex items-center justify-center text-white shrink-0 shadow-xs">
          <QrCode className="w-10 h-10" />
        </div>

        {/* Barcode Lines simulation */}
        <div className="flex-1 space-y-1">
          <div className="h-6 w-full flex items-center gap-0.5 overflow-hidden">
            {[4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4].map(
              (w, i) => (
                <span
                  key={i}
                  className="h-full bg-gray-900 inline-block"
                  style={{ width: `${w}px` }}
                />
              )
            )}
          </div>
          <div className="font-mono text-[10px] text-gray-500 tracking-widest text-center">
            *{sample.id}*
          </div>
        </div>
      </div>

      {sample.notes && (
        <p className="text-xs text-gray-600 italic bg-brand-soft/30 p-2.5 rounded-xl border border-brand-pale">
          "{sample.notes}"
        </p>
      )}
    </div>
  );
};

