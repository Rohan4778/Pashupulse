import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ChevronDown, ArrowRight, Shield } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/hooks/useAuth';
import { UserRole } from '../../auth/types/auth.types';

const roleEmojiMap: Record<UserRole, string> = {
  farmer: '🧑🌾',
  vet: '👨⚕️',
  officer: '🏛️',
};

const roleBadgeColor: Record<UserRole, string> = {
  farmer: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  vet: 'bg-teal-100 text-teal-900 border-teal-300',
  officer: 'bg-blue-100 text-blue-900 border-blue-300',
};

interface UserMenuProps {
  isMobile?: boolean;
  onItemClick?: () => void;
}

export const UserMenu: React.FC<UserMenuProps> = ({ isMobile = false, onItemClick }) => {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const targetPath = `/${user.role}`;
  const roleLabel = t.userMenu.roleTag[user.role] || user.role;

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    if (onItemClick) onItemClick();
    navigate('/login');
  };

  if (isMobile) {
    return (
      <div className="bg-brand-soft/60 rounded-2xl p-4 border border-brand-pale space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-deep text-white flex items-center justify-center text-lg font-bold shadow-xs shrink-0">
            {roleEmojiMap[user.role] || '👤'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-gray-900 text-sm truncate">{user.name}</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${roleBadgeColor[user.role]}`}>
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-brand-pale/80 space-y-2">
          <Link
            to={targetPath}
            onClick={onItemClick}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-brand-deep text-white text-sm font-semibold shadow-xs hover:bg-brand-medium transition-colors"
          >
            <span>{t.userMenu.myPortal}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-red-50 text-red-600 text-xs font-bold border border-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.userMenu.logout}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 pr-3 bg-white hover:bg-gray-50 border border-gray-200/90 rounded-2xl shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-brand-teal/40"
        aria-expanded={isOpen}
      >
        <div className="w-8 h-8 rounded-xl bg-brand-soft text-brand-darkest flex items-center justify-center text-base font-bold shadow-inner">
          {roleEmojiMap[user.role] || '👤'}
        </div>
        <div className="text-left hidden lg:block">
          <div className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[120px]">
            {user.name}
          </div>
          <div className="text-[10px] font-semibold text-brand-teal capitalize leading-tight">
            {user.role}
          </div>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-brand-medium' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl bg-white shadow-xl ring-1 ring-black/5 focus:outline-none z-50 p-2 border border-gray-100 animate-in fade-in zoom-in-95 duration-100 space-y-2">
          {/* User Details Header */}
          <div className="p-3 bg-gray-50 rounded-xl space-y-1.5 border border-gray-100">
            <div className="text-[11px] text-gray-500 font-medium">
              {t.userMenu.signedInAs}
            </div>
            <div className="font-bold text-gray-900 text-sm leading-snug truncate">
              {user.name}
            </div>
            <div className="text-xs text-gray-500 truncate">
              {user.email || user.mobile}
            </div>
            <div className="pt-1">
              <span className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${roleBadgeColor[user.role]}`}>
                {roleLabel}
              </span>
            </div>
          </div>

          {/* Direct link to role portal */}
          <Link
            to={targetPath}
            onClick={() => setIsOpen(false)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-brand-soft/70 hover:bg-brand-soft text-brand-darkest text-xs font-bold transition-colors"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-brand-medium" />
              <span>{t.userMenu.myPortal}</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {/* Logout Action */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.userMenu.logout}</span>
          </button>
        </div>
      )}
    </div>
  );
};

