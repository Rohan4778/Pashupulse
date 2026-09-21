import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Stethoscope,
  Pill,
  FlaskConical,
  Syringe,
  History,
  Compass,
  AlertTriangle,
  User,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { LanguageSelector } from '../../../components/navbar/LanguageSelector';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { useVetStore } from '../store/useVetStore';

export const VetLayout: React.FC = () => {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { cases, escalations, fetchVetData } = useVetStore();

  useEffect(() => {
    fetchVetData();
  }, [fetchVetData]);

  const nav = t.vetModule.nav;
  const pendingCasesCount = cases.filter((c) => c.status === 'pending').length;
  const activeEscalationsCount = escalations.filter((e) => e.status === 'pending').length;

  const navLinks = [
    { to: '/vet', label: nav.dashboard, icon: LayoutDashboard, exact: true },
    {
      to: '/vet/cases',
      label: nav.cases,
      icon: ClipboardList,
      badge: pendingCasesCount > 0 ? pendingCasesCount : undefined,
      badgeColor: 'bg-amber-500 text-white',
    },
    { to: '/vet/examination', label: nav.examination, icon: Stethoscope },
    { to: '/vet/treatment', label: nav.treatment, icon: Pill },
    { to: '/vet/samples', label: nav.samples, icon: FlaskConical },
    { to: '/vet/vaccination', label: nav.vaccination, icon: Syringe },
    { to: '/vet/history', label: nav.history, icon: History },
    { to: '/vet/route-planning', label: nav.routePlanning, icon: Compass },
    {
      to: '/vet/escalation',
      label: nav.escalation,
      icon: AlertTriangle,
      badge: activeEscalationsCount > 0 ? activeEscalationsCount : undefined,
      badgeColor: 'bg-red-600 text-white',
    },
    { to: '/vet/profile', label: nav.profile, icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isCurrentActive = (linkTo: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === linkTo || location.pathname === `${linkTo}/dashboard`;
    }
    return location.pathname.startsWith(linkTo) && linkTo !== '/vet';
  };

  return (
    <div className="min-h-screen bg-slate-100/70 flex flex-col font-sans text-slate-900">
      {/* Top Clinical Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200/90 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* Left: Branding & Mobile Menu Toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 md:hidden"
                aria-label="Open Navigation"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link to="/vet" className="flex items-center gap-2.5 group">
                <BrandLogo className="h-10 w-auto max-w-[180px] sm:h-12" />
              </Link>
            </div>

            {/* Right: Language + Back to Public Website + Logout */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <LanguageSelector variant="navbar" />

              <div className="h-6 w-px bg-gray-200 hidden sm:block" />

              <Link
                to="/"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-xs font-bold transition-colors"
                title="Return to Public Website"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{nav.backToWebsite}</span>
              </Link>

              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Clinical Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex gap-6">
        {/* Desktop Sidebar (hidden on mobile) */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 space-y-4">
          <nav className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-3 space-y-1">
            {navLinks.map((item) => {
              const active = isCurrentActive(item.to, item.exact);
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? 'bg-brand-deep text-white shadow-sm'
                      : 'text-gray-700 hover:bg-brand-soft/60 hover:text-brand-darkest'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-brand-mint' : 'text-gray-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Quick Outbreak Alert Card */}
          <div className="bg-gradient-to-br from-slate-900 to-teal-950 rounded-3xl p-4 text-white shadow-md space-y-2 border border-teal-800/40">
            <div className="flex items-center gap-2 font-extrabold text-xs text-brand-mint">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Satara District Triage</span>
            </div>
            <p className="text-[11px] text-teal-100/80 leading-relaxed">
              FMD quarantine watch active in Karad West sector. Check priority case index alerts.
            </p>
            <div className="pt-1">
              <Link
                to="/vet/escalation"
                className="block text-center py-2 px-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-xs transition-colors shadow-xs"
              >
                🚨 {nav.escalation}
              </Link>
            </div>
          </div>
        </aside>

        {/* Page Content Outlet */}
        <main className="flex-1 min-w-0 pb-12 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Drawer Navigation (Side sheet) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 md:hidden">
          <div className="w-4/5 max-w-xs bg-white h-full flex flex-col justify-between p-5 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
                  <Stethoscope className="w-5 h-5 text-brand-medium" />
                  <span>{nav.portalTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {navLinks.map((item) => {
                  const active = isCurrentActive(item.to, item.exact);
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-brand-deep text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${item.badgeColor}`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 space-y-2">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{nav.backToWebsite}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
};

