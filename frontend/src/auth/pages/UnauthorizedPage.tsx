import React from 'react';
import { useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, ArrowRight, LogOut } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const UnauthorizedPage: React.FC = () => {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const page = t.unauthorizedPage;

  const state = location.state as { requiredRoles?: string[]; currentRole?: string } | undefined;
  const userRole = user?.role || state?.currentRole;
  const targetModulePath = userRole ? `/${userRole}` : '/';

  const roleEmojiMap: Record<string, string> = {
    farmer: '🧑🌾',
    vet: '👨⚕️',
    officer: '🏛️',
  };

  return (
    <div className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto flex items-center justify-center min-h-[calc(100vh-160px)]">
      <div className="bg-white rounded-3xl border-2 border-red-100 shadow-xl shadow-red-950/5 p-8 sm:p-12 text-center space-y-7 relative overflow-hidden w-full">
        {/* Top Accent Bar */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-red-500 via-amber-500 to-red-600" />

        {/* Icon & Badge */}
        <div className="space-y-3">
          <div className="inline-flex w-16 h-16 rounded-3xl bg-red-50 text-red-600 items-center justify-center shadow-inner mx-auto border border-red-100">
            <ShieldAlert className="w-8 h-8 text-red-600" />
          </div>

          <div className="inline-block">
            <Badge variant="amber" size="md">
              {page.badge}
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {page.title}
          </h1>

          <p className="text-sm sm:text-base text-red-700 font-semibold max-w-md mx-auto">
            {page.message}
          </p>

          <p className="text-xs sm:text-sm text-gray-600 max-w-lg mx-auto leading-relaxed">
            {page.description}
          </p>
        </div>

        {/* Current Role vs Required Role Info */}
        {user && (
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-left space-y-2.5 max-w-md mx-auto">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-gray-500">{page.currentRoleLabel}:</span>
              <span className="font-bold text-gray-900 flex items-center gap-1">
                <span>{roleEmojiMap[user.role] || '👤'}</span>
                <span className="capitalize">{user.role} ({user.name})</span>
              </span>
            </div>

            {state?.requiredRoles && (
              <div className="flex items-center justify-between text-xs sm:text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-500">{page.requiredRoleLabel}:</span>
                <span className="font-bold text-red-700 capitalize">
                  {state.requiredRoles.join(' or ')}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-3">
          {user && (
            <Button
              to={targetModulePath}
              variant="primary"
              size="md"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              {page.goToMyPortal}
            </Button>
          )}

          <Button
            to="/"
            variant="outline"
            size="md"
            icon={<ArrowLeft className="w-4 h-4" />}
            iconPosition="left"
          >
            {page.returnHome}
          </Button>

          {user && (
            <button
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-gray-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{page.switchAccount}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

