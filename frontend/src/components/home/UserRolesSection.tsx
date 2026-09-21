import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { SectionHeading } from '../common/SectionHeading';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { DynamicIcon } from '../common/DynamicIcon';

export const UserRolesSection: React.FC = () => {
  const { t } = useLanguage();
  const userRoles = t.home.userRoles;

  return (
    <section className="py-16 sm:py-24 bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge={userRoles.badge}
          badgeVariant="brand"
          title={userRoles.heading}
          subtitle={userRoles.subheading}
          align="center"
        />

        {/* 3 Role Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {userRoles.roles.map((role) => (
            <div
              key={role.id}
              className="bg-white rounded-2xl sm:rounded-3xl border-2 border-gray-200/90 hover:border-brand-teal p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:shadow-brand-deep/5 relative group"
            >
              <div className="space-y-5">
                {/* Header with Icon, Emoji & Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-brand-soft flex items-center justify-center text-brand-deep group-hover:scale-105 transition-transform">
                      <DynamicIcon name={role.iconName} className="w-6 h-6 text-brand-medium" />
                    </div>
                    <span className="text-2xl">{role.emoji}</span>
                  </div>
                  <Badge variant="green" size="sm">
                    {role.badge}
                  </Badge>
                </div>

                {/* Role Title & Description */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                    {role.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2.5 leading-relaxed">
                    {role.description}
                  </p>
                </div>

                {/* Key Capabilities Bullets */}
                <div className="pt-2 border-t border-gray-100 space-y-2.5">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Core Capabilities
                  </div>
                  <ul className="space-y-2">
                    {role.bulletPoints.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700">
                        <div className="p-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button linking to placeholder route */}
              <div className="pt-6 mt-6 border-t border-gray-100">
                <Button
                  to={role.path}
                  variant={role.id === 'farmer' ? 'primary' : 'outline'}
                  size="md"
                  fullWidth
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  {role.ctaText}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

