import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Stethoscope,
  CheckCircle2,
  Syringe,
  Compass,
  FlaskConical,
  ArrowRight,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useVetStore } from '../store/useVetStore';
import { CaseStatusBadge } from '../components/CaseStatusBadge';

export const VetDashboard: React.FC = () => {
  const { t } = useLanguage();
  const { cases, vaccinations, routeStops, fetchVetData } = useVetStore();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const d = t.vetModule.dashboard;

  const totalCasesCount = cases.length;
  const pendingCasesCount = cases.filter((c) => c.status === 'pending').length;
  const underReviewCount = cases.filter((c) => c.status === 'under_review').length;
  const resolvedCount = cases.filter((c) => c.status === 'resolved').length;
  const upcomingVaccinesCount = vaccinations.filter((v) => v.status === 'upcoming').length;
  const pendingVisitsCount = routeStops.filter((r) => !r.completed).length;

  const priorityCases = cases.filter(
    (c) => c.status === 'pending' || c.status === 'escalated' || c.priority === 'critical'
  );

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner Card */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-teal-950 to-brand-deep rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-950/15 border border-teal-800/30">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-teal-200 border border-white/20">
            <Sparkles className="w-3.5 h-3.5 text-brand-mint" />
            <span>{d.welcomeBadge}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {d.welcomeTitle}
          </h1>

          <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed font-medium">
            {d.welcomeSub}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to="/vet/cases"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <ClipboardList className="w-4 h-4" />
              <span>{d.quickActions.viewCases.title}</span>
            </Link>

            <Link
              to="/vet/examination"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-xs sm:text-sm border border-white/20 transition-all active:scale-95"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{d.quickActions.newExam.title}</span>
            </Link>
          </div>
        </div>

        {/* Decorative background orb */}
        <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />
      </div>

      {/* 6 KPI Stat Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Cases */}
        <div className="p-4 rounded-3xl bg-white border border-gray-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.totalCases}
            </span>
            <ClipboardList className="w-4 h-4 text-gray-400" />
          </div>
          <div className="text-2xl font-extrabold text-gray-900">{totalCasesCount}</div>
        </div>

        {/* Pending Triage */}
        <div className="p-4 rounded-3xl bg-amber-50/80 border border-amber-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.pendingCases}
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-900">{pendingCasesCount}</div>
        </div>

        {/* Under Review */}
        <div className="p-4 rounded-3xl bg-blue-50/80 border border-blue-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-blue-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.underReview}
            </span>
            <Stethoscope className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-blue-900">{underReviewCount}</div>
        </div>

        {/* Resolved Cases */}
        <div className="p-4 rounded-3xl bg-emerald-50/80 border border-emerald-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.resolvedCases}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-900">{resolvedCount}</div>
        </div>

        {/* Vaccination Targets */}
        <div className="p-4 rounded-3xl bg-purple-50/80 border border-purple-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-purple-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.vaccinationTasks}
            </span>
            <Syringe className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-purple-900">{upcomingVaccinesCount}</div>
        </div>

        {/* Today's Visits */}
        <div className="p-4 rounded-3xl bg-teal-50/80 border border-teal-200/90 shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-teal-800">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              {d.stats.todaysVisits}
            </span>
            <Compass className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-teal-900">{pendingVisitsCount}</div>
        </div>
      </div>

      {/* 4 Quick Clinical Action Cards */}
      <div className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-gray-900">
          {d.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            to="/vet/cases"
            className="p-4 sm:p-5 rounded-3xl bg-white hover:bg-teal-50/60 border border-gray-200/90 hover:border-teal-400/60 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.viewCases.title}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                {d.quickActions.viewCases.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/vet/examination"
            className="p-4 sm:p-5 rounded-3xl bg-white hover:bg-teal-50/60 border border-gray-200/90 hover:border-teal-400/60 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.newExam.title}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                {d.quickActions.newExam.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/vet/vaccination"
            className="p-4 sm:p-5 rounded-3xl bg-white hover:bg-teal-50/60 border border-gray-200/90 hover:border-teal-400/60 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <Syringe className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.vaccinationTasks.title}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                {d.quickActions.vaccinationTasks.desc}
              </p>
            </div>
          </Link>

          <Link
            to="/vet/samples"
            className="p-4 sm:p-5 rounded-3xl bg-white hover:bg-teal-50/60 border border-gray-200/90 hover:border-teal-400/60 transition-all flex items-start gap-3.5 group shadow-2xs"
          >
            <div className="w-10 h-10 rounded-2xl bg-brand-deep text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm">
                {d.quickActions.sampleCollection.title}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">
                {d.quickActions.sampleCollection.desc}
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Two-Column Grid: Priority Emergency Triage & Route Planning Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Triage Feed */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              <span>{d.priorityTriageTitle}</span>
            </h3>
            <Link
              to="/vet/cases"
              className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1"
            >
              <span>{d.viewAllCases}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {priorityCases.map((item) => (
              <Link
                key={item.id}
                to={`/vet/cases/${item.id}`}
                className="p-3.5 rounded-2xl bg-gray-50 hover:bg-teal-50/50 border border-gray-200/80 flex flex-col justify-between gap-2 transition-colors block group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-gray-800">
                        #{item.id}
                      </span>
                      <span className="font-extrabold text-sm text-gray-900">
                        {item.animalName}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({item.animalType} • {item.breed})
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      Farmer: <strong>{item.farmerName}</strong> • {item.village}
                    </div>
                  </div>
                  <CaseStatusBadge status={item.status} size="sm" />
                </div>

                <p className="text-xs text-gray-600 line-clamp-1 italic">
                  "{item.description}"
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Today's Route Stops Preview */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
              <Compass className="w-4 h-4 text-teal-700" />
              <span>{d.routeOverviewTitle}</span>
            </h3>
            <Link
              to="/vet/route-planning"
              className="text-xs font-bold text-brand-teal hover:underline flex items-center gap-1"
            >
              <span>{d.viewRoutePlan}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {routeStops.map((stop, idx) => (
              <div
                key={stop.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  stop.completed
                    ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-gray-900">
                      {stop.village} — {stop.farmerName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {stop.purpose}
                    </div>
                  </div>
                </div>

                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-700">
                  {stop.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

