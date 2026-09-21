import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { DynamicIcon } from '../common/DynamicIcon';

export const ImpactSection: React.FC = () => {
  const { t } = useLanguage();
  const impact = t.home.impact;

  const getPillarColor = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
          badge: 'text-emerald-700 bg-emerald-50',
        };
      case 1:
        return {
          iconBg: 'bg-teal-50 text-teal-700 border-teal-200/80',
          badge: 'text-teal-700 bg-teal-50',
        };
      case 2:
        return {
          iconBg: 'bg-blue-50 text-blue-700 border-blue-200/80',
          badge: 'text-blue-700 bg-blue-50',
        };
      case 3:
      default:
        return {
          iconBg: 'bg-purple-50 text-purple-700 border-purple-200/80',
          badge: 'text-purple-700 bg-purple-50',
        };
    }
  };

  return (
    <section className="py-14 sm:py-20 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <SectionHeading
          badge={impact.badge}
          badgeVariant="amber"
          title={impact.heading}
          subtitle={impact.subheading}
          align="center"
        />

        {/* 4 Conceptual Value Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {impact.items.map((item, idx) => {
            const colors = getPillarColor(idx);
            return (
              <div
                key={item.id}
                className="bg-slate-50/50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-gray-200/90 shadow-2xs hover:shadow-md hover:border-brand-teal/40 hover:bg-white transition-all duration-200 flex flex-col justify-between group"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-2xs ${colors.iconBg}`}
                    >
                      <DynamicIcon name={item.iconName} className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md border border-gray-100 ${colors.badge}`}
                    >
                      Pillar 0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-gray-900 leading-snug group-hover:text-brand-deep transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
