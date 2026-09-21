import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-brand-darkest text-gray-300 border-t border-brand-deep/60">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-8 sm:pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-8">
          {/* Col 1 & 2: Platform Identity */}
          <div className="sm:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none">
              <div className="bg-white p-1.5 rounded-xl shadow-xs group-hover:opacity-95 transition-opacity inline-flex items-center justify-center">
                <BrandLogo className="h-12 w-auto sm:h-14 rounded-lg" />
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-md">
              {t.footer.description}
            </p>

            <div className="pt-1 sm:pt-2 flex items-center gap-2 text-xs font-medium text-brand-pale/90">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>Smart India Hackathon Platform</span>
            </div>
          </div>

          {/* Col 3: Quick Navigation */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-brand-mint uppercase tracking-wider">
              {t.footer.quickLinksTitle}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  {t.footer.links.home}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  {t.footer.links.howItWorks}
                </Link>
              </li>
              <li>
                <Link to="/features" className="hover:text-white transition-colors">
                  {t.footer.links.features}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  {t.footer.links.about}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: User Roles */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-brand-mint uppercase tracking-wider">
              {t.footer.rolesTitle}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  to="/farmer"
                  className="flex items-center gap-1 hover:text-white transition-colors text-gray-300"
                >
                  <span>{t.footer.links.farmerApp}</span>
                  <ArrowUpRight className="w-3 h-3 text-brand-pale opacity-70 shrink-0" />
                </Link>
              </li>
              <li>
                <Link
                  to="/vet"
                  className="flex items-center gap-1 hover:text-white transition-colors text-gray-300"
                >
                  <span>{t.footer.links.vetApp}</span>
                  <ArrowUpRight className="w-3 h-3 text-brand-pale opacity-70 shrink-0" />
                </Link>
              </li>
              <li>
                <Link
                  to="/officer"
                  className="flex items-center gap-1 hover:text-white transition-colors text-gray-300"
                >
                  <span>{t.footer.links.officerDashboard}</span>
                  <ArrowUpRight className="w-3 h-3 text-brand-pale opacity-70 shrink-0" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Support & Authentication */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-brand-mint uppercase tracking-wider">
              {t.footer.supportTitle}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  {t.login}
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-white transition-colors">
                  {t.signup}
                </Link>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  {t.footer.links.contact}
                </span>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  {t.footer.links.privacyPolicy}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-brand-deep/80 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-gray-400">
          <p className="text-center sm:text-left">
            © {new Date().getFullYear()} {t.appName}. {t.footer.allRightsReserved}
          </p>

          <div className="flex items-center gap-1.5 text-brand-pale/90 font-medium">
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400 shrink-0" />
            <span>{t.footer.taglineBottom}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
