import React from 'react';
import { ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../common/Button';

export const CtaSection: React.FC = () => {
  const { t } = useLanguage();
  const cta = t.home.cta;

  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-brand-deep via-brand-medium to-brand-teal text-white relative overflow-hidden">
      {/* Subtle Background Rings */}
      <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-white/5 pointer-events-none blur-xl" />
      <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-brand-light/10 pointer-events-none blur-xl" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6 sm:space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-brand-mint text-xs sm:text-sm font-semibold backdrop-blur-sm border border-white/15">
          <HeartHandshake className="w-4 h-4" />
          <span>Unified Animal Health Ecosystem</span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mx-auto">
          {cta.heading}
        </h2>

        <p className="text-base sm:text-lg text-brand-soft/90 max-w-2xl mx-auto font-normal leading-relaxed">
          {cta.subheading}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 pt-2">
          <Button
            to="/signup"
            variant="white"
            size="lg"
            className="w-full sm:w-auto"
            icon={<ArrowRight className="w-5 h-5 text-brand-deep" />}
          >
            {cta.primaryBtn}
          </Button>

          <Button
            to="/how-it-works"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto text-white border-white/40 hover:bg-white/10 hover:border-white"
          >
            {cta.secondaryBtn}
          </Button>
        </div>

        <div className="pt-4 flex items-center justify-center gap-2 text-xs text-brand-pale">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          <span>Smart India Hackathon Initiative • Open for Farmers, Vets & Officers</span>
        </div>
      </div>
    </section>
  );
};

