import { en } from './en';
import { mr } from './mr';
import { hi } from './hi';
import { Language, TranslationSchema } from '../types';

export const translations: Record<Language, TranslationSchema> = {
  en,
  mr,
  hi,
};

export const languageList: { code: Language; label: string; nativeLabel: string; flag: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', flag: 'MR' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', flag: '🇮🇳' },
];

