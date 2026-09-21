import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PlusCircle, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useFarmerStore } from '../store/useFarmerStore';
import { AnimalType, CUSTOM_ANIMAL_CATEGORIES } from '../types/farmer.types';
import { Button } from '../../../components/common/Button';
import { SmartPhotoUpload } from '../components/SmartPhotoUpload';

// Sample animal photos for instant selection
const SAMPLE_PHOTOS: Record<AnimalType, string[]> = {
  cow: [
    'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=600&q=80',
  ],
  buffalo: [
    'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=600&q=80',
  ],
  goat: [
    'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=600&q=80',
  ],
  sheep: [
    'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80',
  ],
  poultry: [
    'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&w=600&q=80',
  ],
  other: [
    'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80',
  ],
};

const CATEGORY_PHOTOS: Record<string, string[]> = {
  Horse: ['https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=600&q=80'],
  Donkey: ['https://images.unsplash.com/photo-1582260655029-7ca49fa7e259?auto=format&fit=crop&w=600&q=80'],
  Camel: ['https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=600&q=80'],
  Dog: ['https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80'],
  Cat: ['https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?auto=format&fit=crop&w=600&q=80'],
  Rabbit: ['https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=600&q=80'],
  Duck: ['https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=600&q=80'],
  Turkey: ['https://images.unsplash.com/photo-1587884634289-42b322a36b30?auto=format&fit=crop&w=600&q=80'],
  Pig: ['https://images.unsplash.com/photo-1604848698030-c434ba08ece1?auto=format&fit=crop&w=600&q=80'],
  Fish: ['https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&q=80'],
  'Bee Colony': ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80'],
  'Pet Animal': ['https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80'],
  'Wildlife Rescue Animal': ['https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=600&q=80'],
  Other: ['https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80'],
};

