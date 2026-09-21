import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/LoginForm';
import { BrandLogo } from '../../components/common/BrandLogo';

export const LoginPage: React.FC = () => {
  const { t } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const page = t.loginPage;

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(`/${user.role}`, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center min-h-[calc(100vh-160px)]">
      <div className="w-full max-w-md space-y-6">
        {/* Card Header & Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center mb-2">
            <BrandLogo className="h-24 sm:h-28 w-auto" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {page.title}
          </h1>
          <p className="text-sm text-gray-600">{page.subtitle}</p>
        </div>

        {/* LoginForm component */}
        <LoginForm />
      </div>
    </div>
  );
};

