import React from 'react';
import { Link } from 'react-router-dom';
import {
  Wheat,
  Activity,
  Syringe,
  Bell,
  PlusCircle,
  Stethoscope,
  ClipboardList,
  ArrowRight,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { useFarmerStore } from '../store/useFarmerStore';
import { CaseStatusBadge } from '../components/CaseStatusBadge';

export const FarmerDashboard: React.FC = () => {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { animals, cases, vaccinations, advisories, currentFarm, fetchFarmerData } = useFarmerStore();

  React.useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  const d = t.farmerModule.dashboard;
  const activeCasesCount = cases.filter((c) => c.status !== 'resolved').length;
  const upcomingVaccinesCount = vaccinations.filter((v) => v.status === 'upcoming').length;
  const recentCases = cases.slice(0, 3);
  const upcomingVaccines = vaccinations.filter((v) => v.status === 'upcoming').slice(0, 2);
  const topAdvisory = advisories[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner Card */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-800 via-brand-deep to-brand-medium rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-emerald-950/10">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold text-emerald-200 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-brand-mint" />
              <span>{d.welcomeBadge}</span>
            </div>
            {currentFarm && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-900/60 backdrop-blur-md text-xs font-semibold text-emerald-100 border border-emerald-400/30">
                <span>📍 {currentFarm.farmName} ({currentFarm.village}, {currentFarm.district})</span>
                {currentFarm.biosecurityScore && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-[10px] font-bold">
                    🛡️ {currentFarm.biosecurityScore}% Bio-Score
                  </span>
                )}
              </div>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {user?.name ? `${user.name}` : d.welcomeTitle}
          </h1>

          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            {d.welcomeSub}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/farmer/report"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{d.quickActions.reportProblem.title}</span>
            </Link>

            <Link
              to="/farmer/animals/add"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold text-xs sm:text-sm border border-white/30 transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{d.quickActions.registerAnimal.title}</span>
            </Link>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-8 -bottom-10 w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-white/5 pointer-events-none" />
      </div>

      {/* 4 Stat KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Animals */}
        <Link
          to="/farmer/animals"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-200/90 shadow-sm hover:border-emerald-500/40 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {d.stats.totalAnimals}
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wheat className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {animals.length}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
            <span>{language === 'mr' ? 'कळप पहा' : language === 'hi' ? 'पशुधन देखें' : 'View Herd'}</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* Active Cases */}
        <Link
          to="/farmer/cases"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-200/90 shadow-sm hover:border-red-500/40 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {d.stats.activeCases}
            </span>
            <div className="w-9 h-9 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {activeCasesCount}
          </div>
          <div className="text-[11px] text-red-700 font-semibold mt-1 flex items-center gap-1">
            <span>
              {activeCasesCount > 0
                ? language === 'mr'
                  ? 'स्थिती तपासा'
                  : language === 'hi'
                  ? 'स्थिति देखें'
                  : 'Review Status'
                : language === 'mr'
                ? 'सक्रिय केसेस नाहीत'
                : language === 'hi'
                ? 'कोई केस नहीं'
                : 'No Open Cases'}
            </span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* Upcoming Vaccines */}
        <Link
          to="/farmer/vaccination"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-200/90 shadow-sm hover:border-amber-500/40 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {d.stats.upcomingVaccines}
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Syringe className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {upcomingVaccinesCount}
          </div>
          <div className="text-[11px] text-amber-800 font-semibold mt-1 flex items-center gap-1">
            <span>
              {language === 'mr'
                ? 'वेळापत्रक पहा'
                : language === 'hi'
                ? 'शेड्यूल देखें'
                : 'View Schedule'}
            </span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        {/* New Advisories */}
        <Link
          to="/farmer/advisories"
          className="p-4 sm:p-5 rounded-3xl bg-white border border-gray-200/90 shadow-sm hover:border-blue-500/40 hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {d.stats.activeAdvisories}
            </span>
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Bell className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-2">
            {advisories.length}
          </div>
          <div className="text-[11px] text-blue-700 font-semibold mt-1 flex items-center gap-1">
            <span>
              {language === 'mr'
                ? 'सल्ला वाचा'
                : language === 'hi'
                ? 'सलाह पढ़ें'
                : 'Read Advice'}
            </span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* 4 Quick Action Cards */}
      <div className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-gray-900">
          {d.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            to="/farmer/animals/add"
            className="p-4 sm:p-5 rounded-3xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.registerAnimal.title}
              </div>
              <p className="text-xs text-gray-600 mt-0.5 leading-snug">
                {d.quickActions.registerAnimal.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/farmer/report"
            className="p-4 sm:p-5 rounded-3xl bg-red-50/80 hover:bg-red-100/80 border border-red-200 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.reportProblem.title}
              </div>
              <p className="text-xs text-gray-600 mt-0.5 leading-snug">
                {d.quickActions.reportProblem.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/farmer/cases"
            className="p-4 sm:p-5 rounded-3xl bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.viewCases.title}
              </div>
              <p className="text-xs text-gray-600 mt-0.5 leading-snug">
                {d.quickActions.viewCases.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/farmer/vaccination"
            className="p-4 sm:p-5 rounded-3xl bg-amber-50/70 hover:bg-amber-100/70 border border-amber-200 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.vaccinationSchedule.title}
              </div>
              <p className="text-xs text-gray-600 mt-0.5 leading-snug">
                {d.quickActions.vaccinationSchedule.desc}
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Two-Column Grid: Recent Cases & Upcoming Vaccines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Cases */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-red-600" />
              <span>{d.recentCasesTitle}</span>
            </h3>
            <Link
              to="/farmer/cases"
              className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1"
            >
              <span>{d.viewAllCases}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentCases.length > 0 ? (
              recentCases.map((item) => (
                <Link
                  key={item.id}
                  to="/farmer/cases"
                  className="p-3.5 rounded-2xl bg-gray-50 hover:bg-brand-soft/40 border border-gray-100 flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-gray-900 truncate">
                        {item.animalName}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400">
                        #{item.id}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">
                      {item.description}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <CaseStatusBadge status={item.status} size="sm" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-gray-400">
                {language === 'mr' ? 'कोणतीही सक्रिय केस नाही' : language === 'hi' ? 'कोई सक्रिय केस नहीं' : 'No active cases'}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Vaccines */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              <Syringe className="w-4 h-4 text-amber-600" />
              <span>{d.upcomingVaccinesTitle}</span>
            </h3>
            <Link
              to="/farmer/vaccination"
              className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1"
            >
              <span>{d.viewAllVaccines}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {upcomingVaccines.length > 0 ? (
              upcomingVaccines.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs sm:text-sm text-gray-900">
                      {item.animalName} • {item.vaccineName}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-amber-700" />
                      <span>
                        {language === 'mr' ? 'देय तारीख:' : language === 'hi' ? 'नियत तिथि:' : 'Due Date:'}{' '}
                        <strong>{item.dueDate}</strong>
                      </span>
                    </div>
                  </div>
                  <Link
                    to="/farmer/vaccination"
                    className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                  >
                    {language === 'mr' ? 'पहा' : language === 'hi' ? 'देखें' : 'View'}
                  </Link>
                </div>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-gray-400">
                {t.farmerModule.vaccination.emptyTitle || (language === 'mr' ? 'कोणतेही आगामी लसीकरण नाही' : language === 'hi' ? 'कोई आगामी टीकाकरण नहीं' : 'No upcoming vaccinations')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Advisory Banner */}
      {topAdvisory && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-blue-50 via-teal-50 to-emerald-50 border border-blue-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-700 text-white">
                  {d.latestAdvisoryTitle}
                </span>
                <span className="text-xs text-gray-400 font-medium">{topAdvisory.publishDate}</span>
              </div>
              <h4 className="font-bold text-sm sm:text-base text-gray-900 mt-1">
                {topAdvisory.title}
              </h4>
              <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">
                {topAdvisory.summary}
              </p>
            </div>
          </div>

          <Link
            to="/farmer/advisories"
            className="shrink-0 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-xs"
          >
            {d.viewAllAdvisories}
          </Link>
        </div>
      )}
    </div>
  );
};

