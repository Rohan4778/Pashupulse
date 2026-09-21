import React from 'react';
import { ArrowRight, Smartphone, Stethoscope, Map, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { Button } from '../common/Button';

export const HomeFeaturesOverview: React.FC = () => {
  const { t } = useLanguage();
  const fo = t.home.featuresOverview;

  const getIcon = (name: string) => {
    switch (name) {
      case 'Smartphone':
        return <Smartphone className="w-5 h-5 text-emerald-700" />;
      case 'Stethoscope':
        return <Stethoscope className="w-5 h-5 text-teal-700" />;
      case 'Map':
        return <Map className="w-5 h-5 text-blue-700" />;
      case 'ShieldCheck':
      default:
        return <ShieldCheck className="w-5 h-5 text-amber-700" />;
    }
  };

  const getIconBg = (name: string) => {
    switch (name) {
      case 'Smartphone':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Stethoscope':
        return 'bg-teal-50 text-teal-700 border-teal-200/80';
      case 'Map':
        return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'ShieldCheck':
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
    }
  };

  return (
    <section className="py-14 sm:py-20 bg-slate-50/60 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <SectionHeading
          badge={fo.badge}
          badgeVariant="green"
          title={fo.heading}
          subtitle={fo.subheading}
          align="center"
        />

        {/* 4 Clean Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {fo.items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-gray-200/90 shadow-2xs hover:shadow-md hover:border-brand-teal/40 transition-all duration-200 flex flex-col justify-between group"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${getIconBg(
                      item.iconName
                    )}`}
                  >
                    {getIcon(item.iconName)}
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded-md">
                    {item.tag}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-gray-900 text-base leading-snug group-hover:text-brand-deep transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clean Link to /features */}
        <div className="text-center pt-1 sm:pt-2">
          <Button
            to="/features"
            variant="outline"
            size="md"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {fo.ctaBtn}
          </Button>
        </div>
      </div>
    </section>
  );
};

