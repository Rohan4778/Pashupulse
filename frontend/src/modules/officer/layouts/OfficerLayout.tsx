import React, { useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Map,
  Syringe,
  FlaskConical,
  Users,
  Megaphone,
  ShieldAlert,
  Boxes,
  Globe2,
  FileCheck2,
  BrainCircuit,
  BellRing,
  Biohazard,
  User,
  LogOut,
  ArrowLeft,
  Menu,
  X,
  Landmark,
  PhoneCall,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/LanguageContext';
import { useAuth } from '../../../auth/hooks/useAuth';
import { LanguageSelector } from '../../../components/navbar/LanguageSelector';
import { ThemeToggle } from '../../../theme/ThemeToggle';
import { BrandLogo } from '../../../components/common/BrandLogo';
import { useOfficerStore } from '../store/useOfficerStore';

export const OfficerLayout: React.FC = () => {
  const { t, language } = useLanguage();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { outbreakClusters, cases, fetchOfficerData } = useOfficerStore();

  React.useEffect(() => {
    fetchOfficerData();
  }, [fetchOfficerData]);

  const nav = t.officerModule.nav;
  const activeOutbreaksCount = outbreakClusters.length;
  const highRiskCasesCount = cases.filter((c) => c.priority === 'critical').length;

  const navGroups = [
    {
      groupTitle: language === 'mr' ? 'विहंगावलोकन' : language === 'hi' ? 'अवलोकन' : 'Overview',
      items: [
        { to: '/officer', label: nav.dashboard, icon: LayoutDashboard, exact: true },
        {
          to: '/officer/cases',
          label: nav.cases,
          icon: ClipboardList,
          badge: highRiskCasesCount > 0 ? `${highRiskCasesCount} Crit` : undefined,
          badgeColor: 'bg-red-600 text-white',
        },
        { to: '/officer/risk-map', label: nav.riskMap, icon: Map },
      ],
    },
    {
      groupTitle: language === 'mr' ? 'रोग पाळत व सतर्कता' : language === 'hi' ? 'रोग निगरानी एवं सतर्कता' : 'Surveillance & Alerts',
      items: [
        { to: '/officer/risk-intelligence', label: nav.riskIntelligence, icon: BrainCircuit },
        {
          to: '/officer/outbreaks',
          label: nav.outbreaks,
          icon: ShieldAlert,
          badge: activeOutbreaksCount > 0 ? `${activeOutbreaksCount} Active` : undefined,
          badgeColor: 'bg-red-600 text-white animate-pulse',
        },
        { to: '/officer/early-warning', label: nav.earlyWarning, icon: BellRing },
        { to: '/officer/zoonotic-monitoring', label: nav.zoonoticMonitoring, icon: Biohazard },
      ],
    },
    {
      groupTitle: language === 'mr' ? 'कामकाज व प्रयोगशाळा' : language === 'hi' ? 'कार्य संचालन एवं प्रयोगशाला' : 'Operations & Labs',
      items: [
        { to: '/officer/vaccination', label: nav.vaccination, icon: Syringe },
        { to: '/officer/labs', label: nav.labs, icon: FlaskConical },
        { to: '/officer/workload', label: nav.workload, icon: Users },
        { to: '/officer/resources', label: nav.resources, icon: Boxes },
      ],
    },
    {
      groupTitle: language === 'mr' ? 'संवाद व प्रशासन' : language === 'hi' ? 'संवाद एवं प्रशासन' : 'Engagement & Governance',
      items: [
        { to: '/officer/advisories', label: nav.advisories, icon: Megaphone },
        { to: '/officer/ivr-simulator', label: 'IVR Voice & SMS', icon: PhoneCall },
        { to: '/officer/one-health', label: nav.oneHealth, icon: Globe2 },
        { to: '/officer/audit', label: nav.audit, icon: FileCheck2 },
        { to: '/officer/profile', label: nav.profile, icon: User },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isCurrentActive = (linkTo: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === linkTo || location.pathname === `${linkTo}/dashboard`;
    }
    return location.pathname.startsWith(linkTo) && linkTo !== '/officer';
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0c1311] text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Administrative Header - Full Viewport Width */}
      <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0e1614]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          {/* Left: Branding, Mobile Toggle & Role Badge */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80 md:hidden transition-colors"
              aria-label="Open Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/officer" className="flex items-center gap-2.5 group focus:outline-none">
              <BrandLogo className="h-9 sm:h-10 w-auto max-w-[170px] group-hover:opacity-90 transition-opacity" />
            </Link>

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 text-xs font-semibold text-blue-900 dark:text-blue-300">
              <Landmark className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              <span className="hidden lg:inline">{language === 'mr' ? 'राज्य रोग पाळत • अधिकारी पोर्टल' : language === 'hi' ? 'राज्य रोग निगरानी • अधिकारी पोर्टल' : 'State Surveillance • Officer Portal'}</span>
              <span className="lg:hidden">{language === 'mr' ? 'अधिकारी पोर्टल' : language === 'hi' ? 'अधिकारी पोर्टल' : 'Officer Portal'}</span>
            </div>
          </div>

          {/* Right: Actions, Language, Theme, User Profile & Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector variant="navbar" />
            <ThemeToggle variant="icon" />

            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />

            {/* Officer Profile Badge */}
            <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-[#16221e] border border-slate-200/70 dark:border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-blue-700 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                🏛️
              </div>
              <div className="text-left text-xs leading-tight">
                <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[140px]">
                  {user?.name || 'Dr. Rajesh Patil'}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {language === 'mr' ? 'राज्य महामारीतज्ज्ञ' : language === 'hi' ? 'राज्य महामारी विशेषज्ञ' : 'State Epidemiologist'}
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

      {/* Main Administrative Workspace */}
      <div className="flex-1 flex min-h-[calc(100vh-4rem)] w-full">
        {/* Desktop Sidebar: Docked, Full Height, Grouped Navigation */}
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
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16221e] hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              active
                                ? 'text-white'
                                : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.badge !== undefined && (
                          <span
                            className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 ml-1.5 ${item.badgeColor}`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Outbreak Control Room Card & System Status */}
          <div className="p-3.5 pt-0 space-y-3">
            <div className="bg-gradient-to-br from-red-950 via-slate-900 to-black rounded-2xl p-3.5 text-white shadow-sm space-y-2 border border-red-800/40">
              <div className="flex items-center justify-between font-bold text-xs text-red-300">
                <div className="flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                  <span>{language === 'mr' ? 'राज्य सतर्कता कक्ष' : language === 'hi' ? 'राज्य सतर्कता कक्ष' : 'State Alert Room'}</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              </div>
              <p className="text-[11px] text-red-100/80 leading-relaxed">
                {language === 'mr' ? 'कराड पश्चिम FMD नियंत्रण सक्रिय. ३४ जोखीम क्षेत्रांवर देखरेख.' : language === 'hi' ? 'कराड पश्चिम FMD नियंत्रण सक्रिय। ३४ जोखिम क्षेत्रों की निगरानी।' : 'Karad West FMD Ring Containment active. Monitoring 34 risk zones.'}
              </p>
              <Link
                to="/officer/outbreaks"
                className="flex items-center justify-center gap-1.5 py-1.5 px-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs transition-colors shadow-2xs"
              >
                <ShieldAlert className="w-3 h-3" />
                <span>{language === 'mr' ? 'साथीचे उद्रेक पहा' : language === 'hi' ? 'प्रकोप देखें' : 'View Outbreaks'}</span>
              </Link>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#121c19] border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                GIS Sync Online
              </span>
              <span className="font-mono text-[10px]">v2.4.0</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area - Expands fully, capped comfortably at 1600px */}
        <main className="flex-1 min-w-0 bg-slate-50/70 dark:bg-[#0c1311] overflow-y-auto">
          <div className="w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Drawer Navigation (Side Sheet) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 md:hidden">
          <div className="w-4/5 max-w-xs bg-white dark:bg-[#0e1614] h-full flex flex-col justify-between p-5 shadow-2xl animate-in slide-in-from-left duration-200">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                  <Landmark className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>State Officer Portal</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {navGroups.map((group) => (
                  <div key={group.groupTitle} className="space-y-1">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2">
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
                            onClick={() => setDrawerOpen(false)}
                            className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                              active
                                ? 'bg-emerald-700 text-white'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#16221e]'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon className="w-4 h-4" />
                              <span>{item.label}</span>
                            </div>
                            {item.badge !== undefined && (
                              <span
                                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${item.badgeColor}`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300"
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
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-xs font-bold text-red-700 dark:text-red-400"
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
