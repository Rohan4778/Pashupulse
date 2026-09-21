import React from 'react';
import { Navigation, Compass, CheckCircle2 } from 'lucide-react';
import { RouteStop } from '../types/vet.types';
import { useLanguage } from '../../../i18n/LanguageContext';

interface RouteMapCardProps {
  stops: RouteStop[];
  onToggleVisited: (id: string) => void;
}

export const RouteMapCard: React.FC<RouteMapCardProps> = ({ stops, onToggleVisited }) => {
  const { t } = useLanguage();
  const rp = t.vetModule.routePlanning;

  return (
    <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 space-y-6">
      {/* Header & Map Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="font-extrabold text-base sm:text-lg text-gray-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-brand-medium" />
            <span>{rp.mapPlaceholderTitle}</span>
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">{rp.mapPlaceholderSubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-teal-50 text-teal-800 font-bold text-xs border border-teal-200">
            {rp.totalDistance}
          </span>
        </div>
      </div>

      {/* Schematic Interactive Map Area */}
      <div className="relative h-64 sm:h-72 w-full rounded-3xl bg-slate-900 p-6 overflow-hidden flex flex-col justify-between shadow-inner border border-slate-800 text-white">
        {/* Map Grid Pattern background */}
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Top Floating Map Info */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-bold">
            <Navigation className="w-3.5 h-3.5 text-brand-mint animate-pulse" />
            <span>Live Sector: Shirwal-Karad Transit Route</span>
          </div>

          <div className="text-[10px] font-mono text-slate-400">
            SATARA CLUSTER #4
          </div>
        </div>

        {/* Visual Route Nodes & Dotted Path */}
        <div className="relative z-10 my-auto py-2">
          <div className="flex items-center justify-between relative">
            {/* Connecting line */}
            <div className="absolute top-1/2 left-8 right-8 h-0.5 -translate-y-1/2 border-t-2 border-dashed border-teal-400/60 z-0" />

            {stops.map((stop, i) => (
              <div key={stop.id} className="relative z-10 flex flex-col items-center group">
                <button
                  type="button"
                  onClick={() => onToggleVisited(stop.id)}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm transition-all shadow-lg ${
                    stop.completed
                      ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/30'
                      : stop.priority === 'critical'
                      ? 'bg-red-600 text-white ring-4 ring-red-600/30 animate-bounce'
                      : 'bg-brand-medium text-white ring-4 ring-teal-500/20'
                  }`}
                  title={stop.completed ? 'Mark unvisited' : 'Mark visited'}
                >
                  {stop.completed ? <CheckCircle2 className="w-6 h-6" /> : `0${i + 1}`}
                </button>

                <div className="text-center mt-2 space-y-0.5">
                  <div className="font-bold text-xs text-white max-w-[90px] truncate">
                    {stop.village}
                  </div>
                  <div className="text-[10px] text-teal-300 font-mono">
                    {stop.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom map status */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-2">
          <span>Target Dispensary: Shirwal Central</span>
          <span>Coverage Status: {stops.filter((s) => s.completed).length} / {stops.length} Complete</span>
        </div>
      </div>
    </div>
  );
};

