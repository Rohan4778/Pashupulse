import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SectionHeading } from '../components/common/SectionHeading';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DynamicIcon } from '../components/common/DynamicIcon';

export const HowItWorks: React.FC = () => {
  const { t } = useLanguage();
  const page = t.howItWorksPage;

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 lg:space-y-20">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
          <Badge variant="green" size="md" icon={<Sparkles className="w-4 h-4 text-emerald-600" />}>
            {page.badge}
          </Badge>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {page.heading}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-gray-600 leading-relaxed px-2">
            {page.subheading}
          </p>

          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-xs sm:text-sm text-emerald-900 leading-relaxed text-left sm:text-center mt-4 sm:mt-6 shadow-2xs">
            {page.intro}
          </div>
        </div>

        {/* 10-Stage Surveillance Lifecycle Timeline */}
        <div className="space-y-8 sm:space-y-10">
          <SectionHeading
            badge="Continuous Surveillance Cycle"
            badgeVariant="brand"
            title={page.lifecycleHeading}
            subtitle={page.lifecycleSubheading}
            align="center"
          />

          <div className="relative">
            {/* Connecting Vertical Line for desktop/tablet */}
            <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-0.5 bg-gradient-to-b from-brand-medium via-brand-light to-brand-teal -translate-x-1/2 opacity-30 pointer-events-none" />

            <div className="space-y-5 sm:space-y-8">
              {page.lifecycleSteps.map((step, idx: number) => {
                const isEven = idx % 2 === 1;

                return (
                  <div
                    key={idx}
                    className={`relative flex flex-col md:flex-row items-center gap-4 sm:gap-6 md:gap-12 ${
                      isEven ? 'md:flex-row-reverse' : ''
                    }`}
                  >
                    {/* Content Card (Left or Right on desktop) */}
                    <div className="w-full md:w-1/2">
                      <Card
                        variant="default"
                        hoverEffect
                        className="p-5 sm:p-7 border-gray-200/90 shadow-sm relative group bg-white"
                      >
                        <div className="flex items-center justify-between mb-2 sm:mb-3">
                          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-brand-teal bg-brand-soft px-2.5 py-1 rounded-md">
                            {step.actor}
                          </span>
                          <span className="text-lg sm:text-xl font-black text-brand-deep/30 font-mono">
                            {step.number}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 leading-snug">
                          {step.title}
                        </h3>

                        <p className="mt-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
                          {step.desc}
                        </p>
                      </Card>
                    </div>

                    {/* Center Step Badge / Node */}
                    <div className="relative z-10 flex items-center justify-center shrink-0 my-1 md:my-0">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-brand-deep text-white flex items-center justify-center shadow-md shadow-brand-deep/20 font-bold border-2 border-white ring-4 ring-brand-soft">
                        <DynamicIcon name={step.iconName} className="w-5 h-5 sm:w-6 sm:h-6 text-brand-mint" />
                      </div>
                    </div>

                    {/* Empty placeholder for grid balance on desktop */}
                    <div className="hidden md:block w-1/2" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Navigation CTA */}
        <div className="p-6 sm:p-10 lg:p-12 rounded-3xl bg-brand-darkest text-white text-center space-y-4 sm:space-y-6 shadow-xl">
          <div className="inline-flex">
            <Badge variant="brand" size="md">
              Get Connected
            </Badge>
          </div>

          <h2 className="text-xl sm:text-3xl md:text-4xl font-bold text-white max-w-2xl mx-auto leading-snug">
            Ready to experience the platform?
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-gray-300 max-w-xl mx-auto px-2">
            Join thousands of livestock keepers and veterinary doctors in modern disease surveillance.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2">
            <Button to="/signup" variant="primary" size="md" icon={<ArrowRight className="w-4 h-4" />}>
              {t.getStarted}
            </Button>
            <Button to="/features" variant="white" size="md">
              {t.viewAllFeatures}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
