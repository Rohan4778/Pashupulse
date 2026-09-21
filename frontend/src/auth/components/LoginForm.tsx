import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Smartphone, KeyRound, ArrowRight, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types/auth.types';
import { Button } from '../../components/common/Button';

export const LoginForm: React.FC = () => {
  const { t } = useLanguage();
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const page = t.loginPage;

  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [useOtp, setUseOtp] = useState<boolean>(false);
  const [identifier, setIdentifier] = useState<string>('9876543210');
  const [password, setPassword] = useState<string>('password123');
  const [otpCode, setOtpCode] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Redirect target if came from protected route
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  const handleRoleTabChange = (role: UserRole) => {
    setSelectedRole(role);
    clearError();
    setFormError(null);
    if (role === 'farmer') {
      setIdentifier('9876543210');
    } else if (role === 'vet') {
      setIdentifier('9876543211');
    } else if (role === 'officer') {
      setIdentifier('9876543212');
    }
  };

  const handleSendOtp = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setFormError(page.errors.fillAllFields);
      return;
    }
    setOtpSent(true);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError(null);

    const res = await login({
      identifier,
      password: useOtp ? undefined : password,
      role: selectedRole,
      isOtp: useOtp,
      otp: otpCode,
    });

    if (res.success && res.targetRoute) {
      const destination = from || res.targetRoute;
      navigate(destination, { replace: true });
    } else if (res.error) {
      const errorMsg = (page.errors as Record<string, string>)[res.error] || page.errors.invalidCredentials;
      setFormError(errorMsg);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Main Login Form Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-xl shadow-brand-deep/5 p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
        {/* Role Selection Tabs */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
            {page.roleLabel}
          </label>
          <div className="grid grid-cols-3 gap-1 sm:gap-1.5 p-1 bg-gray-100/80 rounded-xl border border-gray-200">
            <button
              type="button"
              onClick={() => handleRoleTabChange('farmer')}
              className={`py-2 px-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all text-center flex flex-col items-center gap-0.5 ${
                selectedRole === 'farmer'
                  ? 'bg-white text-brand-darkest shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>🧑🌾</span>
              <span className="truncate w-full">{t.signupPage.roles.farmer.tag.split(' ')[1]}</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleTabChange('vet')}
              className={`py-2 px-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all text-center flex flex-col items-center gap-0.5 ${
                selectedRole === 'vet'
                  ? 'bg-white text-brand-darkest shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>👨⚕️</span>
              <span className="truncate w-full">{t.signupPage.roles.vet.tag.split(' ')[1]}</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleTabChange('officer')}
              className={`py-2 px-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all text-center flex flex-col items-center gap-0.5 ${
                selectedRole === 'officer'
                  ? 'bg-white text-brand-darkest shadow-xs font-bold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>🏛️</span>
              <span className="truncate w-full">{t.signupPage.roles.officer.tag.split(' ')[1]}</span>
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {(formError || error) && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{formError || page.errors.invalidCredentials}</span>
          </div>
        )}

        {/* Login Form Fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mobile / Email input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {page.identifierLabel}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Smartphone className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={page.identifierPlaceholder}
                required
                className="block w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Password Mode OR OTP Mode */}
          {!useOtp ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-gray-700">
                  {page.passwordLabel}
                </label>
                <span className="text-[11px] text-brand-teal hover:underline cursor-pointer">
                  {page.forgotPassword}
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={page.passwordPlaceholder}
                  required
                  className="block w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {!otpSent ? (
                <div className="p-3 bg-brand-soft/40 rounded-xl border border-brand-pale text-xs text-brand-darkest flex items-center justify-between gap-2">
                  <span>{page.otpSentMsg}</span>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-3 py-1 bg-brand-deep text-white text-xs font-bold rounded-lg hover:bg-brand-medium shrink-0"
                  >
                    {page.getOtpBtn}
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-700">
                    Enter 6-Digit OTP
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder={page.otpInputPlaceholder}
                      required
                      className="block w-full pl-10 pr-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all font-mono tracking-widest"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                    <span className="text-emerald-700 font-medium">OTP sent (use 123456)</span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="text-brand-teal hover:underline font-semibold"
                    >
                      Resend OTP
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Toggle between OTP and Password login */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setUseOtp(!useOtp);
                setOtpSent(false);
              }}
              className="text-brand-deep font-semibold hover:underline"
            >
              {useOtp ? page.usePasswordOption : page.otpOption}
            </button>

            <label className="flex items-center gap-1.5 text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="w-3.5 h-3.5 rounded text-brand-deep focus:ring-brand-teal"
              />
              <span>{page.rememberMe}</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isLoading}
              icon={<ArrowRight className="w-4 h-4" />}
            >
              {isLoading ? t.loading : useOtp && !otpSent ? page.getOtpBtn : page.submitBtn}
            </Button>
          </div>
        </form>

        {/* Sign Up Link */}
        <div className="pt-2 border-t border-gray-100 text-center text-xs sm:text-sm text-gray-600">
          <span>{page.noAccount} </span>
          <Link to="/signup" className="text-brand-deep font-bold hover:underline">
            {page.signupLink}
          </Link>
        </div>
      </div>

      {/* Demo Disclaimer */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-100/70 border border-gray-200/80 text-[11px] text-gray-500">
        <AlertCircle className="w-4 h-4 text-gray-400 shrink-0" />
        <span>{page.demoNote}</span>
      </div>
    </div>
  );
};
