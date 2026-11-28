import { type ReactNode, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';

interface TrustedLogoItem {
  id: string;
  nameEn: string;
  nameHi: string;
  subEn: string;
  subHi: string;
  path: string;
  renderEmblem: (idPrefix: string) => ReactNode;
}

const SECTOR_LOGOS: TrustedLogoItem[] = [
  {
    id: 'schools',
    nameEn: 'Schools & Institutes',
    nameHi: 'स्कूल एवं शिक्षण संस्थान',
    subEn: 'ERP & Portals',
    subHi: 'ईआरपी एवं पोर्टल',
    path: '/services/school-management-software',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-school`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0B1F4D" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-school)`} />
        <path d="M20 9L7 15.5L20 22L33 15.5L20 9Z" fill="#FF7A00" />
        <path
          d="M12 18.6V25.5C12 27.6 15.6 29.5 20 29.5C24.4 29.5 28 27.6 28 25.5V18.6"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d="M31 17V25" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="31" cy="26.5" r="1.8" fill="#FBBF24" />
      </svg>
    ),
  },
  {
    id: 'hotels',
    nameEn: 'Hotels & Resorts',
    nameHi: 'होटल एवं रिसॉर्ट्स',
    subEn: 'Direct Booking',
    subHi: 'डायरेक्ट बुकिंग',
    path: '/services/hotel-resort-websites',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-hotel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0F766E" />
            <stop offset="100%" stopColor="#115E59" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-hotel)`} />
        <path
          d="M11 30V14C11 12.9 11.9 12 13 12H27C28.1 12 29 12.9 29 14V30"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          fill="none"
        />
        <path d="M9 30H31" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="15" y="16" width="3" height="3" rx="0.6" fill="#FCD34D" />
        <rect x="22" y="16" width="3" height="3" rx="0.6" fill="#FCD34D" />
        <rect x="15" y="21" width="3" height="3" rx="0.6" fill="#FCD34D" />
        <rect x="22" y="21" width="3" height="3" rx="0.6" fill="#FCD34D" />
        <path d="M18 30V26C18 25.4 18.4 25 19 25H21C21.6 25 22 25.4 22 26V30" fill="#F59E0B" />
      </svg>
    ),
  },
  {
    id: 'agriculture',
    nameEn: 'Agri & Mandi Traders',
    nameHi: 'कृषि एवं मंडी व्यापार',
    subEn: 'Malwa Region',
    subHi: 'मालवा क्षेत्र',
    path: '/services/agriculture-business-websites',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-agri`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#15803D" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-agri)`} />
        <circle cx="28" cy="12" r="3.5" fill="#FACC15" />
        <path
          d="M11 29C11 22 17 17 26 17C26 24 21 29 11 29Z"
          fill="#4ADE80"
        />
        <path
          d="M11 29C15 24 19.5 21 24.5 18.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M9 31.5H31" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'retail',
    nameEn: 'Retail & E-Commerce',
    nameHi: 'रिटेल एवं ई-कॉमर्स',
    subEn: 'Online Stores',
    subHi: 'ऑनलाइन स्टोर',
    path: '/services/ecommerce-websites',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-ecom`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF7A00" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-ecom)`} />
        <path
          d="M12 16H28L26.8 29H13.2L12 16Z"
          fill="#FFFFFF"
          fillOpacity="0.95"
        />
        <path
          d="M16 16V13.5C16 11.3 17.8 9.5 20 9.5C22.2 9.5 24 11.3 24 13.5V16"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M17.5 22L19.5 24L23.5 19.8" stroke="#0B1F4D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    id: 'healthcare',
    nameEn: 'Clinics & Healthcare',
    nameHi: 'क्लिनिक एवं हेल्थकेयर',
    subEn: 'Web & Booking',
    subHi: 'वेब एवं अपॉइंटमेंट',
    path: '/services/website-design-development',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-health`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-health)`} />
        <path
          d="M20 9L29 12.6V20.2C29 25.5 25.1 29.4 20 31C14.9 29.4 11 25.5 11 20.2V12.6L20 9Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <rect x="18" y="14.5" width="4" height="11" rx="1" fill="#F43F5E" />
        <rect x="14.5" y="18" width="11" height="4" rx="1" fill="#F43F5E" />
      </svg>
    ),
  },
  {
    id: 'msme',
    nameEn: 'MSMEs & Offices',
    nameHi: 'उद्यम एवं कार्यालय',
    subEn: 'Automation & CRM',
    subHi: 'ऑटोमेशन एवं सीआरएम',
    path: '/services/business-automation',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-msme`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-msme)`} />
        <rect x="10" y="21" width="5" height="9" rx="1.2" fill="#93C5FD" />
        <rect x="17.5" y="16" width="5" height="14" rx="1.2" fill="#FFFFFF" />
        <rect x="25" y="11" width="5" height="19" rx="1.2" fill="#FF7A00" />
      </svg>
    ),
  },
  {
    id: 'local-brands',
    nameEn: 'Local Shops & Brands',
    nameHi: 'स्थानीय दुकानें एवं ब्रांड्स',
    subEn: 'Google Maps SEO',
    subHi: 'गूगल मैप्स एसईओ',
    path: '/services/google-business-profile',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-local`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-local)`} />
        <path
          d="M20 9.5C15.6 9.5 12 13 12 17.4C12 23.1 20 31 20 31C20 31 28 23.1 28 17.4C28 13 24.4 9.5 20 9.5Z"
          fill="#FFFFFF"
        />
        <circle cx="20" cy="17.3" r="3.4" fill="#F59E0B" />
      </svg>
    ),
  },
  {
    id: 'it-labs',
    nameEn: 'IT & Computer Labs',
    nameHi: 'IT एवं कंप्यूटर लैब्स',
    subEn: 'Hardware & AMC',
    subHi: 'हार्डवेयर एवं एएमसी',
    path: '/services/it-solutions',
    renderEmblem: (prefix) => (
      <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={`${prefix}-it`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0B1F4D" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill={`url(#${prefix}-it)`} />
        <rect x="13" y="13" width="14" height="14" rx="3" fill="#FFFFFF" />
        <rect x="16.5" y="16.5" width="7" height="7" rx="1.2" fill="#FF7A00" />
        <path
          d="M17 9.5V12.5M23 9.5V12.5M17 27.5V30.5M23 27.5V30.5M9.5 17H12.5M9.5 23H12.5M27.5 17H30.5M27.5 23H30.5"
          stroke="#BAE6FD"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function createClientMonogram(label: string, accentIndex: number): ReactNode {
  const initials = label
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'HK';

  const palettes = [
    ['#0B1F4D', '#FF7A00'],
    ['#1D4ED8', '#F59E0B'],
    ['#0F766E', '#38BDF8'],
    ['#7C3AED', '#FB923C'],
  ];
  const [bg, dot] = palettes[accentIndex % palettes.length];

  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill={bg} />
      <circle cx="31" cy="9" r="3.2" fill={dot} />
      <text
        x="19"
        y="25"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {initials}
      </text>
    </svg>
  );
}

export function TrustedByCarousel() {
  const { lang, navigate, site } = useSite();
  const [paused, setPaused] = useState(false);

  const items = useMemo<TrustedLogoItem[]>(() => {
    const publishedClients: TrustedLogoItem[] = [];
    const seen = new Set<string>();

    site.portfolio
      .filter((project) => project.status === 'published')
      .forEach((project, idx) => {
        const titleEn = project.title?.en?.trim();
        const titleHi = project.title?.hi?.trim() || titleEn;
        if (!titleEn) return;
        const key = titleEn.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        publishedClients.push({
          id: `portfolio-${project.id}`,
          nameEn: titleEn,
          nameHi: titleHi || titleEn,
          subEn: project.category || 'Client Project',
          subHi: project.category || 'क्लाइंट प्रोजेक्ट',
          path: `/portfolio/${project.slug}`,
          renderEmblem: () => createClientMonogram(titleEn, idx),
        });
      });

    site.testimonials
      .filter((item) => item.status === 'published')
      .forEach((item, idx) => {
        const orgName = item.organization?.trim();
        if (!orgName) return;
        const key = orgName.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        publishedClients.push({
          id: `testimonial-${item.id}`,
          nameEn: orgName,
          nameHi: orgName,
          subEn: item.role || 'Verified Client',
          subHi: item.role || 'सत्यापित ग्राहक',
          path: '/portfolio',
          renderEmblem: () => createClientMonogram(orgName, idx + 2),
        });
      });

    return [...publishedClients, ...SECTOR_LOGOS];
  }, [site.portfolio, site.testimonials]);

  const renderTrack = (duplicate: boolean) => {
    const idPrefix = duplicate ? 'hk-tb-dup' : 'hk-tb-main';
    return (
      <div
        className="flex items-center gap-4 sm:gap-5 pr-4 sm:pr-5 shrink-0"
        aria-hidden={duplicate || undefined}
      >
        {items.map((item) => {
          const title = lang === 'hi' ? item.nameHi : item.nameEn;
          const subtitle = lang === 'hi' ? item.subHi : item.subEn;

          return (
            <button
              key={duplicate ? `${item.id}-dup` : item.id}
              type="button"
              tabIndex={duplicate ? -1 : 0}
              onClick={() => navigate(item.path)}
              aria-label={
                lang === 'hi'
                  ? `${title} — संबंधित सेवा देखें`
                  : `${title} — explore solutions`
              }
              className="group flex items-center gap-3.5 px-4 sm:px-5 py-3 rounded-xl bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/12 hover:border-[#0B1F4D]/35 dark:hover:border-[#FF7A00]/55 shadow-[0_1px_2px_rgba(11,31,77,0.04)] hover:shadow-[0_10px_24px_-12px_rgba(11,31,77,0.28)] dark:hover:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.65)] grayscale opacity-65 dark:opacity-75 hover:grayscale-0 hover:opacity-100 focus-visible:grayscale-0 focus-visible:opacity-100 hover:-translate-y-0.5 transition-[filter,opacity,transform,border-color,box-shadow] duration-300 ease-out cursor-pointer shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F9FC] dark:focus-visible:ring-offset-[#0A1730]"
            >
              <span className="transition-transform duration-300 ease-out group-hover:scale-105">
                {item.renderEmblem(idPrefix)}
              </span>
              <span className="flex flex-col min-w-0">
                <span className="text-sm font-extrabold tracking-tight text-[#0B1F4D] dark:text-white whitespace-nowrap leading-snug">
                  {title}
                </span>
                <span className="text-[11px] font-semibold tracking-wide text-[#64748B] dark:text-[#94A3B8] group-hover:text-[#FF7A00] dark:group-hover:text-[#FF9E44] transition-colors whitespace-nowrap leading-tight">
                  {subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="trusted-by-heading"
      className="no-print bg-[#F7F9FC] dark:bg-[#0A1730] border-b border-[#E2E8F0] dark:border-white/10 py-9 sm:py-11 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] uppercase text-[#FF7A00] mb-1">
              {lang === 'hi' ? 'विश्वसनीय सहयोग' : 'TRUSTED BY'}
            </p>
            <h2
              id="trusted-by-heading"
              className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0B1F4D] dark:text-white"
            >
              {lang === 'hi'
                ? 'उज्जैन, बड़नगर और मालवा के प्रमुख क्षेत्रों का भरोसा'
                : 'Trusted Across Local Businesses & Institutions in Ujjain & Malwa'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            aria-pressed={paused}
            aria-label={
              paused
                ? lang === 'hi'
                  ? 'लोगो स्क्रॉल चालू करें'
                  : 'Resume logo carousel'
                : lang === 'hi'
                  ? 'लोगो स्क्रॉल रोकें'
                  : 'Pause logo carousel'
            }
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0B1F4D] dark:text-[#CBD5E1] bg-white dark:bg-[#0E1E3C] border border-[#E2E8F0] dark:border-white/15 hover:border-[#0B1F4D]/40 dark:hover:border-[#FF7A00]/50 hover:text-[#FF7A00] dark:hover:text-[#FF9E44] transition-colors cursor-pointer shrink-0"
          >
            {paused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#FF7A00]" />
                <span>{lang === 'hi' ? 'चलाएं' : 'Play'}</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#0B1F4D] dark:text-[#CBD5E1]" />
                <span>{lang === 'hi' ? 'रोकें' : 'Pause'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Full-bleed Marquee Viewport with Soft Brand Edge Fade Masks */}
      <div className="relative max-w-[90rem] mx-auto">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 z-10 bg-gradient-to-r from-[#F7F9FC] dark:from-[#0A1730] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 z-10 bg-gradient-to-l from-[#F7F9FC] dark:from-[#0A1730] to-transparent"
        />

        <div
          className="hk-marquee-container overflow-hidden py-1.5"
          role="region"
          aria-label={
            lang === 'hi'
              ? 'विश्वसनीय क्षेत्रों और संगठनों की सूची'
              : 'Trusted sectors and organizations carousel'
          }
        >
          <div className="hk-marquee-track" data-paused={paused ? 'true' : 'false'}>
            {renderTrack(false)}
            {renderTrack(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
