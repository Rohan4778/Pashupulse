import React, { useState } from 'react';
import {
  Search,
  History,
  ShieldCheck,
  Stethoscope,
  Pill,
  Syringe,
  AlertTriangle,
  Calendar,
  User,
  FlaskConical,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';

interface HistoryEvent {
  id: string;
  date: string;
  category: 'registration' | 'symptom' | 'examination' | 'treatment' | 'vaccination' | 'sample';
  title: string;
  description: string;
  actor: string;
  badgeStyle: string;
}

export const AnimalHistoryPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('Gauri');

  const page = t.vetModule.history;

  const allEvents: HistoryEvent[] = [
    {
      id: 'EV-1',
      date: '2025-11-10',
      category: 'registration',
      title: 'Livestock Herd Registration',
      description: 'Tagged with Ear Tag IN-MH-847291 (Gir Cow, Female, Age 4 Yrs).',
      actor: 'Farmer Ramesh Patil (Shirwal)',
      badgeStyle: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      id: 'EV-2',
      date: '2026-08-10',
      category: 'vaccination',
      title: 'Haemorrhagic Septicaemia (HS) Vaccination',
      description: 'HS vaccine administered during village mass campaign. Batch: HS-2026-B84.',
      actor: 'Dispensary Staff / Dr. Sunita Deshmukh',
      badgeStyle: 'bg-purple-50 text-purple-800 border-purple-200',
    },
    {
      id: 'EV-3',
      date: '2026-08-12',
      category: 'symptom',
      title: 'Case Reported: Eye Redness & Watering (CAS-0988)',
      description: 'Farmer reported photophobia and watering in left eye.',
      actor: 'Farmer Ramesh Patil',
      badgeStyle: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      id: 'EV-4',
      date: '2026-08-12',
      category: 'examination',
      title: 'Clinical Checkup & Ocular Examination',
      description: 'Temp: 101.8°F, Wt: 360kg. Conjunctival congestion noted. Fluorescein negative.',
      actor: 'Dr. Sunita Deshmukh (LDO)',
      badgeStyle: 'bg-blue-50 text-blue-800 border-blue-200',
    },
    {
      id: 'EV-5',
      date: '2026-08-12',
      category: 'treatment',
      title: 'Prescription: Ciprofloxacin Eye Drops (TX-202)',
      description: '3 drops TDS left eye for 5 days. Warm saline cleansing advised.',
      actor: 'Dr. Sunita Deshmukh',
      badgeStyle: 'bg-pink-50 text-pink-800 border-pink-200',
    },
    {
      id: 'EV-6',
      date: '2026-08-17',
      category: 'examination',
      title: 'Follow-up Verification & Full Recovery',
      description: 'Left eye clear, no discharge, normal vision verified. Case closed as resolved.',
      actor: 'Dr. Sunita Deshmukh',
      badgeStyle: 'bg-teal-50 text-teal-800 border-teal-200',
    },
  ];

  const getEventIcon = (category: HistoryEvent['category']) => {
    switch (category) {
      case 'registration':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      case 'vaccination':
        return <Syringe className="w-4 h-4 text-purple-600" />;
      case 'symptom':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'examination':
        return <Stethoscope className="w-4 h-4 text-blue-600" />;
      case 'treatment':
        return <Pill className="w-4 h-4 text-pink-600" />;
      case 'sample':
        return <FlaskConical className="w-4 h-4 text-teal-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{page.subtitle}</p>
      </div>

      {/* Patient Search Bar */}
      <div className="bg-white rounded-3xl border border-gray-200/90 p-4 space-y-2 shadow-2xs">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
          {page.searchPrompt}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={page.searchPlaceholder}
            className="block w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none font-semibold"
          />
        </div>
      </div>

      {/* Patient Header Summary Card */}
      <div className="bg-gradient-to-r from-teal-900 via-brand-darkest to-slate-900 rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl border border-white/20">
            🐄
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl sm:text-2xl">
                Gauri (गौरी)
              </span>
              <span className="text-xs font-mono font-bold bg-white/20 px-2 py-0.5 rounded-md">
                IN-MH-847291
              </span>
            </div>
            <p className="text-xs text-teal-200">
              Gir Cow • Female • Age: 4 Years • Owner: Ramesh Patil (Shirwal)
            </p>
          </div>
        </div>

        <div className="bg-white/10 p-3 rounded-2xl border border-white/15 text-xs text-right">
          <span className="text-teal-300 block text-[10px] uppercase font-bold">
            Health Status
          </span>
          <span className="font-bold text-emerald-400">Healthy & Up to date</span>
        </div>
      </div>

      {/* Complete Lifetime Timeline Component */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <History className="w-5 h-5 text-brand-medium" />
          <span>{page.fullTimelineTitle}</span>
        </h3>

        <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
          {allEvents.map((event) => (
            <div key={event.id} className="relative group">
              {/* Timeline icon dot */}
              <div className="absolute -left-6 sm:-left-8 top-1 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-white border-2 border-brand-teal flex items-center justify-center shadow-xs">
                {getEventIcon(event.category)}
              </div>

              <div className="bg-gray-50/80 rounded-2xl border border-gray-200 p-4 space-y-1.5 hover:border-brand-teal/40 hover:bg-white transition-all">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-gray-900">
                    {event.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${event.badgeStyle}`}
                    >
                      {event.category}
                    </span>
                    <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{event.date}</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {event.description}
                </p>

                <div className="text-[11px] text-gray-400 pt-1 flex items-center gap-1 font-medium">
                  <User className="w-3 h-3" />
                  <span>Recorded by: {event.actor}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

