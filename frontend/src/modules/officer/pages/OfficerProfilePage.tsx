import React, { useState } from 'react';
import { User, Building, Award, MapPin, Globe, CheckCircle2, Save, Landmark, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { Language } from '../../../types';
import { Button } from '../../../components/common/Button';

export const OfficerProfilePage: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { user } = useAuth();

  const opp = t.officerModule.profile;

  const [name, setName] = useState(user?.name || 'Dr. Arvind Sharma');
  const [department, setDepartment] = useState(user?.department || 'Directorate of Animal Husbandry, Maharashtra State');
  const [designation, setDesignation] = useState('Joint Director (Epidemiological Surveillance)');
  const [region, setRegion] = useState(user?.jurisdiction || 'Pune & Western Maharashtra Division');
  const [officerId, setOfficerId] = useState('MAH-GOV-SURV-2024-008');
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
          {opp.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{opp.subtitle}</p>
      </div>

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{opp.successMsg}</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          {/* Top Officer Avatar & Role Badge */}
          <div className="flex items-center gap-4 border-b border-gray-100 pb-5">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 text-white flex items-center justify-center text-2xl font-bold shadow-md">
              🏛️
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-tight">
                {name}
              </h2>
              <p className="text-xs text-teal-800 font-bold mt-0.5 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>{designation}</span>
              </p>
            </div>
          </div>

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {/* Full Name */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {opp.fullName}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm font-semibold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Department */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {opp.department}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Building className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Designation */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {opp.designation}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Award className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Officer ID */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                {opp.officerId}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Landmark className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm font-mono font-bold bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Region / Jurisdiction */}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-xs font-bold text-gray-700">
                {opp.region}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Language Selector Card */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-teal-600" />
              <span>{opp.languagePrefTitle}</span>
            </h3>
            <p className="text-xs text-gray-500">
              Select language for state telemetry, risk matrices, and advisory broadcasts.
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
                      ? 'border-slate-900 bg-slate-100/70 shadow-xs font-bold ring-2 ring-slate-900/20'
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
          {opp.saveBtn}
        </Button>
      </form>
    </div>
  );
};

