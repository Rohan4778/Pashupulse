import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { DynamicIcon } from '../common/DynamicIcon';

export const FeaturesPreview: React.FC = () => {
  const { t } = useLanguage();
  const features = t.home.featuresPreview;

  return (
    <section className="py-16 sm:py-24 bg-brand-soft/20 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={features.badge}
          badgeVariant="green"
          title={features.heading}
          subtitle={features.subheading}
          align="center"
        />

        {/* 12 Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mb-12">
          {features.items.map((item) => (
            <Card
              key={item.id}
              variant="default"
              hoverEffect
              className="p-5 flex flex-col justify-between border-gray-200/80 bg-white"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center text-brand-deep">
                  <DynamicIcon name={item.iconName} className="w-5 h-5 text-brand-medium" />
                </div>
                <h3 className="font-bold text-gray-900 text-base leading-snug">{item.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* View All Features Button linking to /features */}
        <div className="text-center">
          <Button
            to="/features"
            variant="outline"
            size="lg"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {features.ctaBtn}
          </Button>
        </div>
      </div>
    </section>
  );
};

