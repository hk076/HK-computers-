import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  Globe,
  User,
  ArrowUpRight,
  ChevronDown,
  ArrowRight,
  Search,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, getTagline, t, translateCategory } from '../data/translations.ts';
import { sanitizeHref, isSafeHref } from '../utils/safeUrl.ts';
import { ServiceIcon } from './ServiceIcon.tsx';
import { DesktopHeaderSearch, MobileHeaderSearchDrawer } from './GlobalSearch.tsx';
import { CookieConsentBanner } from './CookieConsentBanner.tsx';
import { NewsletterSubscription } from './NewsletterSubscription.tsx';
import { BackToTopButton } from './BackToTopButton.tsx';
export { Breadcrumbs, useDynamicBreadcrumbs } from './Breadcrumbs.tsx';
export type { BreadcrumbItem } from './Breadcrumbs.tsx';

function SocialSvgIcon({ name }: { name: 'facebook' | 'instagram' | 'youtube' | 'linkedin' }) {
  switch (name) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49a2.75 2.75 0 0 0-1.94 1.95C1.93 8.92 1.93 12 1.93 12s0 3.08.49 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95c.49-1.73.49-4.81.49-4.81s0-3.08-.49-4.81zM10 15.1V8.9l5.2 3.1L10 15.1z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
        </svg>
      );
  }
}

export function WhatsAppSvgIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.01c-.25.7-1.45 1.33-2.01 1.42-.51.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
    </svg>
  );
}

