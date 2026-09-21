import React from 'react';
import { ArrowRight, ShieldCheck, Activity, Stethoscope, HeartPulse, Sparkles, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const HeroSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft/40 via-white to-white pt-8 sm:pt-16 pb-12 sm:pb-24 border-b border-gray-100">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#1b4332_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-8 items-center">
          {/* Left Column: Heading, Subheading & Action Buttons */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-8 text-center lg:text-left">
            <div className="inline-flex">
              <Badge variant="green" size="md" icon={<Sparkles className="w-4 h-4 text-emerald-600" />}>
                {t.home.hero.badge}
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-[1.15]">
              <span className="block">{t.home.hero.heading.split('.')[0]}.</span>
              <span className="text-brand-deep block mt-1">
                {t.home.hero.heading.split('.')[1] || 'Faster Disease Response.'}
              </span>
            </h1>

            <p className="text-sm sm:text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
              {t.home.hero.subheading}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1 sm:pt-2">
              <Button
                to="/signup"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                icon={<ArrowRight className="w-5 h-5" />}
              >
                {t.home.hero.primaryBtn}
              </Button>

              <Button
                to="/how-it-works"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                {t.home.hero.secondaryBtn}
              </Button>
            </div>

            {/* Value bullets for rural trust */}
            <div className="pt-3 sm:pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-left">
              <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{t.home.hero.keyPoints.livestock}</span>
              </div>
              <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{t.home.hero.keyPoints.earlyDetection}</span>
              </div>
              <div className="flex items-start gap-2 text-xs sm:text-sm text-gray-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{t.home.hero.keyPoints.connectedVets}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Animal Health Surveillance Dashboard Showcase */}
          <div className="lg:col-span-5 relative w-full">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Decorative Blur Backing */}
              <div className="absolute -inset-2 bg-gradient-to-r from-brand-pale to-emerald-200 rounded-3xl blur-2xl opacity-40 -z-10 pointer-events-none" />

              {/* Main Visual Card */}
              <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-xl shadow-brand-deep/5 p-4 sm:p-6 space-y-4 sm:space-y-5">
                {/* Visual Header */}
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 sm:pb-4">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-soft flex items-center justify-center text-brand-deep font-bold shrink-0">
                      <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-brand-medium" />
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">
                        Live Surveillance Status
                      </div>
                      <div className="text-[11px] sm:text-xs text-gray-500">Village & Taluka Network</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    Active
                  </span>
                </div>

                {/* Livestock Coverage Preview */}
                <div className="space-y-2">
                  <div className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Protected Livestock Categories
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="bg-brand-canvas p-2 sm:p-2.5 rounded-xl text-center border border-gray-100">
                      <div className="text-lg sm:text-xl mb-0.5">🐄</div>
                      <div className="text-[11px] font-semibold text-gray-800">Cattle</div>
                    </div>
                    <div className="bg-brand-canvas p-2 sm:p-2.5 rounded-xl text-center border border-gray-100">
                      <div className="text-lg sm:text-xl mb-0.5">🐃</div>
                      <div className="text-[11px] font-semibold text-gray-800">Buffalo</div>
                    </div>
                    <div className="bg-brand-canvas p-2 sm:p-2.5 rounded-xl text-center border border-gray-100">
                      <div className="text-lg sm:text-xl mb-0.5">🐐</div>
                      <div className="text-[11px] font-semibold text-gray-800">Goat/Sheep</div>
                    </div>
                    <div className="bg-brand-canvas p-2 sm:p-2.5 rounded-xl text-center border border-gray-100">
                      <div className="text-lg sm:text-xl mb-0.5">🐓</div>
                      <div className="text-[11px] font-semibold text-gray-800">Poultry</div>
                    </div>
                  </div>
                </div>

                {/* Simulated Surveillance Notification Cards */}
                <div className="space-y-2 sm:space-y-2.5 pt-1">
                  {/* Item 1 */}
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5 sm:gap-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
                      <Stethoscope className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-xs flex-1">
                      <div className="font-bold text-emerald-950">Field Examination Scheduled</div>
                      <div className="text-emerald-800 mt-0.5 text-[11px] sm:text-xs">
                        Veterinary Officer assigned to reported dairy cow in Ward 4.
                      </div>
                    </div>
                  </div>

                  {/* Item 2 */}
                  <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5 sm:gap-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-blue-100 text-blue-800 shrink-0">
                      <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-xs flex-1">
                      <div className="font-bold text-blue-950">FMD Vaccine Drive Alert</div>
                      <div className="text-blue-800 mt-0.5 text-[11px] sm:text-xs">
                        Booster vaccination camp organized across block dispensaries.
                      </div>
                    </div>
                  </div>

                  {/* Item 3 */}
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-2.5 sm:p-3 flex items-start gap-2.5 sm:gap-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0">
                      <HeartPulse className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-xs flex-1">
                      <div className="font-bold text-amber-950">Early Symptom Triage Active</div>
                      <div className="text-amber-800 mt-0.5 text-[11px] sm:text-xs">
                        Voice & photo reports analyzed for prompt veterinary triage.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
