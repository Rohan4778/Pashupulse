import React, { useState } from 'react';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DynamicIcon } from '../components/common/DynamicIcon';

export const Features: React.FC = () => {
  const { t } = useLanguage();
  const page = t.featuresPage;
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredCategories =
    activeCategory === 'all'
      ? page.categories
      : page.categories.filter((cat) => cat.id === activeCategory);

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-16">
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
        </div>

        {/* Category Filter Tabs */}
        <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
              activeCategory === 'all'
                ? 'bg-brand-deep text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            All Features
          </button>
          {page.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-brand-deep text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>

        {/* Categories Feature Breakdown */}
        <div className="space-y-12 sm:space-y-16 lg:space-y-20">
          {filteredCategories.map((category) => (
            <div key={category.id} className="space-y-5 sm:space-y-8">
              <div className="border-b border-gray-200/80 pb-3 sm:pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                      {category.title}
                    </h2>
                    <Badge variant="green" size="sm">
                      {category.badge}
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl">{category.description}</p>
                </div>
              </div>

              {/* Features Grid in this category */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {category.features.map((feature, fIdx: number) => (
                  <Card
                    key={fIdx}
                    variant="default"
                    hoverEffect
                    className="p-5 sm:p-6 flex flex-col justify-between border-gray-200/90 bg-white"
                  >
                    <div className="space-y-3">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-brand-soft flex items-center justify-center text-brand-deep">
                        <DynamicIcon name={feature.iconName} className="w-5 h-5 text-brand-medium" />
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                        {feature.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Standard Capability</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
        <div className="bg-gradient-to-r from-brand-soft via-emerald-50 to-brand-pale rounded-3xl p-6 sm:p-10 lg:p-12 border border-brand-pale text-center space-y-4 sm:space-y-5 shadow-xs">
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-brand-darkest">
            Want to see these tools in action?
          </h3>
          <p className="text-xs sm:text-sm md:text-base text-gray-700 max-w-xl mx-auto px-2">
            Get started by exploring our role-based application portals and see how animal health surveillance is transformed.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1 sm:pt-2">
            <Button to="/signup" variant="primary" size="md" icon={<ArrowRight className="w-4 h-4" />}>
              {t.getStarted}
            </Button>
            <Button to="/how-it-works" variant="outline" size="md">
              {t.seeHowItWorks}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
