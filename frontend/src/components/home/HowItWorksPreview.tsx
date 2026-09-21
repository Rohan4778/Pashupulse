import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { Button } from '../common/Button';
import { DynamicIcon } from '../common/DynamicIcon';

export const HowItWorksPreview: React.FC = () => {
  const { t } = useLanguage();
  const preview = t.home.howItWorksPreview;

  return (
    <section className="py-12 sm:py-20 lg:py-24 bg-brand-soft/20 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={preview.badge}
          badgeVariant="green"
          title={preview.heading}
          subtitle={preview.subheading}
          align="center"
        />

        {/* 5-Step Process Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5 mb-8 sm:mb-12">
          {preview.steps.map((step, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xl sm:text-2xl font-black text-brand-light font-mono">
                    {step.step}
                  </span>
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-soft flex items-center justify-center text-brand-deep group-hover:bg-brand-deep group-hover:text-white transition-colors">
                    <DynamicIcon name={step.iconName} className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                </div>

                <div>
                  <div className="text-[11px] sm:text-xs font-semibold text-brand-teal uppercase tracking-wide">
                    {step.subtitle}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 mt-0.5">{step.title}</h3>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] font-medium text-gray-400">
                <span>Step {idx + 1} of 5</span>
              </div>
            </div>
          ))}
        </div>

        {/* Learn More CTA linking to /how-it-works */}
        <div className="text-center">
          <Button
            to="/how-it-works"
            variant="primary"
            size="md"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {preview.ctaBtn}
          </Button>
        </div>
      </div>
    </section>
  );
};
