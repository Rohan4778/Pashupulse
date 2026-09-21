import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { SignupForm } from '../components/SignupForm';

export const SignupPage: React.FC = () => {
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const page = t.signupPage;

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex w-12 h-12 rounded-2xl bg-brand-deep text-white items-center justify-center shadow-lg shadow-brand-deep/20 mb-1">
          <ShieldCheck className="w-7 h-7 text-brand-mint" />
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {page.title}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-md mx-auto">{page.subtitle}</p>
      </div>

      {/* SignupForm */}
      <SignupForm />

      {/* Demo Notice */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-100/70 border border-gray-200/80 text-[11px] text-gray-500">
        <AlertCircle className="w-4 h-4 text-gray-400 shrink-0" />
        <span>{page.demoNote}</span>
      </div>
    </div>
  );
};

