import React from 'react';
import { ArrowLeft, Clock, Building2, CheckCircle2, ArrowRight, UserCheck } from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';

export const OfficerPlaceholder: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const content = t.placeholders.officer;

  return (
    <div className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border-2 border-blue-100 shadow-xl shadow-brand-deep/5 p-6 sm:p-12 text-center space-y-8 relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-400 via-brand-teal to-brand-deep" />

        <div className="space-y-4">
          <div className="inline-flex w-16 h-16 rounded-3xl bg-blue-50 text-blue-800 items-center justify-center shadow-inner mx-auto">
            <Building2 className="w-8 h-8 text-blue-700" />
          </div>

          <div className="space-y-2">
            <Badge variant="blue" size="md">
              {content.badge}
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              {content.title}
            </h1>
            <p className="text-base text-gray-600 max-w-xl mx-auto">{content.subtitle}</p>

            {user && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-900 border border-blue-200 text-xs font-semibold mt-2">
                <UserCheck className="w-4 h-4 text-blue-700" />
                <span>Authorized Officer: <strong>{user.name}</strong> ({user.jurisdiction || user.department || user.mobile})</span>
              </div>
            )}
          </div>
        </div>

        {/* Phase Notice Card */}
        <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-left max-w-xl mx-auto space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
            <Clock className="w-4 h-4 text-amber-700" />
            <span>{content.statusNotice}</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-950 font-medium leading-relaxed">
            {content.phaseNotice}
          </p>
        </div>

        {/* Planned Features in Phase 3 */}
        <div className="text-left max-w-xl mx-auto space-y-3 pt-2">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Planned Features for Government Officer Dashboard:
          </h3>
          <div className="space-y-2.5">
            {content.upcomingHighlights.map((hl: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-gray-700 bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>{hl}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button to="/" variant="primary" size="md" icon={<ArrowLeft className="w-4 h-4" />} iconPosition="left">
            {content.returnHome}
          </Button>

          <Button to="/features" variant="outline" size="md" icon={<ArrowRight className="w-4 h-4" />}>
            {content.exploreFeatures}
          </Button>
        </div>
      </div>
    </div>
  );
};

