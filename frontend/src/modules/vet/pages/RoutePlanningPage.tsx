import React from 'react';
import { Clock, CheckCircle2, Navigation } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useVetStore } from '../store/useVetStore';
import { RouteMapCard } from '../components/RouteMapCard';

export const RoutePlanningPage: React.FC = () => {
  const { t } = useLanguage();
  const { routeStops, toggleRouteStopVisited } = useVetStore();

  const rp = t.vetModule.routePlanning;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {rp.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{rp.subtitle}</p>
      </div>

      {/* Schematic Route Map Card */}
      <RouteMapCard stops={routeStops} onToggleVisited={toggleRouteStopVisited} />

      {/* Detailed Stop Itinerary List */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-4">
        <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-medium" />
          <span>{rp.todaysScheduleTitle}</span>
        </h3>

        <div className="space-y-3">
          {routeStops.map((stop, idx) => (
            <div
              key={stop.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                stop.completed
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : 'bg-gray-50/80 border-gray-200 hover:border-brand-teal/40'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                    stop.completed
                      ? 'bg-emerald-600 text-white'
                      : stop.priority === 'critical'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {stop.completed ? <CheckCircle2 className="w-6 h-6" /> : `0${idx + 1}`}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-gray-500">
                      {stop.time}
                    </span>
                    <span className="font-extrabold text-base text-gray-900">
                      {stop.village}
                    </span>
                    {stop.priority === 'critical' && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-red-100 text-red-800 border border-red-300">
                        CRITICAL EPIDEMIC STOP
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-gray-700 font-medium">
                    Farm: <strong>{stop.farmerName}</strong> • Patient: {stop.animalName}
                  </div>

                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-brand-medium" />
                    <span>Purpose: {stop.purpose}</span>
                  </div>
                </div>
              </div>

              {/* Toggle Visited Button */}
              <button
                type="button"
                onClick={() => toggleRouteStopVisited(stop.id)}
                className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                  stop.completed
                    ? 'bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                    : 'bg-brand-deep hover:bg-brand-medium text-white'
                }`}
              >
                {stop.completed ? rp.visitedBadge : rp.markVisitedBtn}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

