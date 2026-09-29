import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, UserPlus, LogIn } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/hooks/useAuth';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from '../../theme/ThemeToggle';
import { UserMenu } from './UserMenu';
import { Button } from '../common/Button';
import { BrandLogo } from '../common/BrandLogo';

export const Navbar: React.FC = () => {
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/how-it-works', label: t.nav.howItWorks },
    { to: '/features', label: t.nav.features },
    { to: '/about', label: t.nav.about },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-100/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Platform Name */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none"
          >
            <BrandLogo className="h-12 w-auto max-w-[260px] sm:h-14 group-hover:scale-[1.02] transition-transform duration-200" />
          </Link>

          {/* Desktop Center Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'text-brand-deep bg-brand-soft/70 shadow-xs'
                      : 'text-gray-600 hover:text-brand-deep hover:bg-gray-50'
                  }`}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Right Actions: Language Selector + UserMenu OR Login/Signup */}
          <div className="hidden md:flex items-center gap-2.5 lg:gap-3">
            <LanguageSelector variant="navbar" />
            <ThemeToggle variant="icon" />

            <div className="h-6 w-px bg-gray-200 mx-1" />

            {isAuthenticated && user ? (
              <UserMenu />
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm">
                  {t.login}
                </Button>

                <Button to="/signup" variant="primary" size="sm">
                  {t.signup}
                </Button>
              </>
            )}
          </div>

          {/* Mobile Right Controls: Language Selector / Avatar + Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <LanguageSelector variant="navbar" />
            <ThemeToggle variant="icon" />

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-gray-700 hover:text-brand-deep hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-teal"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-gray-200 bg-white px-4 pt-3 pb-6 space-y-4 shadow-xl animate-in slide-in-from-top-4 duration-200">
          {/* Mobile User Details if authenticated */}
          {isAuthenticated && user && (
            <div className="pt-1">
              <UserMenu isMobile onItemClick={closeMobileMenu} />
            </div>
          )}

          <div className="pt-1">
            <LanguageSelector variant="mobile" />
          </div>

          <div className="space-y-1 pt-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={closeMobileMenu}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive
                      ? 'bg-brand-soft text-brand-darkest'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Auth Actions if not authenticated */}
          {!isAuthenticated && (
            <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-3">
              <Button
                to="/login"
                variant="outline"
                size="md"
                fullWidth
                onClick={closeMobileMenu}
                icon={<LogIn className="w-4 h-4" />}
                iconPosition="left"
              >
                {t.login}
              </Button>
              <Button
                to="/signup"
                variant="primary"
                size="md"
                fullWidth
                onClick={closeMobileMenu}
                icon={<UserPlus className="w-4 h-4" />}
                iconPosition="left"
              >
                {t.signup}
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
