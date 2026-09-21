import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, Wheat } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useFarmerStore } from '../store/useFarmerStore';
import { AnimalCard } from '../components/AnimalCard';

export const AnimalListPage: React.FC = () => {
  const { t } = useLanguage();
  const { animals, deleteAnimal, fetchFarmerData } = useFarmerStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  React.useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  const page = t.farmerModule.animals;

  const speciesOptions: { id: string; label: string; emoji: string }[] = [
    { id: 'all', label: page.filterAll, emoji: '🐾' },
    { id: 'cow', label: page.species.cow, emoji: '🐄' },
    { id: 'buffalo', label: page.species.buffalo, emoji: '🐃' },
    { id: 'goat', label: page.species.goat, emoji: '🐐' },
    { id: 'sheep', label: page.species.sheep, emoji: '🐑' },
    { id: 'poultry', label: page.species.poultry, emoji: '🐔' },
    { id: 'other', label: page.species.other, emoji: '🐾' },
  ];

  const filteredAnimals = animals.filter((animal) => {
    const matchesType = selectedType === 'all' || animal.type === selectedType;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      animal.name.toLowerCase().includes(query) ||
      animal.breed.toLowerCase().includes(query) ||
      (animal.animalCategory && animal.animalCategory.toLowerCase().includes(query)) ||
      (animal.customAnimalName && animal.customAnimalName.toLowerCase().includes(query)) ||
      (animal.tagId && animal.tagId.toLowerCase().includes(query));
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header & Register Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {page.title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
        </div>

        <Link
          to="/farmer/animals/add"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-brand-deep hover:bg-brand-medium text-white font-bold text-xs sm:text-sm shadow-sm transition-all active:scale-95 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{page.addNewBtn}</span>
        </Link>
      </div>

      {/* Search Bar & Species Filter Chips */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 space-y-3 shadow-2xs">
        {/* Search input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={page.searchPlaceholder}
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
          />
        </div>

        {/* Horizontal scrollable species filter chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {speciesOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedType(opt.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                selectedType === opt.id
                  ? 'bg-brand-deep text-white shadow-xs'
                  : 'bg-gray-100/80 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{opt.emoji}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Animals Grid */}
      {filteredAnimals.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredAnimals.map((animal) => (
            <AnimalCard
              key={animal.id}
              animal={animal}
              onDelete={deleteAnimal}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-darkest flex items-center justify-center mx-auto shadow-inner">
            <Wheat className="w-8 h-8 text-brand-medium" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900">{page.emptyTitle}</h3>
            <p className="text-xs text-gray-500">{page.emptyDesc}</p>
          </div>
          <div className="pt-2">
            <Link
              to="/farmer/animals/add"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-deep text-white font-bold text-xs hover:bg-brand-medium shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{page.addNewBtn}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

