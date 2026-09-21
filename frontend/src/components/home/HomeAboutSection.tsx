import React from 'react';
import { ArrowRight, Globe2, ShieldCheck, HeartHandshake, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { Button } from '../common/Button';

export const HomeAboutSection: React.FC = () => {
  const { t } = useLanguage();
  const ao = t.home.aboutOverview;

  return (
    <section className="py-14 sm:py-20 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <SectionHeading
          badge={ao.badge}
          badgeVariant="amber"
          title={ao.heading}
          subtitle={ao.subheading}
          align="center"
        />

        {/* 2 Focused Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Card 1: One-Health Integration */}
          <div className="bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-emerald-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 shrink-0">
                  <Globe2 className="w-5 h-5 text-emerald-100" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base sm:text-lg">
                    {ao.oneHealthTitle}
                  </h3>
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                    Animal Health = Human Health
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal">
                {ao.oneHealthDesc}
              </p>
            </div>

            <div className="pt-3 border-t border-emerald-200/60 flex items-center gap-2 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Protects rural agriculture, food safety, and community biosecurity</span>
            </div>
          </div>

          {/* Card 2: Grassroots to Governance */}
          <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-brand-deep rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-md space-y-4 flex flex-col justify-between border border-teal-800/40">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center border border-white/20 shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base sm:text-lg">
                    {ao.grassrootsTitle}
                  </h3>
                  <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider">
                    Zero-Delay Digital Pipeline
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed font-normal">
                {ao.grassrootsDesc}
              </p>
            </div>

            <div className="pt-3 border-t border-teal-800/60 flex items-center gap-2 text-xs font-bold text-brand-mint">
              <HeartHandshake className="w-4 h-4 text-brand-mint shrink-0" />
              <span>Smart India Hackathon Initiative for national veterinary modernization</span>
            </div>
          </div>
        </div>

        {/* Action Link to /about */}
        <div className="text-center pt-1 sm:pt-2">
          <Button
            to="/about"
            variant="outline"
            size="md"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {ao.ctaBtn}
          </Button>
        </div>
      </div>
    </section>
  );
};

