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
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { LanguageSelector } from '../../../components/navbar/LanguageSelector';
import { ThemeToggle } from '../../../theme/ThemeToggle';
import { BrandLogo } from '../../../components/common/BrandLogo';

interface FarmerNavItem {
  to: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
  highlight?: boolean;
}

interface FarmerNavGroup {
  groupTitle: string;
  items: FarmerNavItem[];
}

export const FarmerLayout: React.FC = () => {
  const { t, language } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  const nav = t.farmerModule.nav;

  const navGroups: FarmerNavGroup[] = [
    {
      groupTitle:
        language === 'mr'
          ? 'पशुधन विहंगावलोकन'
          : language === 'hi'
          ? 'पशुधन अवलोकन'
          : 'Livestock Overview',
      items: [
        { to: '/farmer', label: nav.dashboard, icon: LayoutDashboard, exact: true },
        { to: '/farmer/animals', label: nav.animals, icon: Wheat },
        { to: '/farmer/animals/add', label: nav.registerAnimal, icon: PlusCircle },
      ],
    },
    {
      groupTitle:
        language === 'mr'
          ? 'आरोग्य व केसेस'
          : language === 'hi'
          ? 'स्वास्थ्य एवं केस'
          : 'Health & Cases',
      items: [
        { to: '/farmer/report', label: nav.reportProblem, icon: Stethoscope, highlight: true },
        { to: '/farmer/cases', label: nav.cases, icon: ClipboardList },
        { to: '/farmer/passport', label: nav.passport, icon: BookOpen },
      ],
    },
    {
      groupTitle:
        language === 'mr'
          ? 'प्रतिबंधात्मक व सल्ले'
          : language === 'hi'
          ? 'निवारक व परामर्श'
          : 'Preventative & Advisories',
      items: [
        { to: '/farmer/vaccination', label: nav.vaccinations, icon: Syringe },
        { to: '/farmer/advisories', label: nav.advisories, icon: Bell },
        { to: '/farmer/biosecurity-assessment', label: nav.biosecurityAssessment, icon: ShieldCheck },
      ],
    },
    {
      groupTitle:
        language === 'mr'
          ? 'खाते'
          : language === 'hi'
          ? 'खाता'
          : 'Account',
      items: [{ to: '/farmer/profile', label: nav.profile, icon: User }],
    },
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
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c1311] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Header Bar - Full Width */}
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0e1614]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          {/* Left: Branding & Role badge */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setMoreDrawerOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80 md:hidden transition-colors"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/farmer" className="flex items-center gap-2.5 group focus:outline-none">
              <BrandLogo className="h-9 sm:h-10 w-auto max-w-[170px] group-hover:opacity-90 transition-opacity" />
            </Link>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/50 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
              <span>🧑🌾</span>
              <span>
                {language === 'mr'
                  ? 'शेतकरी पशुधन पोर्टल'
                  : language === 'hi'
                  ? 'किसान पशुधन पोर्टल'
                  : 'Farmer Livestock Portal'}
              </span>
            </div>
          </div>

          {/* Right: Quick Action, Language, Theme, User Pill, Back & Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/farmer/report"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>{nav.reportProblem}</span>
            </Link>

            <LanguageSelector variant="navbar" />
            <ThemeToggle variant="icon" />

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />

            {/* Farmer Profile Pill */}
            <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-[#16221e] border border-slate-200/70 dark:border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                🧑🌾
              </div>
              <div className="text-left text-xs leading-tight">
                <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                  {user?.name || 'Ramesh Patil'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {language === 'mr'
                    ? 'पशुपालक मालक'
                    : language === 'hi'
                    ? 'पशुपालक'
                    : 'Livestock Owner'}
                </div>
              </div>
            </div>

            <Link
              to="/"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors"
              title="Return to Public Website"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{nav.backToWebsite}</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-700 dark:text-red-400 text-xs font-bold transition-colors border border-red-200/60 dark:border-red-900/40"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex min-h-[calc(100vh-4rem)] w-full">
        {/* Desktop Sidebar: Docked, Full Height, Grouped */}
        <aside className="hidden md:flex flex-col w-64 shrink-0 bg-white dark:bg-[#0e1614] border-r border-slate-200/80 dark:border-slate-800 sticky top-16 h-[calc(100vh-4rem)] justify-between overflow-y-auto z-20">
          <div className="p-3.5 space-y-5">
            {navGroups.map((group) => (
              <div key={group.groupTitle} className="space-y-1">
                <div className="px-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.groupTitle}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = isCurrentActive(item.to, item.exact);
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
                          active
                            ? 'bg-emerald-700 text-white shadow-xs font-bold'
                            : item.highlight
                            ? 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 font-bold border border-red-200/60 dark:border-red-900/40'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16221e] hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              active
                                ? 'text-white'
                                : item.highlight
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.highlight && !active && (
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Village Vet Help Card */}
          <div className="p-3.5 pt-0 space-y-3">
            <div className="bg-gradient-to-br from-emerald-800 via-teal-900 to-slate-900 rounded-2xl p-3.5 text-white shadow-sm space-y-2 border border-emerald-700/40">
              <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-200">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                <span>
                  {language === 'mr'
                    ? 'गाव पशुवैद्यकीय सहाय्य'
                    : language === 'hi'
                    ? 'ग्राम पशु चिकित्सा सहायता'
                    : 'Village Vet Support'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-100/90 leading-relaxed">
                {language === 'mr'
                  ? 'नोंदणीकृत पशुधनासाठी तात्काळ क्लिनिकल सहाय्य व टेली-ट्रायएज उपलब्ध.'
                  : language === 'hi'
                  ? 'पंजीकृत पशुओं के लिए आपातकालीन नैदानिक सहायता व टेली-ट्राइएज उपलब्ध।'
                  : 'Emergency clinical assistance & telemetry triage available for registered livestock.'}
              </p>
              <Link
                to="/farmer/report"
                className="block text-center py-1.5 px-3 bg-white text-emerald-950 rounded-lg font-bold text-xs hover:bg-emerald-50 transition-colors shadow-2xs"
              >
                🩺 {nav.reportProblem}
              </Link>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121c19] border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {language === 'mr'
                  ? 'टेली-ट्रायएज सक्रिय'
                  : language === 'hi'
                  ? 'टेली-ट्राइएज सक्रिय'
                  : 'Tele-Triage Active'}
              </span>
              <span className="font-mono text-[10px]">PashuCare</span>
            </div>
          </div>
        </aside>

        {/* Dynamic Page Content - Viewport utilization max 1600px */}
        <main className="flex-1 min-w-0 bg-slate-50/70 dark:bg-[#0c1311] overflow-y-auto pb-20 md:pb-6">
          <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 dark:bg-[#0e1614]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-40 px-2 py-1.5 shadow-lg">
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
                  <div className="w-11 h-11 -mt-4 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/30 border-2 border-white dark:border-[#0e1614] group-active:scale-95 transition-all">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-red-600 dark:text-red-400 mt-0.5 truncate max-w-[60px]">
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
                    ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}`} />
                <span className="text-[10px] mt-0.5 truncate max-w-[60px]">{item.label}</span>
              </NavLink>
            );
          })}

          {/* More Drawer Button */}
          <button
            type="button"
            onClick={() => setMoreDrawerOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-1 rounded-xl text-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium"
          >
            <Menu className="w-5 h-5 text-slate-400" />
            <span className="text-[10px] mt-0.5 truncate max-w-[60px]">More</span>
          </button>
        </div>
      </div>

      {/* Mobile "More" Drawer Modal */}
      {moreDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 md:hidden">
          <div className="bg-white dark:bg-[#0e1614] rounded-t-3xl p-5 space-y-4 shadow-2xl max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span>🧑🌾</span>
                <span>{nav.portalTitle} Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/farmer/passport"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#16221e] hover:bg-slate-100 dark:hover:bg-[#1c2c27] border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{nav.passport}</span>
              </Link>

              <Link
                to="/farmer/vaccination"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#16221e] hover:bg-slate-100 dark:hover:bg-[#1c2c27] border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <Syringe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{nav.vaccinations}</span>
              </Link>

              <Link
                to="/farmer/advisories"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#16221e] hover:bg-slate-100 dark:hover:bg-[#1c2c27] border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{nav.advisories}</span>
              </Link>

              <Link
                to="/farmer/profile"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#16221e] hover:bg-slate-100 dark:hover:bg-[#1c2c27] border border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{nav.profile}</span>
              </Link>

              <Link
                to="/farmer/biosecurity-assessment"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200/80 dark:border-emerald-900/50 flex items-center gap-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-300 col-span-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{nav.biosecurityAssessment}</span>
              </Link>

              <Link
                to="/farmer/animals/add"
                onClick={() => setMoreDrawerOpen(false)}
                className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2.5 text-xs font-bold col-span-2 shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{nav.registerAnimal}</span>
              </Link>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <Link
                to="/"
                onClick={() => setMoreDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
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
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-xs font-bold text-red-700 dark:text-red-400"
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