export const AnimalRegisterPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { addAnimal } = useFarmerStore();
  const navigate = useNavigate();
  const formTexts = t.farmerModule.addAnimal;
  const speciesTexts = t.farmerModule.animals.species;

  const [name, setName] = useState('');
  const [type, setType] = useState<AnimalType>('cow');
  const [animalCategory, setAnimalCategory] = useState<string>('');
  const [customAnimalName, setCustomAnimalName] = useState<string>('');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [age, setAge] = useState('');
  const [tagId, setTagId] = useState('');
  const [photoUrl, setPhotoUrl] = useState(SAMPLE_PHOTOS.cow[0]);
  const [village, setVillage] = useState(user?.villagePincode || 'Shirwal');
  const [ownerName, setOwnerName] = useState(user?.name || 'Ramesh Patil');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const animalTypesList: { id: AnimalType; label: string; emoji: string }[] = [
    { id: 'cow', label: speciesTexts.cow, emoji: '🐄' },
    { id: 'buffalo', label: speciesTexts.buffalo, emoji: '🐃' },
    { id: 'goat', label: speciesTexts.goat, emoji: '🐐' },
    { id: 'sheep', label: speciesTexts.sheep, emoji: '🐑' },
    { id: 'poultry', label: speciesTexts.poultry, emoji: '🐔' },
    { id: 'other', label: speciesTexts.other, emoji: '🐾' },
  ];

  const handleTypeChange = (newType: AnimalType) => {
    setType(newType);
    setPhotoUrl(SAMPLE_PHOTOS[newType][0]);
    setValidationError(null);
    if (newType !== 'other') {
      setAnimalCategory('');
      setCustomAnimalName('');
      setPhotoUrl(SAMPLE_PHOTOS[newType][0]);
    } else {
      if (animalCategory && CATEGORY_PHOTOS[animalCategory]) {
        setPhotoUrl(CATEGORY_PHOTOS[animalCategory][0]);
      } else {
        setPhotoUrl(SAMPLE_PHOTOS.other[0]);
      }
    }
  };

  const handleCategoryChange = (category: string) => {
    setAnimalCategory(category);
    setValidationError(null);
    if (CATEGORY_PHOTOS[category] && CATEGORY_PHOTOS[category][0]) {
      setPhotoUrl(CATEGORY_PHOTOS[category][0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!name.trim()) return;

    if (type === 'other') {
      if (!animalCategory) {
        setValidationError(formTexts.fields.validationCategory);
        return;
      }
      if (animalCategory === 'Other' && !customAnimalName.trim()) {
        setValidationError(formTexts.fields.validationCustomType);
        return;
      }
    }

    addAnimal({
      name: name.trim(),
      type,
      animalCategory: type === 'other' ? animalCategory : undefined,
      customAnimalName:
        type === 'other'
          ? customAnimalName.trim() || animalCategory
          : undefined,
      breed:
        breed.trim() ||
        (type === 'other' ? customAnimalName.trim() || animalCategory || 'Other' : type),
      gender,
      age: age.trim() || '2 Years',
      tagId: tagId.trim() || undefined,
      photoUrl,
      village: village.trim(),
      ownerName: ownerName.trim(),
      ownerMobile: user?.mobile || '9876543210',
      healthStatus: 'healthy',
    });

    setSuccess(true);
    setTimeout(() => {
      navigate('/farmer/animals');
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          to="/farmer/animals"
          className="p-2 rounded-2xl bg-white border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-2xs"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {formTexts.title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500">{formTexts.subtitle}</p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
        {validationError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{formTexts.successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Species Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              {formTexts.fields.type} <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {animalTypesList.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleTypeChange(item.id)}
                  className={`p-3 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1 ${
                    type === item.id
                      ? 'border-brand-teal bg-brand-soft/60 shadow-xs font-bold'
                      : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
                  }`}
                >
                  <span className="text-2xl">{item.emoji}</span>
                  <span className="text-xs text-gray-800 truncate max-w-full">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Animal Category & Type (Only displayed when "Other" is selected) */}
          {type === 'other' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Field 1: Animal Category */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    {formTexts.fields.animalCategory} <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={animalCategory}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="block w-full px-4 py-2.5 text-sm font-semibold bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                  >
                    <option value="">{formTexts.fields.animalCategoryPlaceholder}</option>
                    {CUSTOM_ANIMAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Field 2: Specify Animal Type */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    {formTexts.fields.customAnimalName}{' '}
                    {animalCategory === 'Other' && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    value={customAnimalName}
                    onChange={(e) => {
                      setCustomAnimalName(e.target.value);
                      setValidationError(null);
                    }}
                    placeholder={formTexts.fields.customAnimalNamePlaceholder}
                    className="block w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Animal Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.name} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={formTexts.fields.namePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all font-semibold"
              />
            </div>

            {/* Breed */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.breed}
              </label>
              <input
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder={formTexts.fields.breedPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
              />
            </div>

            {/* Gender */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.gender}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'female'
                      ? 'bg-pink-50 border-pink-400 text-pink-900 shadow-2xs'
                      : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  ♀ {formTexts.fields.female}
                </button>
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    gender === 'male'
                      ? 'bg-blue-50 border-blue-400 text-blue-900 shadow-2xs'
                      : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                >
                  ♂ {formTexts.fields.male}
                </button>
              </div>
            </div>

            {/* Age */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.age}
              </label>
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder={formTexts.fields.agePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
              />
            </div>

            {/* Ear Tag ID */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.tagId}
              </label>
              <input
                type="text"
                value={tagId}
                onChange={(e) => setTagId(e.target.value)}
                placeholder={formTexts.fields.tagIdPlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all font-mono"
              />
            </div>

            {/* Village */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.village}
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder={formTexts.fields.villagePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
              />
            </div>

            {/* Owner Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {formTexts.fields.ownerName}
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder={formTexts.fields.ownerNamePlaceholder}
                className="block w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Photo Selection Preview */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <label className="block text-xs font-bold text-gray-700">
              {formTexts.fields.photo}
            </label>
            <div className="flex items-center gap-4">
              <img
                src={photoUrl}
                alt="Selected Animal"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-teal shadow-xs shrink-0"
              />
              <div className="space-y-1 text-xs text-gray-500">
                <p className="font-semibold text-gray-700">{formTexts.fields.photoHint}</p>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {(type === 'other' && animalCategory && CATEGORY_PHOTOS[animalCategory]
                    ? CATEGORY_PHOTOS[animalCategory]
                    : SAMPLE_PHOTOS[type]
                  )?.map((p, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setPhotoUrl(p)}
                      className={`w-9 h-9 rounded-xl overflow-hidden border-2 transition-all ${
                        photoUrl === p ? 'border-brand-deep ring-2 ring-brand-teal' : 'border-gray-200 opacity-60'
                      }`}
                    >
                      <img src={p} alt={`Option ${i}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Smart Photo Upload Component */}
          <SmartPhotoUpload
            photoUrl={photoUrl}
            onPhotoChange={setPhotoUrl}
            animalType={type}
            animalCategory={animalCategory}
            samplePhotos={
              type === 'other' && animalCategory && CATEGORY_PHOTOS[animalCategory]
                ? CATEGORY_PHOTOS[animalCategory]
                : SAMPLE_PHOTOS[type] || SAMPLE_PHOTOS.cow
            }
            onBreedDetected={(detectedBreed) => {
              if (!breed.trim()) {
                setBreed(detectedBreed);
              }
            }}
          />

          {/* Submit Actions */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
            <Link
              to="/farmer/animals"
              className="px-5 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
            >
              {formTexts.cancelBtn}
            </Link>

            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={<PlusCircle className="w-4 h-4" />}
            >
              {formTexts.submitBtn}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

