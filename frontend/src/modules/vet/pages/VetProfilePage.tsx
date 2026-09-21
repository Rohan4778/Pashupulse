import React, { useState } from 'react';
import { User, Smartphone, Award, MapPin, Globe, CheckCircle2, Save, Stethoscope } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { Language } from '../../../types';
import { Button } from '../../../components/common/Button';

export const VetProfilePage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();

  const page = t.vetModule.profile;

  const [name, setName] = useState(user?.name || 'Dr. Sunita Deshmukh');
  const [mobile, setMobile] = useState(user?.mobile || '9876543211');
  const [designation, setDesignation] = useState('Livestock Development Officer (LDO)');
  const [vetRegNo, setVetRegNo] = useState(user?.vetRegNo || 'MSVC-2024-9842');
  const [assignedArea, setAssignedArea] = useState(user?.districtAssigned || 'Shirwal Block • Satara District');
  const [saved, setSaved] = useState(false);

  const languagesList: { code: Language; name: string; native: string; flag: string }[] = [
    { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
    { code: 'mr', name: 'Marathi', native: 'मराठी', flag: 'MR' },
    { code: 'hi', name: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{page.successMsg}</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Top Doctor Avatar & Role Badge */}
          <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-teal-700 to-brand-darkest text-white flex items-center justify-center text-2xl font-bold shadow-md shadow-teal-950/15">
              👨⚕️
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-tight">
                {name}
              </h2>
              <p className="text-xs text-brand-teal font-semibold mt-0.5">
                {designation} • Reg: {vetRegNo}
              </p>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Full Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {page.fullName}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
                />
              </div>
            </div>

            {/* Mobile */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {page.mobile}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Smartphone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-mono font-semibold"
                />
              </div>
            </div>

            {/* Veterinary Council Reg Number */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {page.vetRegNo}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Award className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={vetRegNo}
                  onChange={(e) => setVetRegNo(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-mono font-semibold"
                />
              </div>
            </div>

            {/* Designation */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {page.designation}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Assigned Area / Jurisdiction */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {page.assignedArea}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={assignedArea}
                  onChange={(e) => setAssignedArea(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Language Preference Card */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-brand-medium" />
              <span>{page.languagePrefTitle}</span>
            </h3>
            <p className="text-xs text-gray-500">
              Select language for clinical forms, differential diagnosis, and patient reports.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {languagesList.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  type="button"
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`p-3.5 rounded-2xl border-2 text-center transition-all flex flex-col items-center gap-1 ${
                    isSelected
                      ? 'border-brand-teal bg-brand-soft/70 shadow-xs font-bold ring-2 ring-brand-teal/20'
                      : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
                  }`}
                >
                  {lang.flag === 'MR' ? (
                    <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300 mb-1">
                      MR
                    </span>
                  ) : (
                    <span className="text-xl">{lang.flag}</span>
                  )}
                  <span className="text-xs font-bold text-gray-900">{lang.native}</span>
                  <span className="text-[10px] text-gray-400">{lang.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Save Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          icon={<Save className="w-5 h-5" />}
        >
          {page.saveBtn}
        </Button>
      </form>
    </div>
  );
};