export function BrandMark({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`inline-flex items-center justify-center shrink-0 ${
          light
            ? 'bg-white rounded-xl px-2 py-1 shadow-sm'
            : 'dark:bg-white/95 dark:rounded-lg dark:px-1.5 dark:py-0.5'
        }`}
      >
        <img
          src="/assets/hk-logo.png"
          alt="HK COMPUTERS Official Logo"
          className={`${compact ? 'h-8' : 'h-10 sm:h-11'} w-auto object-contain select-none`}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading font-extrabold tracking-tight flex items-start ${
            compact ? 'text-[15px]' : 'text-[19px] sm:text-[21px]'
          }`}
        >
          <span className="text-[#FF6A13]">HK</span>
          <span className={`ml-1 ${light ? 'text-white' : 'text-[#0B1F4B] dark:text-white'}`}>
            COMPUTERS
          </span>
          <sup
            className={`text-[9px] font-bold ml-0.5 mt-0.5 ${
              light ? 'text-white/80' : 'text-[#0B1F4B]/75 dark:text-white/75'
            }`}
          >
            ®
          </sup>
        </span>
        <span
          className={`mt-1 font-extrabold uppercase ${
            compact
              ? 'text-[6.5px] tracking-[0.06em]'
              : 'text-[8.5px] sm:text-[9px] tracking-[0.1em]'
          } ${light ? 'text-white/85' : 'text-[#0B1F4B] dark:text-[#CBD5E1]'}`}
        >
          WE DESIGN <span className="text-[#FF6A13]">|</span> WE DEVELOP{' '}
          <span className="text-[#FF6A13]">|</span> WE DELIVER
        </span>
      </span>
    </span>
  );
}

type OpenMenuKey = 'about' | 'services' | 'solutions' | 'portfolio' | null;

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, toggleLang, theme, toggleTheme, path, navigate, site } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenuKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const [cookieReopenSignal, setCookieReopenSignal] = useState(0);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleNav = (href: string) => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
    setOpenMenu(null);
    navigate(href);
  };

  const telHref = `tel:${site.settings.phone.replace(/\s+/g, '')}`;
  const waNumber = site.settings.whatsapp.replace(/\D/g, '');
  const waHref = `https://wa.me/${waNumber}`;
  const waPrefilledHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    lang === 'hi'
      ? 'नमस्ते HK COMPUTERS, मुझे वेबसाइट / सॉफ्टवेयर / IT सेवा के बारे में जानकारी चाहिए।'
      : 'Namaste HK COMPUTERS, I would like a free consultation for my business.'
  )}`;

  const topSocials: Array<{
    key: 'facebook' | 'instagram' | 'youtube' | 'linkedin';
    label: string;
    url: string;
  }> = [
    {
      key: 'facebook',
      label: 'Facebook',
      url: isSafeHref(site.settings.socialLinks.facebook)
        ? site.settings.socialLinks.facebook
        : 'https://facebook.com',
    },
    {
      key: 'instagram',
      label: 'Instagram',
      url: isSafeHref(site.settings.socialLinks.instagram)
        ? site.settings.socialLinks.instagram
        : 'https://instagram.com',
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: isSafeHref(site.settings.socialLinks.youtube)
        ? site.settings.socialLinks.youtube
        : 'https://youtube.com',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      url: isSafeHref(site.settings.socialLinks.linkedin)
        ? site.settings.socialLinks.linkedin
        : 'https://linkedin.com',
    },
  ];

  const isPathActive = (href: string) => {
    if (href === '/') return path === '/' || path === '';
    return path === href || path.startsWith(`${href}/`);
  };

  const aboutActive = isPathActive('/about') || isPathActive('/founder') || isPathActive('/testimonials');
  const servicesActive = isPathActive('/services');
  const solutionsActive =
    isPathActive('/services/business-automation') ||
    isPathActive('/services/school-management-software') ||
    isPathActive('/services/hotel-resort-websites') ||
    isPathActive('/services/agriculture-business-websites');
  const portfolioActive = isPathActive('/portfolio') || isPathActive('/case-studies');

  const websiteDisplay = (site.settings.website || 'www.hkcomputers.in')
    .replace(/^https?:\/\//i, '')
    .replace(/\/$/, '');

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#071124] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200">
      {/* =====================================================================
          1. TOP NAVY CONTACT BAR (Image 1 Exact Match)
         ===================================================================== */}
      <div className="no-print bg-[#0B1F4B] text-white border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[12px]">
          {/* Left: Location | Phone | Email | Website */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-white/95">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>
                {lang === 'hi'
                  ? 'रूणिजा, बड़नगर, उज्जैन (म.प्र.)'
                  : 'Runija, Badnagar, Ujjain (M.P.)'}
              </span>
            </span>
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FF8A00] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>{site.settings.phone || '+91 7400740765'}</span>
            </a>
            <a
              href={`mailto:${site.settings.email || 'info@hkcomputers.in'}`}
              className="hidden sm:inline-flex items-center gap-1.5 font-medium text-white/95 hover:text-[#FF8A00] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>{site.settings.email || 'info@hkcomputers.in'}</span>
            </a>
            <a
              href={`https://${websiteDisplay}`}
              target="_blank"
              rel="noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 font-medium text-white/95 hover:text-[#FF8A00] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
              <span>{websiteDisplay}</span>
            </a>
          </div>

          {/* Right: Follow Us : Social Icons + Client Login Orange Pill */}
          <div className="flex items-center gap-4 text-white/95">
            <div className="hidden md:flex items-center gap-2.5">
              <span className="font-medium text-white/85">
                {lang === 'hi' ? 'हमसे जुड़ें :' : 'Follow Us :'}
              </span>
              <div className="flex items-center gap-2.5">
                {topSocials.map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="text-white/95 hover:text-[#FF8A00] transition-colors"
                  >
                    <SocialSvgIcon name={s.key} />
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white font-semibold px-3.5 py-1 text-[11.5px] shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'hi' ? 'क्लाइंट लॉगिन' : 'Client Login'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. STICKY WHITE HEADER (Image 1 Exact Match)
         ===================================================================== */}
      <header
        className={`no-print sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-white/98 dark:bg-[#071124]/98 backdrop-blur-md border-b border-[#E2E8F0] dark:border-white/12 shadow-[0_8px_28px_-14px_rgba(11,31,75,0.2)]'
            : 'bg-white dark:bg-[#071124] border-b border-[#E6ECF5] dark:border-white/10'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3">
          {/* Left: Official Logo + HK COMPUTERS® + Tagline */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="text-left focus-visible:outline-[#FF6A13] cursor-pointer shrink-0"
            aria-label={site.settings.siteName}
          >
            <span className="hidden sm:inline-flex">
              <BrandMark />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandMark compact />
            </span>
          </button>

          {/* Center Desktop Nav: Home, About, Services, Solutions, Portfolio, Blog, Contact */}
          <nav ref={navRef} aria-label="Primary" className="hidden lg:flex items-center gap-4 xl:gap-6">
            {/* Home */}
            <button
              type="button"
              onClick={() => handleNav('/')}
              className={`relative py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isPathActive('/')
                  ? 'text-[#FF6A13] font-bold'
                  : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
              }`}
            >
              {t(UI_TEXT.nav.home, lang)}
              {isPathActive('/') && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
              )}
            </button>

            {/* About Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('about')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'about' ? null : 'about'))}
                aria-expanded={openMenu === 'about'}
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  aboutActive
                    ? 'text-[#FF6A13] font-bold'
                    : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
                }`}
              >
                <span>{t(UI_TEXT.nav.about, lang)}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#0B1F4B]/65 dark:text-[#94A3B8]" />
                {aboutActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
                )}
              </button>
              <AnimatePresence>
                {openMenu === 'about' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full pt-2 w-52 z-50"
                  >
                    <div className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14 shadow-xl p-2 space-y-1">
                      {[
                        { label: lang === 'hi' ? 'हमारे बारे में' : 'About HK Computers', href: '/about' },
                        { label: lang === 'hi' ? 'संस्थापक परिचय' : 'Meet Our Founder', href: '/founder' },
                        { label: t(UI_TEXT.nav.testimonials, lang), href: '/testimonials' },
                        { label: t(UI_TEXT.nav.faq, lang), href: '/faq' },
                      ].map((sub) => (
                        <button
                          key={sub.href}
                          type="button"
                          onClick={() => handleNav(sub.href)}
                          className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B1F4B] dark:text-white hover:bg-[#FFF1E6] dark:hover:bg-[#13264A] hover:text-[#FF6A13] transition-colors cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Services Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('services')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => handleNav('/services')}
                aria-expanded={openMenu === 'services'}
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  servicesActive && !solutionsActive
                    ? 'text-[#FF6A13] font-bold'
                    : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
                }`}
              >
                <span>{t(UI_TEXT.nav.services, lang)}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#0B1F4B]/65 dark:text-[#94A3B8]" />
                {servicesActive && !solutionsActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
                )}
              </button>
              <AnimatePresence>
                {openMenu === 'services' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-[590px] z-50"
                  >
                    <div className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14 shadow-2xl p-4">
                      <div className="grid grid-cols-2 gap-1.5">
                        {site.services.slice(0, 8).map((srv) => (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => handleNav(`/services/${srv.slug}`)}
                            className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F4F7FC] dark:hover:bg-[#13264A] transition-colors text-left cursor-pointer"
                          >
                            <span className="w-8 h-8 rounded-lg bg-[#FFF1E6] dark:bg-[#FF6A13]/18 group-hover:bg-[#FF6A13] text-[#FF6A13] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                              <ServiceIcon slug={srv.slug} className="w-4 h-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-sm font-bold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors truncate">
                                {t(srv.title, lang)}
                              </span>
                              <span className="block text-xs text-[#5B6B82] dark:text-[#CBD5E1] truncate mt-0.5">
                                {translateCategory(srv.category, lang)}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-white/12 flex items-center justify-between px-2">
                        <span className="text-xs font-semibold text-[#5B6B82] dark:text-[#CBD5E1]">
                          {lang === 'hi'
                            ? 'संपूर्ण IT और डिजिटल सेवाएं'
                            : 'Complete IT & Digital Solutions'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleNav('/services')}
                          className="inline-flex items-center gap-1 text-sm font-bold text-[#FF6A13] hover:text-[#0B1F4B] dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <span>{lang === 'hi' ? 'सभी सेवाएं देखें' : 'Explore All Services'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Solutions Dropdown (Exact Image 1 nav item) */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('solutions')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'solutions' ? null : 'solutions'))}
                aria-expanded={openMenu === 'solutions'}
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  solutionsActive
                    ? 'text-[#FF6A13] font-bold'
                    : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
                }`}
              >
                <span>{lang === 'hi' ? 'समाधान' : 'Solutions'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#0B1F4B]/65 dark:text-[#94A3B8]" />
                {solutionsActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
                )}
              </button>
              <AnimatePresence>
                {openMenu === 'solutions' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full pt-2 w-64 z-50"
                  >
                    <div className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14 shadow-xl p-2 space-y-1">
                      {[
                        {
                          label: lang === 'hi' ? 'बिलिंग एवं बिज़नेस ऑटोमेशन' : 'Billing & Business Automation',
                          href: '/services/business-automation',
                        },
                        {
                          label: lang === 'hi' ? 'स्कूल मैनेजमेंट सॉफ्टवेयर' : 'School Management Software',
                          href: '/services/school-management-software',
                        },
                        {
                          label: lang === 'hi' ? 'होटल एवं रिसॉर्ट वेबसाइट' : 'Hotel & Resort Solutions',
                          href: '/services/hotel-resort-websites',
                        },
                        {
                          label: lang === 'hi' ? 'कृषि व्यवसाय समाधान' : 'Agriculture Business Solutions',
                          href: '/services/agriculture-business-websites',
                        },
                        {
                          label: lang === 'hi' ? 'ई-कॉमर्स ऑनलाइन स्टोर' : 'E-Commerce Solutions',
                          href: '/services/ecommerce-websites',
                        },
                        {
                          label: lang === 'hi' ? 'डिजिटल वेडिंग इनविटेशन' : 'Digital Wedding Invitations',
                          href: '/wedding-invitations',
                        },
                      ].map((sub) => (
                        <button
                          key={sub.href}
                          type="button"
                          onClick={() => handleNav(sub.href)}
                          className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B1F4B] dark:text-white hover:bg-[#FFF1E6] dark:hover:bg-[#13264A] hover:text-[#FF6A13] transition-colors cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Portfolio Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('portfolio')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                onClick={() => handleNav('/portfolio')}
                aria-expanded={openMenu === 'portfolio'}
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  portfolioActive
                    ? 'text-[#FF6A13] font-bold'
                    : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
                }`}
              >
                <span>{t(UI_TEXT.nav.portfolio, lang)}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#0B1F4B]/65 dark:text-[#94A3B8]" />
                {portfolioActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
                )}
              </button>
              <AnimatePresence>
                {openMenu === 'portfolio' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full pt-2 w-48 z-50"
                  >
                    <div className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/14 shadow-xl p-2 space-y-1">
                      <button
                        type="button"
                        onClick={() => handleNav('/portfolio')}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B1F4B] dark:text-white hover:bg-[#FFF1E6] dark:hover:bg-[#13264A] hover:text-[#FF6A13] transition-colors cursor-pointer"
                      >
                        {lang === 'hi' ? 'हमारा पोर्टफोलियो' : 'All Projects'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('/case-studies')}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-[#0B1F4B] dark:text-white hover:bg-[#FFF1E6] dark:hover:bg-[#13264A] hover:text-[#FF6A13] transition-colors cursor-pointer"
                      >
                        {t(UI_TEXT.nav.caseStudies, lang)}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wedding Invites */}
            <button
              type="button"
              onClick={() => handleNav('/wedding-invitations')}
              className={`relative py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isPathActive('/wedding-invitations')
                  ? 'text-[#FF6A13] font-bold'
                  : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
              }`}
            >
              {lang === 'hi' ? 'वेडिंग कार्ड' : 'Wedding Invites'}
              {isPathActive('/wedding-invitations') && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
              )}
            </button>

            {/* Blog */}
            <button
              type="button"
              onClick={() => handleNav('/blog')}
              className={`relative py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isPathActive('/blog')
                  ? 'text-[#FF6A13] font-bold'
                  : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
              }`}
            >
              {t(UI_TEXT.nav.blog, lang)}
              {isPathActive('/blog') && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
              )}
            </button>

            {/* Contact */}
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className={`relative py-2 text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isPathActive('/contact')
                  ? 'text-[#FF6A13] font-bold'
                  : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:text-[#FF6A13]'
              }`}
            >
              {t(UI_TEXT.nav.contact, lang)}
              {isPathActive('/contact') && (
                <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#FF6A13]" />
              )}
            </button>
          </nav>

          {/* Right Controls: हिंदी | English toggle + Circular Search + Get Free Consultation → */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {/* हिंदी | English Pill Toggle (Image 1 Exact Style) */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-full border border-[#DCE4F0] dark:border-white/20 bg-[#F2F6FC] dark:bg-[#0E1E3C] px-3 py-1.5 text-[12.5px] font-bold shrink-0"
            >
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-1 transition-colors cursor-pointer font-hindi ${
                  lang === 'hi'
                    ? 'text-[#FF6A13]'
                    : 'text-[#0B1F4B] dark:text-[#CBD5E1] hover:text-[#FF6A13]'
                }`}
              >
                हिंदी
              </button>
              <span className="mx-1 text-[#94A3B8] dark:text-white/30">|</span>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1 transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'text-[#FF6A13]'
                    : 'text-[#0B1F4B] dark:text-[#CBD5E1] hover:text-[#FF6A13]'
                }`}
              >
                English
              </button>
            </div>

            {/* Search Icon */}
            <DesktopHeaderSearch onNavigate={handleNav} />

            {/* Orange Gradient CTA Pill: Get Free Consultation → */}
            <button
              type="button"
              onClick={() => handleNav(sanitizeHref(site.settings.headerCtaLink, '/quote'))}
              className="inline-flex items-center gap-1.5 px-4 xl:px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-[13px] font-bold shadow-[0_8px_20px_-6px_rgba(255,106,19,0.55)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{lang === 'hi' ? 'मुफ्त परामर्श लें' : 'Get Free Consultation'}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          {/* Mobile Controls: Search + Language + Theme + Hamburger */}
          <div className="flex lg:hidden items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setMobileSearchOpen((v) => !v);
              }}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                mobileSearchOpen
                  ? 'bg-[#0B1F4B] text-white'
                  : 'text-[#0B1F4B] dark:text-white hover:bg-[#F2F6FC] dark:hover:bg-[#0E1E3C]'
              }`}
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 rounded-full border border-[#DCE4F0] dark:border-white/20 bg-[#F2F6FC] dark:bg-[#0E1E3C] px-2.5 py-1 text-xs font-bold text-[#0B1F4B] dark:text-white cursor-pointer"
              aria-label="Switch language"
            >
              <span className={lang === 'hi' ? 'text-[#FF6A13]' : ''}>हिंदी</span>
              <span className="text-[#94A3B8]">|</span>
              <span className={lang === 'en' ? 'text-[#FF6A13]' : ''}>EN</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-full text-[#0B1F4B] dark:text-[#FF6A13] hover:bg-[#F2F6FC] dark:hover:bg-[#0E1E3C] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen(false);
                setMobileOpen((v) => !v);
              }}
              className="p-2 rounded-lg text-[#0B1F4B] dark:text-white hover:bg-[#F2F6FC] dark:hover:bg-[#0E1E3C] cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Drawer */}
        <MobileHeaderSearchDrawer
          open={mobileSearchOpen}
          onClose={() => setMobileSearchOpen(false)}
          onNavigate={handleNav}
        />

        {/* Mobile Hamburger Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-[#E2E8F0] dark:border-white/12 bg-white dark:bg-[#0A1730] shadow-2xl"
            >
              <div className="px-4 py-4 space-y-4">
                <nav className="flex flex-col gap-1">
                  {[
                    { label: t(UI_TEXT.nav.home, lang), href: '/' },
                    { label: t(UI_TEXT.nav.about, lang), href: '/about' },
                    { label: t(UI_TEXT.nav.services, lang), href: '/services' },
                    { label: lang === 'hi' ? 'डिजिटल वेडिंग इनविटेशन' : 'Digital Wedding Invitations', href: '/wedding-invitations' },
                    { label: lang === 'hi' ? 'समाधान (Solutions)' : 'Solutions', href: '/services/business-automation' },
                    { label: t(UI_TEXT.nav.portfolio, lang), href: '/portfolio' },
                    { label: t(UI_TEXT.nav.blog, lang), href: '/blog' },
                    { label: t(UI_TEXT.nav.founder, lang), href: '/founder' },
                    { label: t(UI_TEXT.nav.faq, lang), href: '/faq' },
                    { label: t(UI_TEXT.nav.contact, lang), href: '/contact' },
                  ].map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => handleNav(item.href)}
                      className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        isPathActive(item.href)
                          ? 'bg-[#0B1F4B] dark:bg-[#FF6A13] text-white'
                          : 'text-[#0B1F4B] dark:text-[#E2E8F0] hover:bg-[#F4F7FC] dark:hover:bg-[#13264A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </nav>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-white/12 grid grid-cols-2 gap-2.5">
                  <a
                    href={telHref}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-full border border-[#CBD5E1] dark:border-white/18 text-sm font-bold text-[#0B1F4B] dark:text-white"
                  >
                    <Phone className="w-4 h-4 text-[#FF6A13]" />
                    <span>{t(UI_TEXT.common.callNow, lang)}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleNav('/quote')}
                    className="py-2.5 px-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white text-sm font-bold cursor-pointer"
                  >
                    {lang === 'hi' ? 'मुफ्त परामर्श' : 'Free Consultation'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Print-Only Branded Document Letterhead */}
        <div className="print-only pb-4 mb-4 border-b-2 border-[#0B1F4B]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xl font-extrabold tracking-tight text-[#0B1F4B]">
                {site.settings.siteName}
              </p>
              <p className="text-xs font-bold tracking-[0.1em] text-[#FF6A13] mt-0.5">
                {getTagline(site.settings.tagline, lang)}
              </p>
            </div>
            <div className="text-right text-xs text-[#475569] leading-relaxed">
              <p className="font-semibold text-[#0B1F4B] tabular-nums">
                {site.settings.phone} · {site.settings.email}
              </p>
              <p>{t(site.settings.address, lang)}</p>
              <p>{site.settings.website}</p>
            </div>
          </div>
        </div>

        {children}

        {/* Print-Only Document Footer */}
        <div className="print-only mt-8 pt-3 border-t border-[#CBD5E1] text-xs text-[#5B6B82]">
          <div className="flex items-center justify-between gap-4">
            <span>
              © {new Date().getFullYear()} {site.settings.siteName} · {site.settings.website}
            </span>
            <span className="tabular-nums">
              {site.settings.phone} · {site.settings.email}
            </span>
          </div>
        </div>
      </main>

      {/* Deep Navy Gradient Footer (Official Logo + Newsletter Unchanged) */}
      <footer className="hk-site-footer no-print hk-v3-navy-section text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-14">
          <NewsletterSubscription
            variant="footer"
            sourcePage={`${path || '/'} (footer)`}
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
            <div className="lg:col-span-4 space-y-4">
              <BrandMark light />
              <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
                {t(site.settings.footerAbout, lang)}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/20 text-sm font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#FF6A13]" />
                  <span className="tabular-nums">{site.settings.phone}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-semibold text-white whitespace-nowrap transition-all"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
              <div className="pt-2 flex items-center gap-3 text-white/80">
                {topSocials.map((s) => (
                  <a
                    key={s.key}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-[#FF6A13] text-white flex items-center justify-center transition-colors"
                  >
                    <SocialSvgIcon name={s.key} />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3.5">
              <h3 className="text-sm font-bold text-white">
                {lang === 'hi' ? 'कंपनी' : 'Company'}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                {[
                  { label: t(UI_TEXT.nav.about, lang), href: '/about' },
                  { label: t(UI_TEXT.nav.founder, lang), href: '/founder' },
                  { label: t(UI_TEXT.nav.portfolio, lang), href: '/portfolio' },
                  { label: t(UI_TEXT.nav.caseStudies, lang), href: '/case-studies' },
                  { label: t(UI_TEXT.nav.testimonials, lang), href: '/testimonials' },
                  { label: t(UI_TEXT.nav.blog, lang), href: '/blog' },
                  { label: t(UI_TEXT.nav.faq, lang), href: '/faq' },
                ].map((link) => (
                  <li key={link.href}>
                    <button
                      type="button"
                      onClick={() => handleNav(link.href)}
                      className="hover:text-[#FF8A00] transition-colors cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-sm font-bold text-white">
                {lang === 'hi' ? 'प्रमुख सेवाएं' : 'Core Services'}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                {site.services.slice(0, 7).map((srv) => (
                  <li key={srv.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(`/services/${srv.slug}`)}
                      className="hover:text-[#FF8A00] transition-colors text-left cursor-pointer"
                    >
                      {t(srv.title, lang)}
                    </button>
                  </li>
                ))}
                <li className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleNav('/services')}
                    className="inline-flex items-center gap-1 text-[#FF8A00] hover:text-white font-semibold transition-colors cursor-pointer"
                  >
                    <span>
                      {lang === 'hi' ? 'सभी सेवाएं देखें' : 'View all services'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="text-sm font-bold text-white">
                {lang === 'hi' ? 'संपर्क विवरण' : 'Contact Info'}
              </h3>
              <ul className="space-y-3 text-sm text-[#CBD5E1]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#FF6A13] shrink-0 mt-0.5" />
                  <span>{t(site.settings.address, lang)}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#FF6A13] shrink-0" />
                  <a href={telHref} className="hover:text-white tabular-nums font-medium">
                    {site.settings.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FF6A13] shrink-0" />
                  <a href={`mailto:${site.settings.email}`} className="hover:text-white">
                    {site.settings.email}
                  </a>
                </li>
              </ul>
              <p className="text-sm text-[#CBD5E1] pt-1 leading-relaxed">
                {t(site.settings.businessHours, lang)}
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#CBD5E1]">
            <p>
              © {new Date().getFullYear()} {site.settings.siteName}.{' '}
              {lang === 'hi' ? 'सर्वाधिकार सुरक्षित।' : 'All rights reserved.'}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleNav('/privacy-policy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t(UI_TEXT.common.privacyPolicy, lang)}
              </button>
              <button
                type="button"
                onClick={() => handleNav('/terms-conditions')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t(UI_TEXT.common.termsConditions, lang)}
              </button>
              <button
                type="button"
                onClick={() => handleNav('/disclaimer')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t(UI_TEXT.common.disclaimer, lang)}
              </button>
              <button
                type="button"
                onClick={() => setCookieReopenSignal((n) => n + 1)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'hi' ? 'कुकी सेटिंग्स' : 'Cookie Settings'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Cookie Consent Banner */}
      <CookieConsentBanner reopenSignal={cookieReopenSignal} />

      {/* Floating Green WhatsApp Button */}
      {!mobileOpen && !mobileSearchOpen && (
        <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-center gap-2.5">
          <div className="hidden md:block">
            <BackToTopButton threshold={500} />
          </div>
          <a
            href={waPrefilledHref}
            target="_blank"
            rel="noreferrer"
            aria-label={
              lang === 'hi'
                ? 'HK COMPUTERS से WhatsApp पर चैट करें'
                : 'Chat with HK COMPUTERS on WhatsApp'
            }
            title={lang === 'hi' ? 'WhatsApp पर चैट करें' : 'Chat on WhatsApp'}
            className="w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1EB958] active:scale-95 text-white shadow-[0_10px_24px_-4px_rgba(37,211,102,0.55)] flex items-center justify-center transition-all"
          >
            <WhatsAppSvgIcon className="w-7 h-7" />
          </a>
        </div>
      )}
    </div>
  );
}
