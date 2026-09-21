import React, { useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wheat,
  PlusCircle,
  Stethoscope,
  ClipboardList,
  BookOpen,
  Syringe,
  Bell,
  User,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { LanguageSelector } from '../../../components/navbar/LanguageSelector';
import { BrandLogo } from '../../../components/common/BrandLogo';

export const FarmerLayout: React.FC = () => {
  const { t } = useLanguage();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  const nav = t.farmerModule.nav;

  const sidebarLinks = [
    { to: '/farmer', label: nav.dashboard, icon: LayoutDashboard, exact: true },
    { to: '/farmer/animals', label: nav.animals, icon: Wheat },
    { to: '/farmer/animals/add', label: nav.registerAnimal, icon: PlusCircle },
    { to: '/farmer/report', label: nav.reportProblem, icon: Stethoscope, highlight: true },
    { to: '/farmer/cases', label: nav.cases, icon: ClipboardList },
    { to: '/farmer/passport', label: nav.passport, icon: BookOpen },
    { to: '/farmer/vaccination', label: nav.vaccinations, icon: Syringe },
    { to: '/farmer/advisories', label: nav.advisories, icon: Bell },
    { to: '/farmer/biosecurity-assessment', label: nav.biosecurityAssessment, icon: ShieldCheck },
    { to: '/farmer/ivr-simulator', label: 'IVR Voice Helpline', icon: PhoneCall },
    { to: '/farmer/profile', label: nav.profile, icon: User },
  ];

  const bottomNavLinks = [
    { to: '/farmer', label: nav.dashboard, icon: LayoutDashboard, exact: true },
    { to: '/farmer/animals', label: nav.animals, icon: Wheat },
    { to: '/farmer/report', label: nav.reportProblem, icon: Stethoscope, isSpecial: true },
    { to: '/farmer/cases', label: nav.cases, icon: ClipboardList },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isCurrentActive = (linkTo: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === linkTo || location.pathname === `${linkTo}/dashboard`;
    }
    return location.pathname === linkTo;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18">
            {/* Left: Branding & Role badge */}
            <div className="flex items-center gap-3">
              <Link to="/farmer" className="flex items-center gap-2.5 group">
                <BrandLogo className="h-10 w-auto max-w-[180px] sm:h-12" />
              </Link>
            </div>

            {/* Right: Language + User Pill + Back to Public Website */}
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

      {/* Main Layout Area: Sidebar (Desktop) + Page Content */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex gap-6">
        {/* Desktop Sidebar (hidden on mobile) */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 space-y-4">
          <nav className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-3 space-y-1">
            {sidebarLinks.map((item) => {
              const active = isCurrentActive(item.to, item.exact);
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? 'bg-brand-deep text-white shadow-sm'
                      : item.highlight
                      ? 'bg-red-50 text-red-700 hover:bg-red-100'
                      : 'text-gray-700 hover:bg-brand-soft/60 hover:text-brand-darkest'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-brand-mint' : ''}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.highlight && !active && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Quick Help Card */}
          <div className="bg-gradient-to-br from-emerald-700 to-brand-deep rounded-3xl p-4 text-white shadow-md space-y-2">
            <div className="flex items-center gap-2 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-brand-mint" />
              <span>Village Vet Support</span>
            </div>
            <p className="text-[11px] text-emerald-100/90 leading-relaxed">
              Dr. Sunita Deshmukh is assigned to your village taluka for emergency visits.
            </p>
            <div className="pt-1">
              <Link
                to="/farmer/report"
                className="block text-center py-2 px-3 bg-white text-emerald-950 rounded-xl font-bold text-xs hover:bg-emerald-50 transition-colors shadow-xs"
              >
                🩺 {nav.reportProblem}
              </Link>
            </div>
          </div>
        </aside>

        {/* Dynamic Page Content */}
        <main className="flex-1 min-w-0 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 z-40 px-2 py-1.5 shadow-lg">
        <div className="grid grid-cols-5 gap-1 items-center">
          {bottomNavLinks.map((item) => {
            const active = isCurrentActive(item.to, item.exact);
            const Icon = item.icon;

            if (item.isSpecial) {
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="flex flex-col items-center justify-center py-1 text-center group"
                >
                  <div className="w-11 h-11 -mt-4 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/30 border-2 border-white group-active:scale-95 transition-all">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-red-700 mt-0.5 truncate max-w-[60px]">
                    {item.label}
                  </span>
                </NavLink>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl text-center transition-colors ${
                  active
                    ? 'text-brand-deep font-bold'
                    : 'text-gray-500 hover:text-gray-900 font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-brand-deep' : 'text-gray-400'}`} />
                <span className="text-[10px] mt-0.5 truncate max-w-[60px]">{item.label}</span>
              </NavLink>
            );
          })}

          {/* More Drawer Button */}
          <button
            type="button"
            onClick={() => setMoreDrawerOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-center text-gray-500 hover:text-gray-900 font-medium"
          >
            <Menu className="w-5 h-5 text-gray-400" />
            <span className="text-[10px] mt-0.5 truncate max-w-[60px]">More</span>
          </button>
        </div>
      </div>

      {/* Mobile "More" Drawer Modal */}
      {moreDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-200 md:hidden">
          <div className="bg-white rounded-t-3xl p-5 space-y-4 shadow-2xl max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="font-bold text-gray-900 text-base flex items-center gap-2">
                <span>🧑🌾</span>
                <span>{nav.portalTitle} Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/farmer/passport"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-gray-50 hover:bg-brand-soft border border-gray-100 flex items-center gap-2.5 text-xs font-bold text-gray-800"
              >
                <BookOpen className="w-4 h-4 text-brand-medium" />
                <span>{nav.passport}</span>
              </Link>

              <Link
                to="/farmer/vaccination"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-gray-50 hover:bg-brand-soft border border-gray-100 flex items-center gap-2.5 text-xs font-bold text-gray-800"
              >
                <Syringe className="w-4 h-4 text-brand-medium" />
                <span>{nav.vaccinations}</span>
              </Link>

              <Link
                to="/farmer/advisories"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-gray-50 hover:bg-brand-soft border border-gray-100 flex items-center gap-2.5 text-xs font-bold text-gray-800"
              >
                <Bell className="w-4 h-4 text-brand-medium" />
                <span>{nav.advisories}</span>
              </Link>

              <Link
                to="/farmer/profile"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-gray-50 hover:bg-brand-soft border border-gray-100 flex items-center gap-2.5 text-xs font-bold text-gray-800"
              >
                <User className="w-4 h-4 text-brand-medium" />
                <span>{nav.profile}</span>
              </Link>

              <Link
                to="/farmer/biosecurity-assessment"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100 border border-emerald-200 flex items-center gap-2.5 text-xs font-bold text-emerald-900 col-span-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>{nav.biosecurityAssessment}</span>
              </Link>

              <Link
                to="/farmer/animals/add"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-brand-soft hover:bg-brand-light/30 border border-brand-pale flex items-center gap-2.5 text-xs font-bold text-brand-deep col-span-2"
              >
                <PlusCircle className="w-4 h-4 text-emerald-700" />
                <span>{nav.registerAnimal}</span>
              </Link>
            </div>

            <div className="pt-2 border-t border-gray-100 space-y-2">
              <Link
                to="/"
                onClick={() => setMoreDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{nav.backToWebsite}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

