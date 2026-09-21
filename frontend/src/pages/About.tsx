import React from 'react';
import { Sparkles, Quote, CheckCircle2, ShieldCheck, HeartHandshake, ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SectionHeading } from '../components/common/SectionHeading';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { DynamicIcon } from '../components/common/DynamicIcon';

export const About: React.FC = () => {
  const { t } = useLanguage();
  const page = t.aboutPage;

  return (
    <div className="py-8 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 lg:space-y-24">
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

        {/* Section 1: Why This Platform Is Needed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <Badge variant="brand" size="sm">
              Grassroots Context
            </Badge>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-snug">
              {page.whyNeeded.heading}
            </h2>
            <div className="space-y-3 text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed">
              {page.whyNeeded.content.map((para: string, idx: number) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-emerald-50/70 border-2 border-emerald-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-3 sm:space-y-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-700/20 shrink-0">
                  <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base sm:text-lg">One-Health Alignment</h3>
                  <p className="text-[11px] sm:text-xs text-gray-600">Protecting Animals, Humans & the Environment</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                Over 60% of emerging infectious diseases in humans originate in animals. By monitoring animal health at the village cowshed level, we safeguard both agricultural productivity and national public health.
              </p>

              <div className="pt-2 border-t border-emerald-200/60 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <HeartHandshake className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Dedicated to grassroots empowerment</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Current Challenges */}
        <div>
          <SectionHeading
            badge="Root Problems"
            badgeVariant="amber"
            title={page.challenges.heading}
            subtitle="The critical bottlenecks preventing rapid livestock disease containment today."
            align="center"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {page.challenges.items.map((ch: { title: string; desc: string }, idx: number) => (
              <Card
                key={idx}
                variant="default"
                hoverEffect
                className="p-5 sm:p-6 flex flex-col justify-between border-gray-200/90 bg-white"
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <span className="text-[11px] sm:text-xs font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    Challenge 0{idx + 1}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 leading-snug">{ch.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{ch.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Section 3: Who The Platform Serves */}
        <div className="bg-brand-soft/30 rounded-3xl p-5 sm:p-8 lg:p-12 border border-brand-pale">
          <SectionHeading
            badge="Stakeholders"
            badgeVariant="green"
            title={page.whoWeServe.heading}
            subtitle="Providing targeted interfaces and workflows for every member of the veterinary ecosystem."
            align="center"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {page.whoWeServe.items.map((stakeholder: { title: string; desc: string; iconName: string }, idx: number) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200/90 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-brand-soft flex items-center justify-center text-brand-deep">
                    <DynamicIcon name={stakeholder.iconName} className="w-5 h-5 sm:w-6 sm:h-6 text-brand-medium" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900">{stakeholder.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {stakeholder.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Why Early Detection Matters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-brand-deep text-white space-y-3 sm:space-y-4 shadow-xl shadow-brand-deep/15">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-brand-mint">
                Critical Advantage
              </span>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-snug">
                {page.whyEarlyDetection.heading}
              </h2>
              <p className="text-xs sm:text-sm text-brand-soft leading-relaxed">
                {page.whyEarlyDetection.content}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
            {page.whyEarlyDetection.points.map((pt: string, idx: number) => (
              <div
                key={idx}
                className="p-3.5 sm:p-5 rounded-2xl bg-white border border-gray-200/90 shadow-xs flex items-center gap-3 sm:gap-4 hover:border-brand-teal transition-colors"
              >
                <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700" />
                </div>
                <span className="text-xs sm:text-sm md:text-base font-medium text-gray-800">{pt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Vision & Core Values */}
        <div className="border-t border-gray-200/80 pt-10 sm:pt-16 space-y-8 sm:space-y-12">
          {/* Vision Quote Banner */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-brand-deep via-brand-medium to-brand-teal p-6 sm:p-10 lg:p-12 text-white shadow-xl text-center space-y-3 sm:space-y-4">
            <Quote className="w-8 h-8 sm:w-12 sm:h-12 text-brand-mint/40 mx-auto" />
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-brand-mint">
              {page.vision.heading}
            </h3>
            <blockquote className="text-base sm:text-xl md:text-2xl lg:text-3xl font-semibold leading-relaxed max-w-3xl mx-auto italic text-white/95">
              "{page.vision.quote}"
            </blockquote>
          </div>

          {/* Core Values */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {page.vision.coreValues.map((val: { title: string; desc: string }, idx: number) => (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-gray-200/90 shadow-xs space-y-1.5 sm:space-y-2 hover:shadow-md transition-all"
              >
                <span className="text-xs font-mono font-bold text-brand-teal">
                  Value 0{idx + 1}
                </span>
                <h4 className="text-base sm:text-lg font-bold text-gray-900">{val.title}</h4>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation CTA */}
        <div className="text-center pt-2 sm:pt-4">
          <Button to="/signup" variant="primary" size="lg" icon={<ArrowRight className="w-4 h-4" />}>
            {t.getStarted}
          </Button>
        </div>
      </div>
    </div>
  );
};
