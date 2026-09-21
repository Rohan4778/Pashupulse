import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Language } from '../../types';

interface LanguageSelectorProps {
  variant?: 'navbar' | 'mobile' | 'inline';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ variant = 'navbar' }) => {
  const { language, setLanguage, availableLanguages } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLangObj = availableLanguages.find((l) => l.code === language) || availableLanguages[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setIsOpen(false);
  };

  const renderFlag = (flag: string, isMobile = false) => {
    if (flag === 'MR') {
      return (
        <span
          className={`font-mono font-black rounded tracking-wider border leading-none inline-flex items-center justify-center ${
            isMobile
              ? 'text-[10px] px-1.5 py-0.5 bg-amber-100/90 text-amber-950 border-amber-300'
              : 'text-[11px] px-1.5 py-0.5 bg-amber-100 text-amber-950 border-amber-300 shadow-2xs'
          }`}
        >
          MR
        </span>
      );
    }
    return <span className={isMobile ? 'text-sm' : 'text-base'}>{flag}</span>;
  };

  if (variant === 'mobile') {
    return (
      <div className="w-full bg-brand-soft/50 p-3 rounded-xl border border-brand-pale">
        <div className="flex items-center gap-2 text-xs font-semibold text-brand-darkest uppercase tracking-wider mb-2">
          <Globe className="w-4 h-4 text-brand-medium" />
          <span>Select Language / भाषा निवडा / भाषा चुनें</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {availableLanguages.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`py-2 px-2.5 rounded-lg text-sm font-medium transition-all flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-brand-deep text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200'
                }`}
              >
                <div>{renderFlag(lang.flag, true)}</div>
                <span className="font-semibold text-xs leading-tight">{lang.nativeLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-200/90 rounded-xl shadow-xs transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-brand-teal/40"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Globe className="w-4 h-4 text-brand-medium" />
        <span className="font-semibold text-brand-darkest">{currentLangObj.nativeLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-brand-medium' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-44 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black/5 focus:outline-none z-50 p-1.5 border border-gray-100 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
            Language / भाषा
          </div>
          {availableLanguages.map((lang) => {
            const isSelected = lang.code === language;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors text-left ${
                  isSelected
                    ? 'bg-brand-soft text-brand-darkest font-semibold'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 flex items-center justify-center shrink-0">
                    {renderFlag(lang.flag)}
                  </div>
                  <div>
                    <div className="font-medium leading-none">{lang.nativeLabel}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5 leading-none">{lang.label}</div>
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 text-brand-medium stroke-[2.5]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
