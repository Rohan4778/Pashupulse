import React from 'react';
import { Clock, FileX, Network, HelpCircle, EyeOff, ArrowRight, ShieldCheck, CheckCircle, Wheat, Stethoscope, FlaskConical, Building2 } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Card } from '../common/Card';
import { SectionHeading } from '../common/SectionHeading';
import { Badge } from '../common/Badge';

export const ProblemSolutionSection: React.FC = () => {
  const { t } = useLanguage();
  const problem = t.home.problem;

  const problemCards = [
    {
      icon: <Clock className="w-5 h-5 text-amber-600" />,
      bgIcon: 'bg-amber-100/70',
      title: problem.issues.lateReporting.title,
      desc: problem.issues.lateReporting.desc,
    },
    {
      icon: <FileX className="w-5 h-5 text-red-600" />,
      bgIcon: 'bg-red-100/70',
      title: problem.issues.incompleteRecords.title,
      desc: problem.issues.incompleteRecords.desc,
    },
    {
      icon: <HelpCircle className="w-5 h-5 text-purple-600" />,
      bgIcon: 'bg-purple-100/70',
      title: problem.issues.diagnosticGaps.title,
      desc: problem.issues.diagnosticGaps.desc,
    },
    {
      icon: <Network className="w-5 h-5 text-blue-600" />,
      bgIcon: 'bg-blue-100/70',
      title: problem.issues.unconnectedCare.title,
      desc: problem.issues.unconnectedCare.desc,
    },
    {
      icon: <EyeOff className="w-5 h-5 text-slate-600" />,
      bgIcon: 'bg-slate-100/80',
      title: problem.issues.limitedVisibility.title,
      desc: problem.issues.limitedVisibility.desc,
    },
  ];

  const pipelineStages = [
    {
      role: '01',
      title: problem.pipeline.farmer.title,
      desc: problem.pipeline.farmer.desc,
      icon: <Wheat className="w-6 h-6 text-brand-deep" />,
      badge: 'Grassroots',
      color: 'border-emerald-200 bg-emerald-50/50',
    },
    {
      role: '02',
      title: problem.pipeline.vet.title,
      desc: problem.pipeline.vet.desc,
      icon: <Stethoscope className="w-6 h-6 text-brand-deep" />,
      badge: 'Field Clinic',
      color: 'border-teal-200 bg-teal-50/50',
    },
    {
      role: '03',
      title: problem.pipeline.lab.title,
      desc: problem.pipeline.lab.desc,
      icon: <FlaskConical className="w-6 h-6 text-brand-deep" />,
      badge: 'Diagnostics',
      color: 'border-blue-200 bg-blue-50/50',
    },
    {
      role: '04',
      title: problem.pipeline.government.title,
      desc: problem.pipeline.government.desc,
      icon: <Building2 className="w-6 h-6 text-brand-deep" />,
      badge: 'Surveillance',
      color: 'border-emerald-300 bg-emerald-100/60',
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Top: The Problem Breakdown */}
        <div>
          <SectionHeading
            badge={problem.badge}
            badgeVariant="amber"
            title={problem.heading}
            subtitle={problem.description}
            align="center"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {problemCards.map((item, idx) => (
              <Card
                key={idx}
                variant="default"
                hoverEffect
                className="flex flex-col border-gray-200/80 p-6"
              >
                <div className="flex items-center gap-3.5 mb-3.5">
                  <div className={`p-2.5 rounded-xl ${item.bgIcon}`}>{item.icon}</div>
                  <h3 className="font-bold text-gray-900 text-base leading-snug">{item.title}</h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </Card>
            ))}

            {/* Problem summary card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-brand-deep to-brand-medium text-white flex flex-col justify-between shadow-md shadow-brand-deep/10">
              <div className="space-y-2">
                <div className="inline-flex">
                  <Badge variant="brand" size="sm" className="bg-white/20 text-white border-white/30">
                    The Critical Impact
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-white">Why Unified Systems Save Livestock</h3>
                <p className="text-xs sm:text-sm text-brand-soft leading-relaxed">
                  Early detection in 1 herd prevents transmission to 100+ surrounding livestock holdings.
                </p>
              </div>
              <div className="pt-4 flex items-center gap-2 text-xs font-semibold text-brand-mint">
                <ShieldCheck className="w-4 h-4 text-brand-mint" />
                <span>One platform connecting everyone</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: The Solution Pipeline */}
        <div className="pt-6">
          <SectionHeading
            badge="The Unified Solution"
            badgeVariant="green"
            title={problem.solutionHeading}
            subtitle={problem.solutionSubheading}
            align="center"
          />

          {/* Connected Pipeline Flow */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {pipelineStages.map((stage, idx) => (
              <div
                key={idx}
                className={`relative rounded-2xl border-2 p-5 sm:p-6 transition-all duration-200 hover:shadow-lg ${stage.color} flex flex-col justify-between`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-3 bg-white rounded-xl shadow-xs border border-gray-100">
                      {stage.icon}
                    </div>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-md bg-brand-deep text-white">
                      {stage.role}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-teal block">
                      {stage.badge}
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 mt-0.5">
                      {stage.title}
                    </h4>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{stage.desc}</p>
                </div>

                {/* Arrow indicator on desktop between cards */}
                {idx < pipelineStages.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border border-brand-teal text-brand-deep items-center justify-center shadow-xs">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 text-center text-xs sm:text-sm text-gray-500 flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>
              Real-time synchronization across Farmer, Veterinary, Laboratory, and Government workflows.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

