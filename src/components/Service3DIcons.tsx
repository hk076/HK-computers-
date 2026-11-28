import React from 'react';

/**
 * Colourful 3D-style illustrated SVG icons for the 12 Services Page cards
 * and crisp line/duo icons for Homepage service cards matching the V3 mockup.
 */
export function Service3DIllustration({
  slug,
  className = 'w-20 h-16',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'website-design-development':
    case 'wordpress-websites':
    case 'custom-websites':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="s3d-web-scr" x1="12" y1="8" x2="78" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2563EB" />
              <stop offset="1" stopColor="#0B1F4D" />
            </linearGradient>
            <linearGradient id="s3d-web-base" x1="8" y1="56" x2="88" y2="66" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E2E8F0" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="68" rx="36" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          <rect x="16" y="10" width="64" height="44" rx="6" fill="#0B1F4D" />
          <rect x="20" y="14" width="56" height="36" rx="3" fill="url(#s3d-web-scr)" />
          <rect x="24" y="18" width="22" height="5" rx="2" fill="#FF6A13" />
          <rect x="24" y="26" width="30" height="3" rx="1.5" fill="#93C5FD" />
          <rect x="24" y="32" width="24" height="3" rx="1.5" fill="#CBD5E1" fillOpacity="0.8" />
          <rect x="24" y="39" width="16" height="7" rx="2" fill="#FF6A13" />
          <rect x="55" y="20" width="17" height="24" rx="2.5" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="58" y="24" width="11" height="8" rx="1.5" fill="#38BDF8" />
          <rect x="58" y="34" width="11" height="2.5" rx="1" fill="#0B1F4D" fillOpacity="0.5" />
          <rect x="58" y="38.5" width="8" height="2.5" rx="1" fill="#FF6A13" />
          <path d="M8 56H88L82 63H14L8 56Z" fill="url(#s3d-web-base)" />
          <rect x="39" y="56" width="18" height="3" rx="1.5" fill="#64748B" />
          <circle cx="77" cy="14" r="9" fill="#FF6A13" />
          <path d="M74 12L71.5 14L74 16M80 12L82.5 14L80 16M78 11L76 17" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'ecommerce-websites':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="s3d-cart" x1="20" y1="22" x2="78" y2="56" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF8A3D" />
              <stop offset="1" stopColor="#FF6A13" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="68" rx="30" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          <rect x="34" y="13" width="18" height="16" rx="3" fill="#2563EB" />
          <rect x="49" y="16" width="17" height="15" rx="3" fill="#16A34A" />
          <rect x="61" y="20" width="14" height="13" rx="3" fill="#FACC15" />
          <path d="M16 18H25L33 50H72L79 27H28" stroke="url(#s3d-cart)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31 32H76L71 49H34L31 32Z" fill="#FF6A13" fillOpacity="0.18" />
          <circle cx="38" cy="60" r="6" fill="#0B1F4D" />
          <circle cx="38" cy="60" r="2.5" fill="#FF6A13" />
          <circle cx="66" cy="60" r="6" fill="#0B1F4D" />
          <circle cx="66" cy="60" r="2.5" fill="#FF6A13" />
          <circle cx="24" cy="14" r="5" fill="#FACC15" />
        </svg>
      );

    case 'android-app-development':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="69" rx="28" ry="5" fill="#0B1F4D" fillOpacity="0.15" />
          <rect x="28" y="6" width="38" height="60" rx="8" fill="#0B1F4D" />
          <rect x="32" y="12" width="30" height="47" rx="4" fill="#1E3A8A" />
          <rect x="42" y="8.5" width="10" height="2" rx="1" fill="#64748B" />
          {/* Green Android Bot */}
          <path d="M38 35C38 29.5 42 25.5 47 25.5C52 25.5 56 29.5 56 35H38Z" fill="#4ADE80" />
          <line x1="41" y1="26.5" x2="38.5" y2="22" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />
          <line x1="53" y1="26.5" x2="55.5" y2="22" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />
          <circle cx="43.5" cy="31" r="1.4" fill="#0B1F4D" />
          <circle cx="50.5" cy="31" r="1.4" fill="#0B1F4D" />
          <rect x="38" y="37" width="18" height="14" rx="3" fill="#22C55E" />
          <rect x="33.5" y="37.5" width="3" height="10" rx="1.5" fill="#4ADE80" />
          <rect x="57.5" y="37.5" width="3" height="10" rx="1.5" fill="#4ADE80" />
          {/* Floating Orange Notification */}
          <rect x="57" y="14" width="22" height="15" rx="4" fill="#FF6A13" />
          <rect x="61" y="19" width="14" height="2.5" rx="1" fill="#FFFFFF" />
          <rect x="61" y="23.5" width="9" height="2" rx="1" fill="#FED7AA" />
        </svg>
      );

    case 'digital-marketing':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="32" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          <rect x="16" y="14" width="54" height="38" rx="6" fill="#0B1F4D" />
          <rect x="20" y="18" width="46" height="30" rx="3" fill="#EFF6FF" />
          {/* Rising chart inside monitor */}
          <rect x="26" y="36" width="6" height="9" rx="1.5" fill="#3B82F6" />
          <rect x="35" y="31" width="6" height="14" rx="1.5" fill="#2563EB" />
          <rect x="44" y="26" width="6" height="19" rx="1.5" fill="#FF6A13" />
          <path d="M26 32L37 25L48 21L59 23" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="38" y="52" width="10" height="8" fill="#64748B" />
          <rect x="30" y="59" width="26" height="4" rx="2" fill="#0B1F4D" />
          {/* 3D Megaphone */}
          <path d="M55 39L77 28V52L55 41V39Z" fill="#FF6A13" />
          <rect x="49" y="36" width="8" height="8" rx="2" fill="#0B1F4D" />
          <path d="M53 44L56 54H61L57 44" fill="#1E3A8A" />
          <path d="M81 35L86 33M82 40H88M81 45L86 47" stroke="#FF6A13" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'seo-services':
    case 'google-business-profile':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="30" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          {/* Chart card */}
          <rect x="14" y="14" width="44" height="42" rx="6" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="2" />
          <rect x="21" y="39" width="6" height="11" rx="1.5" fill="#60A5FA" />
          <rect x="30" y="32" width="6" height="18" rx="1.5" fill="#2563EB" />
          <rect x="39" y="23" width="6" height="27" rx="1.5" fill="#FF6A13" />
          <path d="M21 31L33 24L45 19" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
          {/* 3D Magnifying Glass */}
          <circle cx="58" cy="34" r="16" fill="#FFFFFF" stroke="#0B1F4D" strokeWidth="4.5" />
          <circle cx="58" cy="34" r="11" fill="#DBEAFE" />
          <path d="M51 35L56 39L66 28" stroke="#FF6A13" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M70 46L82 58" stroke="#FF6A13" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'computer-laptop-repair':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="34" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          <rect x="18" y="12" width="58" height="40" rx="5" fill="#0F172A" />
          <rect x="22" y="16" width="50" height="32" rx="2.5" fill="#1E3A8A" />
          <path d="M10 53H84L78 60H16L10 53Z" fill="#CBD5E1" />
          {/* Gear + Wrench */}
          <circle cx="47" cy="32" r="11" fill="#FF6A13" />
          <circle cx="47" cy="32" r="5" fill="#1E3A8A" />
          <path d="M62 21L75 34L70 39L57 26L62 21Z" fill="#F8FAFC" stroke="#0B1F4D" strokeWidth="1.5" />
          <circle cx="72" cy="19" r="6" fill="#38BDF8" />
        </svg>
      );

    case 'data-recovery':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="30" ry="5" fill="#0B1F4D" fillOpacity="0.15" />
          {/* 3D Server Cylinders */}
          <rect x="20" y="16" width="44" height="13" rx="4" fill="#1E3A8A" />
          <rect x="20" y="32" width="44" height="13" rx="4" fill="#0B1F4D" />
          <rect x="20" y="48" width="44" height="13" rx="4" fill="#1E3A8A" />
          <circle cx="28" cy="22.5" r="2.2" fill="#4ADE80" />
          <circle cx="28" cy="38.5" r="2.2" fill="#FF6A13" />
          <circle cx="28" cy="54.5" r="2.2" fill="#38BDF8" />
          <rect x="35" y="21" width="22" height="3" rx="1.5" fill="#93C5FD" />
          <rect x="35" y="37" width="22" height="3" rx="1.5" fill="#93C5FD" />
          <rect x="35" y="53" width="22" height="3" rx="1.5" fill="#93C5FD" />
          {/* Recovery Shield */}
          <path d="M68 24L81 29V41C81 49.5 75.5 55.5 68 58C60.5 55.5 55 49.5 55 41V29L68 24Z" fill="#FF6A13" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M63 41L67 45L74 36" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'school-management-software':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="34" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          {/* School Building */}
          <path d="M18 35L48 18L78 35H18Z" fill="#FF6A13" />
          <rect x="23" y="35" width="50" height="27" rx="2" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="2" />
          <rect x="42" y="45" width="12" height="17" rx="1.5" fill="#0B1F4D" />
          <rect x="28" y="41" width="9" height="9" rx="1.5" fill="#38BDF8" />
          <rect x="59" y="41" width="9" height="9" rx="1.5" fill="#38BDF8" />
          {/* Graduation Cap on top */}
          <path d="M48 8L64 14L48 20L32 14L48 8Z" fill="#0B1F4D" />
          <path d="M61 15V22" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'hotel-resort-websites':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="36" ry="5" fill="#0B1F4D" fillOpacity="0.15" />
          {/* Palace / Resort */}
          <rect x="22" y="26" width="52" height="36" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <path d="M36 26C36 17 41 12 48 12C55 12 60 17 60 26H36Z" fill="#FF6A13" />
          <rect x="46.5" y="7" width="3" height="6" rx="1" fill="#D97706" />
          <rect x="28" y="33" width="8" height="9" rx="2" fill="#0B1F4D" />
          <rect x="44" y="33" width="8" height="9" rx="2" fill="#0B1F4D" />
          <rect x="60" y="33" width="8" height="9" rx="2" fill="#0B1F4D" />
          <path d="M42 62V50C42 47 44.5 45 48 45C51.5 45 54 47 54 50V62H42Z" fill="#B45309" />
          <circle cx="16" cy="54" r="7" fill="#16A34A" />
          <circle cx="80" cy="54" r="7" fill="#16A34A" />
        </svg>
      );

    case 'agriculture-business-websites':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="32" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          {/* Globe / Field Base */}
          <path d="M20 55C28 45 68 45 76 55C70 63 26 63 20 55Z" fill="#16A34A" />
          <path d="M28 57C36 51 60 51 68 57" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
          {/* Lush Plant */}
          <path d="M48 52V25" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M48 36C35 36 28 28 29 18C39 18 48 24 48 36Z" fill="#22C55E" />
          <path d="M48 31C61 31 68 23 67 13C57 13 48 19 48 31Z" fill="#4ADE80" />
          <circle cx="72" cy="20" r="7" fill="#FACC15" />
        </svg>
      );

    case 'business-automation':
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="32" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          {/* Interlocked Gears */}
          <circle cx="38" cy="39" r="16" fill="#0B1F4D" />
          <circle cx="38" cy="39" r="7" fill="#FFFFFF" />
          <circle cx="62" cy="27" r="12" fill="#FF6A13" />
          <circle cx="62" cy="27" r="5" fill="#FFFFFF" />
          <circle cx="63" cy="51" r="9" fill="#16A34A" />
          <circle cx="63" cy="51" r="3.5" fill="#FFFFFF" />
          <path d="M22 20L32 28M70 15L66 20" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    default:
      // IT Consulting & Support
      return (
        <svg viewBox="0 0 96 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="68" rx="32" ry="5" fill="#0B1F4D" fillOpacity="0.14" />
          <rect x="20" y="14" width="56" height="38" rx="6" fill="#1E3A8A" />
          <rect x="25" y="19" width="46" height="28" rx="3" fill="#EFF6FF" />
          <circle cx="48" cy="31" r="7" fill="#FF6A13" />
          <path d="M36 45C38 40 43 38 48 38C53 38 58 40 60 45" fill="#0B1F4D" />
          <rect x="42" y="52" width="12" height="7" fill="#64748B" />
          <rect x="34" y="59" width="28" height="4" rx="2" fill="#0B1F4D" />
          <circle cx="74" cy="20" r="8" fill="#16A34A" />
          <path d="M70.5 20L73 22.5L78 17.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

/**
 * Crisp Homepage Service Icon (matching the orange & green icons in the mockup's homepage grid)
 */
export function HomeServiceIcon({
  slug,
  highlighted = false,
}: {
  slug: string;
  highlighted?: boolean;
}) {
  const strokeColor = highlighted ? '#FF8A3D' : '#FF6A13';

  if (slug === 'android-app-development') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
        <path d="M12 18C12 13.6 15.6 10 20 10C24.4 10 28 13.6 28 18H12Z" fill="#78C257" />
        <line x1="15" y1="11.5" x2="12.5" y2="7.5" stroke="#78C257" strokeWidth="2" strokeLinecap="round" />
        <line x1="25" y1="11.5" x2="27.5" y2="7.5" stroke="#78C257" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16.5" cy="14.5" r="1.2" fill="#FFFFFF" />
        <circle cx="23.5" cy="14.5" r="1.2" fill="#FFFFFF" />
        <rect x="12" y="19.5" width="16" height="12" rx="2.5" fill="#78C257" />
        <rect x="8" y="19.5" width="2.8" height="8.5" rx="1.4" fill="#78C257" />
        <rect x="29.2" y="19.5" width="2.8" height="8.5" rx="1.4" fill="#78C257" />
        <rect x="15" y="31" width="3" height="5" rx="1.5" fill="#78C257" />
        <rect x="22" y="31" width="3" height="5" rx="1.5" fill="#78C257" />
      </svg>
    );
  }

  if (slug === 'agriculture-business-websites') {
    return (
      <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
        <path d="M20 33V16" stroke="#22A047" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M20 22C12 22 8 17 8 11C15 11 20 15 20 22Z" stroke="#22A047" strokeWidth="2.2" fill="#22A047" fillOpacity="0.16" />
        <path d="M20 19C28 19 32 14 32 8C25 8 20 12 20 19Z" stroke="#22A047" strokeWidth="2.2" fill="#22A047" fillOpacity="0.22" />
        <path d="M12 33H28" stroke="#22A047" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  switch (slug) {
    case 'website-design-development':
      return (
        <svg viewBox="0 0 44 40" fill="none" className="w-11 h-10" aria-hidden="true">
          <rect x="6" y="7" width="32" height="22" rx="3" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M3 32H41" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 15L13.5 18L17 21M27 15L30.5 18L27 21M23.5 13.5L20.5 22.5" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ecommerce-websites':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path d="M6 10H11L15 26H31L34 15H13" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17" cy="32" r="2.5" fill={strokeColor} />
          <circle cx="29" cy="32" r="2.5" fill={strokeColor} />
        </svg>
      );
    case 'digital-marketing':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path d="M8 18V23H13L27 29V11L13 17H8V18Z" stroke={strokeColor} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 23L16 31H20L18 24" stroke={strokeColor} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M31 16L34 14M32 20H35M31 24L34 26" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'seo-services':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <circle cx="18" cy="18" r="9.5" stroke={strokeColor} strokeWidth="2.4" />
          <path d="M25.5 25.5L33 33" stroke={strokeColor} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M14 19L17 22L23 15" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'computer-laptop-repair':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <rect x="6" y="8" width="28" height="19" rx="2.5" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M4 31H36" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 14L24 22M24 14L21 17M16 22L19 19" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'data-recovery':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <ellipse cx="20" cy="11" rx="11" ry="4" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M9 11V29C9 31.2 13.9 33 20 33C26.1 33 31 31.2 31 29V11" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M9 20C9 22.2 13.9 24 20 24C26.1 24 31 22.2 31 20" stroke={strokeColor} strokeWidth="2.2" />
        </svg>
      );
    case 'school-management-software':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path d="M6 16L20 9L34 16L20 23L6 16Z" stroke={strokeColor} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 19.5V27.5C12 29.5 15.6 31 20 31C24.4 31 28 29.5 28 27.5V19.5" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M32 17V25" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'hotel-resort-websites':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <rect x="9" y="8" width="22" height="25" rx="2" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M6 33H34" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="14" y="13" width="3.5" height="3.5" fill={strokeColor} />
          <rect x="22.5" y="13" width="3.5" height="3.5" fill={strokeColor} />
          <rect x="14" y="20" width="3.5" height="3.5" fill={strokeColor} />
          <rect x="22.5" y="20" width="3.5" height="3.5" fill={strokeColor} />
          <rect x="17.5" y="26.5" width="5" height="6.5" fill={strokeColor} />
        </svg>
      );
    default:
      // Business Automation
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <circle cx="20" cy="11" r="4" stroke={strokeColor} strokeWidth="2.2" />
          <circle cx="10" cy="29" r="4" stroke={strokeColor} strokeWidth="2.2" />
          <circle cx="30" cy="29" r="4" stroke={strokeColor} strokeWidth="2.2" />
          <path d="M18 14.5L12 25.5M22 14.5L28 25.5M14 29H26" stroke={strokeColor} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
}
