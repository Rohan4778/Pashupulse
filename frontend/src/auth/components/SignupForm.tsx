import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, UserPlus, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { UserRole } from '../types/auth.types';
import { Button } from '../../components/common/Button';

export const SignupForm: React.FC = () => {
  const { t } = useLanguage();
  const { signup, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const page = t.signupPage;

  const [selectedRole, setSelectedRole] = useState<UserRole>('farmer');
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    villagePincode: '',
    livestockCount: '',
    vetRegNo: '',
    districtAssigned: '',
    department: '',
    jurisdiction: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const roleOptions: { id: UserRole; title: string; desc: string; emoji: string }[] = [
    {
      id: 'farmer',
      title: page.roles.farmer.title,
      desc: page.roles.farmer.desc,
      emoji: '🧑🌾',
    },
    {
      id: 'vet',
      title: page.roles.vet.title,
      desc: page.roles.vet.desc,
      emoji: '👨⚕️',
    },
    {
      id: 'officer',
      title: page.roles.officer.title,
      desc: page.roles.officer.desc,
      emoji: '🏛️',
    },
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormError(null);
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (formData.password !== formData.confirmPassword) {
      setFormError(page.errors.passwordMismatch);
      return;
    }

    const isFarmerMissingVillage = selectedRole === 'farmer' && !formData.villagePincode.trim();
    const isVetMissingFields =
      selectedRole === 'vet' && (!formData.vetRegNo.trim() || !formData.districtAssigned.trim());
    const isOfficerMissingFields =
      selectedRole === 'officer' && (!formData.department.trim() || !formData.jurisdiction.trim());

    if (
      !formData.fullName.trim() ||
      !formData.mobile.trim() ||
      !formData.password.trim() ||
      isFarmerMissingVillage ||
      isVetMissingFields ||
      isOfficerMissingFields
    ) {
      setFormError(page.errors.fillRequired);
      return;
    }

    const res = await signup({
      fullName: formData.fullName,
      mobile: formData.mobile,
      email: formData.email,
      password: formData.password,
      role: selectedRole,
      villagePincode: formData.villagePincode,
      livestockCount: formData.livestockCount,
      vetRegNo: formData.vetRegNo,
      districtAssigned: formData.districtAssigned,
      department: formData.department,
      jurisdiction: formData.jurisdiction,
    });

    if (res.success && res.targetRoute) {
      navigate(res.targetRoute, { replace: true });
    } else if (res.error) {
      const errorKey = res.error as string;
      const localizedError = (page.errors as Record<string, string>)[errorKey];
      const isDuplicateMobile =
        errorKey === 'mobileExists' ||
        errorKey.toLowerCase().includes('already registered') ||
        errorKey.toLowerCase().includes('already exists');

      const errorMsg = localizedError || (isDuplicateMobile ? page.errors.mobileExists : errorKey);
      setFormError(errorMsg);
    }
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-xl shadow-brand-deep/5 p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8">
      {/* STEP 1: What type of user are you? */}
      <div className="space-y-3 sm:space-y-4">
        <div className="border-b border-gray-100 pb-2.5 sm:pb-3">
          <h2 className="text-base sm:text-xl font-bold text-gray-900">
            {page.step1Title}
          </h2>
          <p className="text-xs sm:text-sm text-gray-500">{page.step1Subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {roleOptions.map((role) => {
            const isSelected = selectedRole === role.id;
            return (
              <button
                type="button"
                key={role.id}
                onClick={() => {
                  setSelectedRole(role.id);
                  setFormError(null);
                }}
                className={`p-3.5 sm:p-5 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? 'border-brand-teal bg-brand-soft/50 ring-2 ring-brand-teal/20 shadow-xs'
                    : 'border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50/50'
                }`}
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xl sm:text-2xl">{role.emoji}</span>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-brand-deep text-white flex items-center justify-center">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-mint" />
                      </div>
                    )}
                  </div>
                  <div className="font-bold text-gray-900 text-xs sm:text-sm leading-snug">{role.title}</div>
                  <p className="text-[11px] sm:text-xs text-gray-500 leading-relaxed line-clamp-3">{role.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Error notification */}
      {(formError || error) && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>
            {formError ||
              (error && (page.errors as Record<string, string>)[error]) ||
              (error &&
              (error.toLowerCase().includes('already registered') ||
                error.toLowerCase().includes('already exists'))
                ? page.errors.mobileExists
                : error) ||
              page.errors.fillRequired}
          </span>
        </div>
      )}

      {/* STEP 2: Registration Form */}
      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
        <div className="border-b border-gray-100 pb-2.5 sm:pb-3">
          <h2 className="text-base sm:text-xl font-bold text-gray-900">
            {page.step2Title}
          </h2>
          <p className="text-xs sm:text-sm text-brand-teal font-semibold capitalize">
            Role: {selectedRole} Account Registration
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
          {/* Full Name */}
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700">
              {page.fields.fullName} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              placeholder={page.fields.fullNamePlaceholder}
              className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Mobile Number */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {page.fields.mobile} <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              maxLength={10}
              value={formData.mobile}
              onChange={(e) => handleInputChange('mobile', e.target.value)}
              placeholder={page.fields.mobilePlaceholder}
              className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {page.fields.email}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder={page.fields.emailPlaceholder}
              className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Role-Specific Fields */}
          {selectedRole === 'farmer' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.villagePincode} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.villagePincode}
                  onChange={(e) => handleInputChange('villagePincode', e.target.value)}
                  placeholder={page.fields.villagePlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.livestockCount}
                </label>
                <input
                  type="text"
                  value={formData.livestockCount}
                  onChange={(e) => handleInputChange('livestockCount', e.target.value)}
                  placeholder={page.fields.livestockPlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </>
          )}

          {selectedRole === 'vet' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.vetRegNo} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.vetRegNo}
                  onChange={(e) => handleInputChange('vetRegNo', e.target.value)}
                  placeholder={page.fields.vetRegPlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.districtAssigned} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.districtAssigned}
                  onChange={(e) => handleInputChange('districtAssigned', e.target.value)}
                  placeholder={page.fields.districtPlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </>
          )}

          {selectedRole === 'officer' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.department} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.department}
                  onChange={(e) => handleInputChange('department', e.target.value)}
                  placeholder={page.fields.departmentPlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-700">
                  {page.fields.jurisdiction} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.jurisdiction}
                  onChange={(e) => handleInputChange('jurisdiction', e.target.value)}
                  placeholder={page.fields.jurisdictionPlaceholder}
                  className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </>
          )}

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {page.fields.password} <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder={page.fields.passwordPlaceholder}
              className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              {page.fields.confirmPassword} <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              placeholder={page.fields.confirmPasswordPlaceholder}
              className="block w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-teal focus:bg-white focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="text-xs text-gray-500">
          {page.termsText}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isLoading}
          icon={<UserPlus className="w-5 h-5" />}
        >
          {isLoading ? t.loading : page.submitBtn}
        </Button>
      </form>

      {/* Existing user link */}
      <div className="pt-2 border-t border-gray-100 text-center text-xs sm:text-sm text-gray-600">
        <span>{page.hasAccount} </span>
        <Link to="/login" className="text-brand-deep font-bold hover:underline">
          {page.loginLink}
        </Link>
      </div>
    </div>
  );
};
