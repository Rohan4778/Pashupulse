import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertCircle, Eye, Trash2, Stethoscope, BookOpen } from 'lucide-react';
import { Animal, AnimalHealthStatus, AnimalType } from '../types/farmer.types';
import { useLanguage } from '../../../i18n/LanguageContext';

const speciesEmoji: Record<AnimalType, string> = {
  cow: '🐄',
  buffalo: '🐃',
  goat: '🐐',
  sheep: '🐑',
  poultry: '🐔',
  other: '🐾',
};

const categoryEmoji: Record<string, string> = {
  Horse: '🐎',
  Donkey: '🫏',
  Camel: '🐫',
  Dog: '🐕',
  Cat: '🐈',
  Rabbit: '🐇',
  Duck: '🦆',
  Turkey: '🦃',
  Pig: '🐖',
  Fish: '🐟',
  'Bee Colony': '🐝',
  'Pet Animal': '🐾',
  'Wildlife Rescue Animal': '🦌',
  Other: '🐾',
};

const healthStatusBadge = (status: AnimalHealthStatus, labels: Record<AnimalHealthStatus, string>) => {
  switch (status) {
    case 'healthy':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>{labels.healthy}</span>
        </span>
      );
    case 'sick':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-800 border border-red-200">
          <AlertCircle className="w-3.5 h-3.5 text-red-600" />
          <span>{labels.sick}</span>
        </span>
      );
    case 'under_observation':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Eye className="w-3.5 h-3.5 text-amber-600" />
          <span>{labels.under_observation}</span>
        </span>
      );
    case 'recovered':
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>{labels.recovered}</span>
        </span>
      );
  }
};

interface AnimalCardProps {
  animal: Animal;
  onDelete?: (id: string) => void;
}

export const AnimalCard: React.FC<AnimalCardProps> = ({ animal, onDelete }) => {
  const { t } = useLanguage();
  const animalTexts = t.farmerModule.animals;
  const speciesLabel = animalTexts.species[animal.type] || animal.type;
  const customLabel = animal.customAnimalName || animal.animalCategory;
  const displayLabel = animal.type === 'other' && customLabel ? customLabel : speciesLabel;
  const displayEmoji =
    animal.type === 'other' && animal.animalCategory && categoryEmoji[animal.animalCategory]
      ? categoryEmoji[animal.animalCategory]
      : speciesEmoji[animal.type] || '🐾';

  return (
    <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-md hover:border-brand-teal/40 transition-all duration-200 overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Card Header with Image & Status */}
        <div className="relative h-44 sm:h-48 w-full bg-gray-100 overflow-hidden">
          <img
            src={animal.photoUrl}
            alt={animal.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />

          {/* Top Species Pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full shadow-sm text-xs font-bold text-gray-900 border border-gray-100">
            <span>{speciesEmoji[animal.type]}</span>
            <span>{speciesLabel}</span>
            <span>{displayEmoji}</span>
            <span className="truncate max-w-[120px]">{displayLabel}</span>
          </div>

          {/* Health Status Pill */}
          <div className="absolute top-3 right-3 shadow-sm">
            {healthStatusBadge(animal.healthStatus, animalTexts.healthStatus)}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5 space-y-3">
          {/* Name & Breed */}
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
              {animal.name}
            </h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5">
              {animal.breed} • {animal.gender === 'female' ? '♀ Female' : '♂ Male'}
              {animal.type === 'other' && customLabel && animal.breed !== customLabel
                ? `${customLabel} • ${animal.breed}`
                : animal.breed}{' '}
              • {animal.gender === 'female' ? '♀ Female' : '♂ Male'}
            </p>
          </div>

          {/* Key Attributes Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <div>
              <span className="text-gray-400 font-medium block text-[10px] uppercase">
                {animalTexts.ageLabel}
              </span>
              <span className="font-bold text-gray-800">{animal.age}</span>
            </div>

            <div>
              <span className="text-gray-400 font-medium block text-[10px] uppercase">
                {animalTexts.tagLabel}
              </span>
              <span className="font-mono font-bold text-gray-800 truncate block">
                {animal.tagId || '—'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="p-4 sm:p-5 pt-0 border-t border-gray-100/80 flex items-center justify-between gap-2">
        <Link
          to={`/farmer/passport?animalId=${animal.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-brand-soft/70 hover:bg-brand-soft text-brand-darkest font-bold text-xs transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-brand-medium" />
          <span>{animalTexts.viewPassport}</span>
        </Link>

        <Link
          to={`/farmer/report?animalId=${animal.id}`}
          className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
          title="Report Illness"
        >
          <Stethoscope className="w-4 h-4" />
        </Link>

        {onDelete && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(animalTexts.deleteConfirm)) {
                onDelete(animal.id);
              }
            }}
            className="p-2.5 rounded-xl text-gray-400 hover:text-red-600 hover:bg-gray-100 transition-colors"
            title={animalTexts.deleteAnimal}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

