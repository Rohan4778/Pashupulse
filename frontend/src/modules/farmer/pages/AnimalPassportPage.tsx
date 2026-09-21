import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  ShieldCheck,
  Calendar,
  Syringe,
  Stethoscope,
  CheckCircle2,
  User,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { PassportTimelineEntry } from '../types/farmer.types';

export const AnimalPassportPage: React.FC = () => {
  const { t } = useLanguage();
  const { animals, passportTimelines, fetchAnimalPassport, fetchFarmerData } = useFarmerStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = t.farmerModule.passport;
  const initialAnimalId = searchParams.get('animalId') || (animals[0]?.id ?? '');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(initialAnimalId);

  const currentAnimal = animals.find((a) => a.id === selectedAnimalId) || animals[0];

  React.useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  React.useEffect(() => {
    if (currentAnimal?.id) {
      fetchAnimalPassport(currentAnimal.id);
    }
  }, [currentAnimal?.id, fetchAnimalPassport]);

  const handleSelectAnimal = (id: string) => {
    setSelectedAnimalId(id);
    setSearchParams({ animalId: id });
  };

  const animalTimelines = passportTimelines
    .filter((tml) => tml.animalId === currentAnimal?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getTimelineIcon = (type: PassportTimelineEntry['type']) => {
    switch (type) {
      case 'registration':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      case 'vaccination':
        return <Syringe className="w-4 h-4 text-amber-600" />;
      case 'symptom':
        return <Stethoscope className="w-4 h-4 text-red-600" />;
      case 'treatment':
        return <CheckCircle2 className="w-4 h-4 text-teal-600" />;
    }
  };

  const getTimelineBadgeStyle = (type: PassportTimelineEntry['type']) => {
    switch (type) {
      case 'registration':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'vaccination':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'symptom':
        return 'bg-red-50 text-red-800 border-red-200';
      case 'treatment':
        return 'bg-teal-50 text-teal-800 border-teal-200';
    }
  };

  if (!currentAnimal) {
    return (
      <div className="p-8 bg-white rounded-3xl text-center">
        <p className="text-gray-500">{page.noRecords}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Animal Picker Horizontal Tabs */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-3 shadow-2xs space-y-2">
        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2">
          {page.selectAnimalPrompt}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {animals.map((a) => {
            const isSelected = a.id === currentAnimal.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => handleSelectAnimal(a.id)}
                className={`p-2 sm:p-2.5 rounded-2xl border-2 flex items-center gap-2.5 transition-all shrink-0 ${
                  isSelected
                    ? 'border-brand-teal bg-brand-soft/60 shadow-xs'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <img
                  src={a.photoUrl}
                  alt={a.name}
                  className="w-8 h-8 rounded-xl object-cover"
                />
                <div className="text-left">
                  <div className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[100px]">
                    {a.name}
                  </div>
                  <div className="text-[10px] text-gray-500 capitalize">{a.type}</div>
                  <div className="text-[10px] text-gray-500 capitalize truncate max-w-[90px]">
                    {a.customAnimalName || a.animalCategory || a.type}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Digital Health Passbook Card */}
      <div className="bg-gradient-to-br from-white via-emerald-50/20 to-teal-50/30 rounded-3xl border-2 border-brand-teal/30 shadow-md p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Decorative Watermark */}
        <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-brand-teal/5 flex items-center justify-center pointer-events-none">
          <ShieldCheck className="w-24 h-24 text-brand-teal/10" />
        </div>

        {/* Card Top: Animal ID Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-4">
            <img
              src={currentAnimal.photoUrl}
              alt={currentAnimal.name}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-brand-teal shadow-md"
            />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-brand-deep text-white text-[11px] font-bold">
                <BookOpen className="w-3 h-3 text-brand-mint" />
                <span>{page.healthCardTitle}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                {currentAnimal.name}
              </h2>
              <p className="text-xs font-semibold text-gray-600">
                {currentAnimal.breed} • {(currentAnimal.customAnimalName || currentAnimal.animalCategory || currentAnimal.type).toUpperCase()} • {currentAnimal.gender === 'female' ? '♀ Female' : '♂ Male'}
              </p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md p-3 rounded-2xl border border-gray-200 text-right space-y-1 sm:self-center">
            <div className="text-[10px] font-bold text-gray-400 uppercase">
              National Ear Tag ID
            </div>
            <div className="font-mono text-sm sm:text-base font-extrabold text-brand-darkest tracking-wider">
              {currentAnimal.tagId || 'NOT TAGGED'}
            </div>
          </div>
        </div>

        {/* 4 Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-2xs">
            <span className="text-gray-400 font-medium block text-[10px] uppercase">Age</span>
            <span className="font-bold text-gray-800 text-sm">{currentAnimal.age}</span>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-2xs">
            <span className="text-gray-400 font-medium block text-[10px] uppercase">Village</span>
            <span className="font-bold text-gray-800 text-sm truncate block">{currentAnimal.village}</span>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-2xs">
            <span className="text-gray-400 font-medium block text-[10px] uppercase">Registered Owner</span>
            <span className="font-bold text-gray-800 text-sm truncate block">{currentAnimal.ownerName}</span>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-gray-100 shadow-2xs">
            <span className="text-gray-400 font-medium block text-[10px] uppercase">Health Status</span>
            <span className="font-bold text-emerald-800 text-sm capitalize">{currentAnimal.healthStatus}</span>
          </div>
        </div>

        {/* Lifetime Health Timeline */}
        <div className="space-y-4 pt-2">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-medium" />
            <span>{page.timelineTitle}</span>
          </h3>

          <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
            {animalTimelines.map((entry) => (
              <div key={entry.id} className="relative group">
                {/* Timeline Dot Icon */}
                <div className="absolute -left-6 sm:-left-8 top-1 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-white border-2 border-brand-teal flex items-center justify-center shadow-xs">
                  {getTimelineIcon(entry.type)}
                </div>

                <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-1.5 shadow-2xs hover:shadow-sm transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-gray-900 text-sm">
                      {entry.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${getTimelineBadgeStyle(
                          entry.type
                        )}`}
                      >
                        {page.types[entry.type]}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">{entry.date}</span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {entry.description}
                  </p>

                  <div className="text-[11px] text-gray-400 pt-1 flex items-center gap-1 font-medium">
                    <User className="w-3 h-3" />
                    <span>Recorded by: {entry.actor}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

