import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  Database,
  GraduationCap,
  Headphones,
  Home,
  Laptop,
  Layers,
  Mail,
  MapPin,
  Megaphone,
  Monitor,
  Network,
  PenTool,
  Phone,
  Rocket,
  Search,
  Settings,
  ShoppingCart,
  Smartphone,
  Sprout,
  Star,
  Users,
  Wrench,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { t } from '../data/translations.ts';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { formatDate } from '../utils/safeUrl.ts';
import { useToast } from '../components/DesignSystem.tsx';
import { SHOWCASE_PORTFOLIO_ITEMS } from '../components/MockupVisuals.tsx';
import type { PublicMetricsResponse } from '../types/cms.ts';

function WhatsAppCircleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-[#25D366] text-white shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-[65%] h-[65%]">
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.82 14.01c-.25.7-1.45 1.33-2.01 1.42-.51.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.23.58.35.08.13.08.73-.17 1.43z" />
      </svg>
    </span>
  );
}

/**
 * Exact 11 Service Tiles matching Image 1 (single row on desktop, first tile navy/active)
 */
const SERVICE_TILES = [
  {
    slug: 'website-design-development',
    title: { en: 'Website Design & Development', hi: 'वेबसाइट डिज़ाइन एवं डेवलपमेंट' },
    active: true,
    iconType: 'web' as const,
  },
  {
    slug: 'ecommerce-websites',
    title: { en: 'E-Commerce Solutions', hi: 'ई-कॉमर्स सॉल्यूशंस' },
    active: false,
    iconType: 'ecom' as const,
  },
  {
    slug: 'android-app-development',
    title: { en: 'Android App Development', hi: 'एंड्रॉइड ऐप डेवलपमेंट' },
    active: false,
    iconType: 'android' as const,
  },
  {
    slug: 'digital-marketing',
    title: { en: 'Digital Marketing', hi: 'डिजिटल मार्केटिंग' },
    active: false,
    iconType: 'marketing' as const,
  },
  {
    slug: 'seo-services',
    title: { en: 'SEO Services', hi: 'SEO सेवाएं' },
    active: false,
    iconType: 'seo' as const,
  },
  {
    slug: 'computer-laptop-repair',
    title: { en: 'Computer & Laptop Repair', hi: 'कंप्यूटर व लैपटॉप रिपेयर' },
    active: false,
    iconType: 'repair' as const,
  },
  {
    slug: 'data-recovery',
    title: { en: 'Data Recovery', hi: 'डेटा रिकवरी' },
    active: false,
    iconType: 'data' as const,
  },
  {
    slug: 'school-management-software',
    title: { en: 'School Management', hi: 'स्कूल मैनेजमेंट' },
    active: false,
    iconType: 'school' as const,
  },
  {
    slug: 'hotel-resort-websites',
    title: { en: 'Hotel & Resort Website', hi: 'होटल व रिसॉर्ट वेबसाइट' },
    active: false,
    iconType: 'hotel' as const,
  },
  {
    slug: 'agriculture-business-websites',
    title: { en: 'Agriculture Business Website', hi: 'कृषि व्यवसाय वेबसाइट' },
    active: false,
    iconType: 'agri' as const,
  },
  {
    slug: 'business-automation',
    title: { en: 'Business Automation', hi: 'बिज़नेस ऑटोमेशन' },
    active: false,
    iconType: 'automation' as const,
  },
];

function ServiceTileIcon({
  iconType,
}: {
  iconType: (typeof SERVICE_TILES)[number]['iconType'];
}) {
  const orange = 'w-7 h-7 text-[#FF6A13] stroke-[1.9]';
  switch (iconType) {
    case 'web':
      return (
        <span className="relative inline-flex items-center justify-center w-8 h-8">
          <Monitor className="w-8 h-8 text-[#FF8A00] stroke-[1.8]" />
          <Code2 className="w-3.5 h-3.5 text-[#FF8A00] absolute top-[6px] stroke-[2.4]" />
        </span>
      );
    case 'ecom':
      return <ShoppingCart className={orange} />;
    case 'android':
      return <Smartphone className={orange} />;
    case 'marketing':
      return <Megaphone className={orange} />;
    case 'seo':
      return <Search className={orange} />;
    case 'repair':
      return (
        <span className="relative inline-flex items-center justify-center w-8 h-8">
          <Laptop className="w-7 h-7 text-[#FF6A13] stroke-[1.8]" />
          <Wrench className="w-3 h-3 text-[#FF8A00] absolute top-[6px] stroke-[2.3]" />
        </span>
      );
    case 'data':
      return <Database className={orange} />;
    case 'school':
      return <GraduationCap className={orange} />;
    case 'hotel':
      return <Building2 className={orange} />;
    case 'agri':
      return <Sprout className="w-7 h-7 text-[#16A34A] stroke-[2]" />;
    case 'automation':
      return <Network className={orange} />;
  }
}

/**
 * Hero Center Visual: Realistic Laptop + Smartphone + HK Mug + Potted Plant on Desk
 * Matches Image 1 composition directly inside HomePage.tsx
 */
function HeroDeviceShowcase() {
  return (
    <div className="relative w-full max-w-[540px] mx-auto pt-3 pb-4 select-none">
      {/* Warm office ambient glow behind laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 right-4 w-72 h-56 rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FF8A00 0%, rgba(255,106,19,0.2) 48%, transparent 75%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-2 w-56 h-48 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 72%)' }}
      />

      {/* Main Laptop + Desk Stage */}
      <div className="relative mx-auto w-full px-1 sm:px-2">
        {/* Potted Plant Behind Right */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute right-1 bottom-11 z-10 w-[76px]"
        >
          <svg viewBox="0 0 90 130" fill="none" className="w-full h-auto drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]">
            <path d="M44 76C34 52 16 32 10 18C26 24 40 42 46 66Z" fill="#4ADE80" />
            <path d="M46 76C48 48 58 24 74 10C72 28 60 50 50 74Z" fill="#22C55E" />
            <path d="M44 74C28 58 12 52 4 44C20 42 36 52 46 68Z" fill="#16A34A" />
            <path d="M48 74C62 56 76 48 86 38C74 52 60 64 50 76Z" fill="#15803D" />
            <path d="M45 72C42 44 43 22 47 6C52 24 51 48 49 72Z" fill="#86EFAC" />
            {/* White Ceramic Pot */}
            <path d="M22 72H68L63 120C62.5 124 58 127 45 127C32 127 27.5 124 27 120L22 72Z" fill="url(#hkPotGrad)" />
            <ellipse cx="45" cy="72" rx="23" ry="4.5" fill="#14532D" />
            <defs>
              <linearGradient id="hkPotGrad" x1="22" y1="72" x2="68" y2="125" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFFFFF" />
                <stop offset="0.65" stopColor="#E2E8F0" />
                <stop offset="1" stopColor="#94A3B8" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* 3D Tilted Modern Laptop */}
        <div
          className="relative z-20 ml-auto mr-2 sm:mr-10 w-[86%] sm:w-[78%]"
          style={{
            transform: 'perspective(1100px) rotateY(-8deg) rotateX(2deg)',
          }}
        >
          {/* Laptop Screen Lid */}
          <div className="rounded-t-[16px] bg-[#0B1224] p-[6px] sm:p-[8px] border border-white/25 shadow-[0_24px_50px_-12px_rgba(2,6,23,0.85)]">
            <div className="w-1.5 h-1.5 rounded-full bg-white/30 mx-auto mb-1" />
            {/* Screen Viewport Showing HK COMPUTERS Site */}
            <div className="rounded-[10px] overflow-hidden bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#16367C] aspect-[16/10] flex flex-col relative">
              {/* Mini Top White Header inside Laptop */}
              <div className="bg-white px-2.5 py-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <img src="/assets/hk-logo.png" alt="" className="h-3.5 w-auto object-contain" />
                  <span className="text-[7px] sm:text-[8px] font-extrabold text-[#0B1F4B] tracking-tight">
                    <span className="text-[#FF6A13]">HK</span> COMPUTERS
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-[6px] font-bold text-[#334155]">
                  <span className="text-[#FF6A13]">Home</span>
                  <span>Services</span>
                  <span>Solutions</span>
                  <span>Portfolio</span>
                </div>
                <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-[5.5px] font-bold text-white">
                  Free Quote
                </span>
              </div>

              {/* Mini Hero Body inside Laptop */}
              <div className="flex-1 p-2.5 sm:p-3.5 grid grid-cols-12 gap-2 items-center relative">
                <div className="col-span-7 space-y-1.5 text-left">
                  <p className="text-[8.5px] sm:text-[10.5px] font-extrabold text-white leading-[1.18]">
                    Technology That Moves
                    <span className="block text-[#FF8A00]">Your Business Forward.</span>
                  </p>
                  <p className="font-hindi text-[6.5px] sm:text-[7.5px] text-white/80 leading-tight">
                    आपके व्यवसाय को डिजिटल भविष्य की ओर ले जाने वाली तकनीक।
                  </p>
                  <div className="flex items-center gap-1 pt-0.5">
                    <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-[6px] font-bold text-white">
                      Explore Services
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full border border-white/40 text-[5.5px] text-white/90">
                      Get Quote
                    </span>
                  </div>
                </div>
                {/* Mini Dashboard Card inside Laptop Right */}
                <div className="col-span-5 bg-white/12 border border-white/20 rounded-lg p-1.5 backdrop-blur-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[5.5px] font-bold text-white/90">Live Analytics</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <div className="bg-white/95 rounded p-1">
                      <span className="block text-[5px] text-[#64748B]">Clients</span>
                      <span className="block text-[7.5px] font-extrabold text-[#0B1F4B]">500+</span>
                    </div>
                    <div className="bg-[#FF6A13] rounded p-1">
                      <span className="block text-[5px] text-white/85">Growth</span>
                      <span className="block text-[7.5px] font-extrabold text-white">+98%</span>
                    </div>
                  </div>
                  <div className="flex items-end gap-0.5 h-6 pt-1 px-0.5">
                    <span className="flex-1 bg-sky-300/80 rounded-t h-[45%]" />
                    <span className="flex-1 bg-sky-400/90 rounded-t h-[65%]" />
                    <span className="flex-1 bg-[#FF8A00] rounded-t h-[85%]" />
                    <span className="flex-1 bg-[#FF6A13] rounded-t h-full" />
                  </div>
                </div>
              </div>

              {/* Mini Bottom White Cards Strip inside Laptop */}
              <div className="bg-white/95 px-2.5 py-1.5 grid grid-cols-4 gap-1.5">
                {['Web Design', 'E-Commerce', 'Android App', 'Billing ERP'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    className={`rounded px-1 py-1 text-center text-[5.5px] font-bold ${
                      idx === 0 ? 'bg-[#0B1F4B] text-white' : 'bg-[#F1F5FB] text-[#0B1F4B]'
                    }`}
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Silver Metallic Laptop Keyboard Base */}
          <div className="relative h-3.5 sm:h-4 -mx-[4%] rounded-b-[14px] bg-gradient-to-b from-[#E2E8F0] via-[#CBD5E1] to-[#64748B] shadow-[0_14px_24px_-4px_rgba(2,6,23,0.8)] border-t border-white/80">
            <div className="w-16 h-1 rounded-b-full bg-[#94A3B8] mx-auto" />
          </div>
        </div>

        {/* Angled Realistic Smartphone on Front-Left */}
        <div
          className="absolute left-1 sm:left-3 bottom-3 z-30 w-[29%] sm:w-[25%] max-w-[130px]"
          style={{
            transform: 'perspective(900px) rotateY(10deg) rotateZ(-2deg)',
          }}
        >
          <div className="rounded-[18px] bg-[#0F172A] p-[4px] border border-white/30 shadow-[0_20px_36px_-8px_rgba(2,6,23,0.9)]">
            <div className="w-8 h-1 rounded-full bg-white/25 mx-auto my-0.5" />
            <div className="rounded-[13px] overflow-hidden bg-gradient-to-b from-[#071538] via-[#0B1F4B] to-[#122D6E] aspect-[9/17] flex flex-col">
              <div className="bg-white px-1.5 py-1 flex items-center justify-between">
                <img src="/assets/hk-logo.png" alt="" className="h-2.5 w-auto object-contain" />
                <span className="text-[5.5px] font-extrabold text-[#0B1F4B]">HK COMPUTERS</span>
              </div>
              <div className="p-2 flex-1 flex flex-col justify-between text-left">
                <div className="space-y-1">
                  <span className="inline-block px-1.5 py-0.5 rounded-full bg-[#FF6A13]/25 border border-[#FF6A13]/60 text-[5px] text-white font-semibold">
                    IT &amp; Digital
                  </span>
                  <p className="text-[7px] font-extrabold text-white leading-tight">
                    Smart Digital <span className="text-[#FF8A00]">Solutions</span>
                  </p>
                  <span className="inline-block px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-[5.5px] font-bold text-white">
                    Get Quote
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 pt-1">
                  <div className="rounded bg-white/95 p-1 text-center">
                    <span className="block text-[7px] font-extrabold text-[#0B1F4B]">500+</span>
                    <span className="block text-[4.5px] text-[#475569]">Clients</span>
                  </div>
                  <div className="rounded bg-white/95 p-1 text-center">
                    <span className="block text-[7px] font-extrabold text-[#FF6A13]">150+</span>
                    <span className="block text-[4.5px] text-[#475569]">Projects</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ceramic Coffee Mug with Official HK Logo on Front-Right */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center absolute right-2 bottom-2.5 z-30 drop-shadow-[0_14px_18px_rgba(2,6,23,0.65)]"
        >
          <div className="relative w-12 h-13 rounded-b-xl rounded-t-sm bg-gradient-to-r from-[#F8FAFC] via-white to-[#CBD5E1] border border-white/80 flex items-center justify-center">
            <img src="/assets/hk-logo.png" alt="" className="w-8 h-auto object-contain" />
            {/* Mug Handle */}
            <span className="absolute -right-3 top-2.5 w-3.5 h-7 rounded-r-full border-[3.5px] border-l-0 border-[#E2E8F0]" />
          </div>
        </div>

        {/* Reflective Desk Ground Shadow */}
        <div
          aria-hidden="true"
          className="h-3 w-[94%] mx-auto -mt-1 rounded-full bg-black/45 blur-md"
        />
      </div>
    </div>
  );
}

/**
 * Dark Billing Card Visual: Laptop with Billing Dashboard + Thermal Receipt Printer
 * Matches Image 1 Card 3 Right Side
 */
function BillingLaptopVisual() {
  return (
    <div className="relative w-full max-w-[260px] mx-auto select-none pt-1">
      {/* Tilted Laptop */}
      <div
        className="relative z-10 w-[90%]"
        style={{ transform: 'perspective(800px) rotateY(-10deg)' }}
      >
        <div className="rounded-t-xl bg-[#0F172A] p-1.5 border border-white/25 shadow-2xl">
          <div className="rounded-md bg-[#F8FAFC] overflow-hidden aspect-[16/10] flex flex-col">
            {/* Mini App Header */}
            <div className="bg-[#0B1F4B] px-2 py-1 flex items-center justify-between">
              <span className="text-[6px] font-bold text-white">HK Billing ERP</span>
              <span className="text-[5.5px] text-[#FF8A00] font-semibold">GST Ready</span>
            </div>
            {/* KPI Row */}
            <div className="p-1.5 grid grid-cols-4 gap-1">
              {[
                { val: '₹1,23,500', bg: 'bg-blue-50 text-[#0B1F4B]' },
                { val: '154', bg: 'bg-indigo-50 text-[#1D4ED8]' },
                { val: '₹12,000', bg: 'bg-orange-50 text-[#EA580C]' },
                { val: '206', bg: 'bg-emerald-50 text-[#15803D]' },
              ].map((kpi, i) => (
                <div key={i} className={`rounded px-1 py-1 text-center ${kpi.bg}`}>
                  <span className="block text-[5.5px] font-extrabold tabular-nums leading-none">
                    {kpi.val}
                  </span>
                </div>
              ))}
            </div>
            {/* Mini Charts Row */}
            <div className="px-1.5 pb-1.5 flex-1 grid grid-cols-12 gap-1.5 items-center">
              <div className="col-span-5 bg-white rounded border border-[#E2E8F0] p-1 flex items-center justify-center h-full">
                <svg viewBox="0 0 36 36" className="w-9 h-9">
                  <circle cx="18" cy="18" r="12" fill="none" stroke="#E2E8F0" strokeWidth="5" />
                  <circle
                    cx="18"
                    cy="18"
                    r="12"
                    fill="none"
                    stroke="#FF6A13"
                    strokeWidth="5"
                    strokeDasharray="44 75"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="12"
                    fill="none"
                    stroke="#0B1F4B"
                    strokeWidth="5"
                    strokeDasharray="24 75"
                    strokeDashoffset="-46"
                  />
                </svg>
              </div>
              <div className="col-span-7 bg-white rounded border border-[#E2E8F0] p-1.5 h-full flex flex-col justify-end">
                <div className="flex items-end gap-1 h-9">
                  <span className="flex-1 bg-[#0B1F4B] rounded-t h-[50%]" />
                  <span className="flex-1 bg-[#FF6A13] rounded-t h-[75%]" />
                  <span className="flex-1 bg-[#38BDF8] rounded-t h-[60%]" />
                  <span className="flex-1 bg-[#FF8A00] rounded-t h-[95%]" />
                  <span className="flex-1 bg-[#22C55E] rounded-t h-[70%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="h-2.5 -mx-1 rounded-b-lg bg-gradient-to-b from-[#E2E8F0] to-[#94A3B8] shadow-md" />
      </div>

      {/* Mini Thermal POS Receipt Printer on Bottom Right */}
      <div className="absolute right-0 bottom-0 z-20 w-[68px] drop-shadow-[0_12px_18px_rgba(0,0,0,0.65)]">
        {/* Printed Paper Receipt */}
        <div className="w-10 mx-auto bg-white rounded-t-sm px-1.5 py-1 border border-[#CBD5E1] text-[4.5px] text-[#0B1F4B] font-mono leading-tight -mb-1 relative z-10">
          <div className="font-bold text-center border-b border-dashed border-[#94A3B8] pb-0.5">
            TAX INVOICE
          </div>
          <div className="flex justify-between mt-0.5">
            <span>Item 1</span>
            <span>850</span>
          </div>
          <div className="flex justify-between font-bold border-t border-dashed border-[#94A3B8] mt-0.5 pt-0.5">
            <span>TOT</span>
            <span>₹990</span>
          </div>
        </div>
        {/* Black Printer Body */}
        <div className="rounded-lg bg-gradient-to-b from-[#334155] via-[#1E293B] to-[#0F172A] border border-white/20 p-2 relative z-20">
          <div className="h-1 w-full bg-[#020617] rounded-full mb-1.5" />
          <div className="flex items-center justify-between">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" />
            <span className="w-5 h-1 rounded bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  const { lang, navigate, site } = useSite();
  const { pushToast } = useToast();
  const [metrics, setMetrics] = useState<PublicMetricsResponse | null>(null);
  const [portfolioStart, setPortfolioStart] = useState(0);

  // Quick Contact Form state (Preserved Unchanged)
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cMessage, setCMessage] = useState('');
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cError, setCError] = useState('');
  const [cEnquiryCode, setCEnquiryCode] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/public/metrics', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicMetricsResponse | null) => {
        if (data && typeof data.completedProjects === 'number') {
          setMetrics(data);
        }
      })
      .catch(() => {
        // Fallback stats below remain crisp
      });
    return () => controller.abort();
  }, []);

  const homePage = site.pages.find((p) => p.slug === 'home');
  const waNumber = site.settings.whatsapp.replace(/\D/g, '');
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    lang === 'hi'
      ? 'नमस्ते HK COMPUTERS, मुझे वेबसाइट / सॉफ्टवेयर / IT सेवा के बारे में जानकारी चाहिए।'
      : 'Namaste HK COMPUTERS, I would like a free consultation for my business.'
  )}`;
  const telHref = `tel:${site.settings.phone.replace(/\s+/g, '')}`;

  const happyClientsVal =
    metrics && metrics.happyClients > 0 ? `${metrics.happyClients}+` : '500+';
  const projectsVal =
    metrics && metrics.completedProjects > 0 ? `${metrics.completedProjects}+` : '150+';
  const yearsVal =
    metrics && metrics.yearsOfExperience > 0 ? `${metrics.yearsOfExperience}+` : '10+';

  // 4 Hero Right-Side Stat Cards (Exact Image 1)
  const heroStats = [
    {
      icon: Users,
      value: happyClientsVal,
      label: lang === 'hi' ? 'संतुष्ट ग्राहक' : 'Happy Clients',
    },
    {
      icon: Layers,
      value: projectsVal,
      label: lang === 'hi' ? 'पूर्ण प्रोजेक्ट्स' : 'Projects Delivered',
    },
    {
      icon: Star,
      value: yearsVal,
      label: lang === 'hi' ? 'वर्षों का अनुभव' : 'Years Experience',
    },
    {
      icon: Headphones,
      value: '24×7',
      label: lang === 'hi' ? 'तकनीकी सपोर्ट' : 'Technical Support',
    },
  ];

  // 4 Orange-Check Hero Highlights (Exact Image 1)
  const heroChecks = [
    lang === 'hi' ? 'वेबसाइट एवं ऐप डेवलपमेंट' : 'Website & App Development',
    lang === 'hi' ? 'बिज़नेस ऑटोमेशन' : 'Business Automation',
    lang === 'hi' ? 'IT सपोर्ट एवं डेटा रिकवरी' : 'IT Support & Data Recovery',
    lang === 'hi' ? 'डिजिटल मार्केटिंग एवं SEO' : 'Digital Marketing & SEO',
  ];

  // Why Choose HK COMPUTERS? 4 Points (Exact Image 1)
  const whyChoosePoints = [
    lang === 'hi' ? 'भरोसेमंद और अनुभवी टीम' : 'Reliable & Expert Team',
    lang === 'hi' ? 'कस्टमाइज़्ड बिज़नेस सॉल्यूशंस' : 'Customized Business Solutions',
    lang === 'hi' ? 'पारदर्शी कार्य प्रक्रिया' : 'Transparent Work Process',
    lang === 'hi' ? 'किफ़ायती और स्केलेबल सेवाएं' : 'Affordable & Scalable Services',
  ];

  // 5-Step Working Process (Exact Image 1 Text & Icons)
  const workingProcessSteps = [
    {
      num: '01',
      icon: Search,
      title: 'Discover',
      hindi: 'आवश्यकता समझना',
    },
    {
      num: '02',
      icon: ClipboardList,
      title: 'Plan',
      hindi: 'योजना बनाना',
    },
    {
      num: '03',
      icon: PenTool,
      title: 'Design',
      hindi: 'आकर्षक डिज़ाइन',
    },
    {
      num: '04',
      icon: Code2,
      title: 'Develop',
      hindi: 'मजबूत विकास',
    },
    {
      num: '05',
      icon: Rocket,
      title: 'Deliver',
      hindi: 'समय पर डिलीवरी',
    },
  ];

  // Portfolio Carousel Items: Exact 4 Named Projects First (PrepZora, Ranveer Palace, Trishakti Green Naturals, KrishiLedger), followed by any additional CMS items
  const allPortfolioItems = useMemo(() => {
    const primaryFour = SHOWCASE_PORTFOLIO_ITEMS.map((item) => ({
      id: item.id,
      slug: item.slug,
      title:
        item.id === 'showcase-trishakti'
          ? { en: 'Trishakti Green', hi: 'त्रिशक्ति ग्रीन' }
          : item.title,
      subtitle:
        item.id === 'showcase-trishakti'
          ? { en: 'Naturals E-Commerce', hi: 'नेचुरल्स ई-कॉमर्स' }
          : item.subtitle,
      image: item.image,
    }));
    const existingSlugs = new Set(primaryFour.map((c) => c.slug));
    const extras = site.portfolio
      .filter((p) => !existingSlugs.has(p.slug))
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: { en: p.category, hi: p.category },
        image: p.image,
      }));
    return [...primaryFour, ...extras];
  }, [site.portfolio]);

  const visiblePortfolio = useMemo(() => {
    const total = allPortfolioItems.length;
    if (total <= 4) return allPortfolioItems;
    return Array.from({ length: 4 }, (_, offset) => allPortfolioItems[(portfolioStart + offset) % total]);
  }, [allPortfolioItems, portfolioStart]);

  const handlePrevPortfolio = () => {
    setPortfolioStart((prev) => (prev - 1 + allPortfolioItems.length) % allPortfolioItems.length);
  };

  const handleNextPortfolio = () => {
    setPortfolioStart((prev) => (prev + 1) % allPortfolioItems.length);
  };

  const latestPosts = site.blog.slice(0, 3);

  // Quick Contact Form Submit (Preserved Unchanged)
  const handleQuickContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setCError('');
    if (cName.trim().length < 2 || cPhone.replace(/\D/g, '').length < 10) {
      setCError(
        lang === 'hi'
          ? 'कृपया मान्य नाम और 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter your name and a valid 10-digit mobile number.'
      );
      return;
    }
    setCSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          name: cName.trim(),
          phone: cPhone.trim(),
          email: '',
          business: '',
          service: 'General Enquiry',
          message: cMessage.trim() || 'Requested a callback from homepage contact form.',
          sourcePage: '/',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCError(data.error || 'Could not send message. Please try again.');
      } else {
        setCEnquiryCode(data.enquiryCode || 'HK-ENQ');
        pushToast(
          lang === 'hi'
            ? `संदेश प्राप्त हुआ (${data.enquiryCode || 'HK-ENQ'})`
            : `Message received (${data.enquiryCode || 'HK-ENQ'})`,
          'success'
        );
        setCName('');
        setCPhone('');
        setCMessage('');
      }
    } catch {
      setCError(
        lang === 'hi'
          ? 'कनेक्शन त्रुटि। कृपया पुनः प्रयास करें या सीधे कॉल करें।'
          : 'Connection error. Please retry or call us directly.'
      );
    } finally {
      setCSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title={t(
          homePage?.seoTitle || {
            en: 'HK COMPUTERS — Technology That Moves Your Business Forward',
            hi: 'HK COMPUTERS — आपके व्यवसाय को डिजिटल भविष्य की ओर ले जाने वाली तकनीक',
          },
          lang
        )}
        description={t(
          homePage?.seoDesc || {
            en: 'Professional IT & Digital Solutions by HK COMPUTERS — Website Design, E-Commerce, Android Apps, Digital Marketing, SEO, Computer Repair & Business Automation.',
            hi: 'HK COMPUTERS — वेबसाइट डिज़ाइन, ई-कॉमर्स, एंड्रॉइड ऐप, डिजिटल मार्केटिंग, SEO, कंप्यूटर रिपेयर और बिज़नेस ऑटोमेशन सेवाएं।',
          },
          lang
        )}
        canonicalPath="/"
      />

      {/* =====================================================================
          1. DARK HERO SECTION (Image 1 Exact Match + Curved Orange-White Wave)
         ===================================================================== */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background:
            'radial-gradient(circle at 64% 38%, rgba(255,138,0,0.22) 0%, rgba(18,45,110,0.6) 36%, #0B1F4B 68%, #061335 100%)',
        }}
      >
        {/* Subtle Ambient Light Bokeh & Warm Office Glow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-24 left-[8%] w-[420px] h-[420px] rounded-full opacity-20 blur-3xl"
            style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-8 right-[16%] w-[460px] h-[340px] rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(circle, #FF7A13 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-10 lg:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-5 items-center">
            {/* LEFT 5 COLS: Pill, Headline, Hindi Line, 4 Orange Checks, 3 Buttons */}
            <div className="lg:col-span-5 space-y-4">
              {/* Top Orange-Bordered Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#07163B]/75 border border-[#FF6A13]/85 text-[12px] sm:text-[13px] font-semibold text-white shadow-sm">
                <Rocket className="w-3.5 h-3.5 text-[#FF8A00] shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'प्रोफेशनल IT एवं डिजिटल सॉल्यूशंस'
                    : 'Professional IT & Digital Solutions'}
                </span>
              </div>

              {/* Exact 2-Line Headline */}
              <h1 className="font-heading text-[2rem] sm:text-[2.55rem] xl:text-[2.9rem] font-extrabold leading-[1.1] tracking-tight">
                {lang === 'hi' ? (
                  <>
                    <span className="text-white block">तकनीक जो आपके</span>
                    <span className="text-white">व्यापार को </span>
                    <span className="bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] bg-clip-text text-transparent">
                      आगे बढ़ाए।
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-white block">Technology That Moves</span>
                    <span className="text-white">Your </span>
                    <span className="bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] bg-clip-text text-transparent">
                      Business Forward.
                    </span>
                  </>
                )}
              </h1>

              {/* Exact Hindi Line */}
              <p className="font-hindi text-[16px] sm:text-[18px] text-white/95 font-medium leading-snug max-w-md">
                आपके व्यवसाय को डिजिटल भविष्य की ओर ले जाने वाली तकनीक।
              </p>

              {/* 4 Orange-Check Items (2x2 Grid) */}
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
                {heroChecks.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-[13px] sm:text-[13.5px] font-medium text-white/95">
                    <span className="w-[18px] h-[18px] rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span className="leading-snug">{item}</span>
                  </li>
                ))}
              </ul>

              {/* 3 Action Buttons: Explore Our Services / Get a Quote / WhatsApp Us */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-[13px] font-bold shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{lang === 'hi' ? 'हमारी सेवाएं देखें' : 'Explore Our Services'}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#091A42]/80 hover:bg-white/15 border border-white/55 text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CalendarCheck className="w-3.5 h-3.5 text-white/90 shrink-0" />
                  <span>{lang === 'hi' ? 'कोटेशन लें' : 'Get a Quote'}</span>
                </button>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#091A42]/80 hover:bg-[#25D366]/20 border border-white/55 text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
                >
                  <WhatsAppCircleIcon className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'WhatsApp करें' : 'WhatsApp Us'}</span>
                </a>
              </div>
            </div>

            {/* CENTER 5 COLS: Laptop + Smartphone + HK Mug + Plant Showcase */}
            <div className="lg:col-span-5">
              <HeroDeviceShowcase />
            </div>

            {/* RIGHT 2 COLS: 4 Stacked Dark Glass Stat Cards */}
            <div className="lg:col-span-2 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              {heroStats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#0B1F4B]/65 backdrop-blur-md border border-white/35 px-3.5 py-2.5 flex items-center gap-3 shadow-[0_10px_24px_-8px_rgba(2,6,23,0.6)] hover:border-[#FF8A00]/80 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0">
                      <Icon className="w-6 h-6 stroke-[1.7]" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-lg xl:text-[21px] font-extrabold text-white leading-tight tabular-nums">
                        {stat.value}
                      </p>
                      <p className="text-[11px] font-medium text-white/85 leading-tight truncate">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Curved Wave with Swooping Orange Ribbon Accent (Exact Image 1 Bottom Edge) */}
        <div aria-hidden="true" className="relative z-10 w-full leading-none -mt-8 sm:-mt-10 pointer-events-none">
          <svg
            viewBox="0 0 1440 96"
            fill="none"
            preserveAspectRatio="none"
            className="w-full h-12 sm:h-16 lg:h-[76px] block"
          >
            <defs>
              <linearGradient id="hkWaveOrange" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FF6A13" />
                <stop offset="0.3" stopColor="#FF8A00" />
                <stop offset="0.7" stopColor="#FF8A00" />
                <stop offset="1" stopColor="#FF6A13" />
              </linearGradient>
            </defs>
            {/* Glowing orange ribbon peeks on left & right curves */}
            <path
              d="M0 14C190 92 430 4 720 12C1010 20 1250 92 1440 14V96H0V14Z"
              fill="url(#hkWaveOrange)"
            />
            {/* Smooth bright wave transitioning into light section */}
            <path
              d="M0 36C210 100 450 10 720 12C990 14 1230 100 1440 36V96H0V36Z"
              className="fill-[#F4F7FC] dark:fill-[#071124]"
            />
          </svg>
        </div>
      </section>

      {/* =====================================================================
          2. OUR SERVICES — 11 SERVICE TILES IN ONE ROW (Exact Image 1)
         ===================================================================== */}
      <section className="pt-2 pb-10 sm:pb-12 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Eyebrow with Orange Flanking Lines + Title + Hindi Subtitle */}
          <div className="text-center max-w-3xl mx-auto mb-7">
            <div className="inline-flex items-center gap-3 text-[#FF6A13] font-heading font-bold text-sm sm:text-[15px]">
              <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-r from-transparent to-[#FF6A13]" />
              <span>{lang === 'hi' ? 'हमारी सेवाएं' : 'Our Services'}</span>
              <span className="w-8 sm:w-10 h-[2px] rounded-full bg-gradient-to-l from-transparent to-[#FF6A13]" />
            </div>

            <h2 className="mt-1 font-heading text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? (
                <>
                  संपूर्ण IT एवं डिजिटल <span className="text-[#FF6A13]">समाधान</span>
                </>
              ) : (
                <>
                  Complete IT &amp; Digital <span className="text-[#FF6A13]">Solutions</span>
                </>
              )}
            </h2>

            <p className="mt-1.5 font-hindi text-xs sm:text-[14.5px] font-medium text-[#334155] dark:text-[#CBD5E1]">
              वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग और तकनीकी सेवाओं का एकीकृत समाधान
            </p>
          </div>

          {/* 11 Service Tiles in ONE Single Row on Desktop (xl:grid-cols-11) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-11 gap-2.5 items-stretch">
            {SERVICE_TILES.map((srv) => (
              <button
                key={srv.slug}
                type="button"
                onClick={() => navigate(`/services/${srv.slug}`)}
                className={`group h-full min-h-[112px] xl:min-h-[118px] rounded-[16px] px-2 py-3.5 flex flex-col items-center justify-center text-center gap-2 transition-all duration-200 cursor-pointer ${
                  srv.active
                    ? 'bg-gradient-to-b from-[#0E265E] via-[#0B1F4B] to-[#071538] text-white border-2 border-[#FF8A00] shadow-[0_12px_26px_-8px_rgba(255,106,19,0.45)] hover:-translate-y-1'
                    : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4B] dark:text-white border border-[#E6ECF5] dark:border-white/12 shadow-[0_6px_18px_-6px_rgba(11,31,75,0.12)] hover:border-[#FF6A13] hover:-translate-y-1 hover:shadow-[0_12px_24px_-8px_rgba(11,31,75,0.22)]'
                }`}
              >
                <span className="transition-transform duration-200 group-hover:scale-110">
                  <ServiceTileIcon iconType={srv.iconType} />
                </span>
                <span className="font-heading text-[11px] xl:text-[11.5px] font-bold leading-[1.25]">
                  {t(srv.title, lang)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. ROW OF 3 CARDS: MEET OUR FOUNDER | WHY CHOOSE HK | BILLING SYSTEM
         ===================================================================== */}
      <section className="pb-8 sm:pb-10 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* CARD 1 (Left, 4 cols): Meet Our Founder — Hariom Kushwah */}
            <div className="lg:col-span-4 bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] overflow-hidden flex flex-col sm:flex-row">
              {/* Left Founder Portrait on Tilted Orange Shape */}
              <div className="relative sm:w-[42%] min-h-[210px] sm:min-h-full bg-gradient-to-b from-[#F8FAFD] to-[#EEF3FA] dark:from-[#0A1730] dark:to-[#0E1E3C] flex items-end justify-center overflow-hidden pt-4 px-2">
                {/* Vibrant Tilted Orange Rounded Shape Behind Portrait */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-2 left-2 right-3 h-[76%] rounded-[22px] bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] -skew-x-6 shadow-md"
                />
                <div className="relative z-10 w-[88%] max-w-[165px] aspect-[4/5] rounded-t-2xl overflow-hidden">
                  <SafeImage
                    src={site.founder.photo}
                    alt={t(site.founder.name, lang) || 'Hariom Kushwah'}
                    fallbackTitle={t(site.founder.name, lang) || 'Hariom Kushwah'}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Right Bio & 2 Pill Buttons */}
              <div className="sm:w-[58%] p-4 sm:p-5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <span className="inline-block px-3 py-0.5 rounded-full border border-[#FF6A13]/65 bg-[#FFF7F0] dark:bg-[#FF6A13]/15 text-[#FF6A13] text-[11px] font-bold">
                    {lang === 'hi' ? 'हमारे संस्थापक से मिलें' : 'Meet Our Founder'}
                  </span>

                  <h3 className="font-heading text-lg xl:text-[21px] font-extrabold text-[#0B1F4B] dark:text-white leading-tight">
                    {t(site.founder.name, lang) || 'Hariom Kushwah'}
                  </h3>

                  <p className="text-[11.5px] font-bold text-[#0B1F4B] dark:text-[#E2E8F0]">
                    {lang === 'hi' ? 'संस्थापक एवं CEO — ' : 'Founder & CEO — '}
                    <span className="text-[#FF6A13]">HK COMPUTERS</span>
                  </p>

                  <p className="font-hindi text-[12px] xl:text-[12.5px] text-[#334155] dark:text-[#CBD5E1] leading-[1.55] pt-0.5">
                    <span className="text-[#FF6A13] font-serif text-lg leading-none mr-1 align-top">“</span>
                    हमारा उद्देश्य आधुनिक तकनीक के माध्यम से स्थानीय व्यवसायों, संस्थानों और उद्यमियों को डिजिटल रूप से सक्षम बनाना है।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('/founder')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-[11px] font-bold shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>{lang === 'hi' ? 'मेरे बारे में जानें' : 'Know More About Me'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white dark:bg-[#0A1730] border border-[#CBD5E1] dark:border-white/20 hover:border-[#25D366] text-[#0B1F4B] dark:text-white text-[11px] font-bold transition-colors whitespace-nowrap"
                  >
                    <WhatsAppCircleIcon className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'WhatsApp पर जुड़ें' : 'Connect on WhatsApp'}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* CARD 2 (Center, 3 cols): Why Choose HK COMPUTERS? */}
            <div className="lg:col-span-3 bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-5 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-lg bg-[#FFF2E6] dark:bg-[#FF6A13]/20 text-[#FF6A13] flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </span>
                <h3 className="font-heading text-[16px] xl:text-[17px] font-extrabold text-[#0B1F4B] dark:text-white leading-tight">
                  {lang === 'hi' ? (
                    <>
                      <span className="text-[#FF6A13]">HK</span> COMPUTERS क्यों चुनें?
                    </>
                  ) : (
                    <>
                      Why Choose <span className="text-[#FF6A13]">HK</span> COMPUTERS?
                    </>
                  )}
                </h3>
              </div>

              <ul className="divide-y divide-[#EBF0F7] dark:divide-white/10">
                {whyChoosePoints.map((point, idx) => (
                  <li key={idx} className="flex items-center gap-2.5 py-2.5 first:pt-1 last:pb-1">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span className="text-[13px] font-bold text-[#0B1F4B] dark:text-[#F1F5F9] leading-snug">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CARD 3 (Right, 5 cols): Dark "Advanced Billing & Business Management System" */}
            <div className="lg:col-span-5 rounded-[20px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] text-white border border-[#1E3A8A]/60 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.42)] p-5 sm:p-6 relative overflow-hidden flex items-center">
              {/* Warm Orange Corner Accent Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-10 w-56 h-56 rounded-full opacity-35 blur-3xl"
                style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
              />

              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center w-full">
                <div className="sm:col-span-7 space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-[11px] font-semibold text-white">
                    <Home className="w-3 h-3 text-[#FF8A00]" />
                    <span>{lang === 'hi' ? 'बिज़नेस ऑटोमेशन' : 'Business Automation'}</span>
                  </span>

                  <h3 className="font-heading text-lg xl:text-[21px] font-extrabold leading-[1.18]">
                    <span className="text-white block">Advanced Billing &amp;</span>
                    <span className="bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] bg-clip-text text-transparent block">
                      Business Management System
                    </span>
                  </h3>

                  <p className="font-hindi text-[12px] sm:text-[12.5px] text-white/85 leading-relaxed">
                    बिलिंग, इन्वेंटरी, कस्टमर CRM और व्यवसाय प्रबंधन का संपूर्ण डिजिटल समाधान।
                  </p>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('/services/business-automation')}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-xs sm:text-[13px] font-bold shadow-[0_8px_18px_-4px_rgba(255,106,19,0.65)] transition-all cursor-pointer font-hindi"
                    >
                      <span>Live Demo देखें</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <BillingLaptopVisual />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. OUR PORTFOLIO CAROUSEL (Left) BESIDE OUR WORKING PROCESS 01–05 (Right)
         ===================================================================== */}
      <section className="pb-12 sm:pb-14 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* LEFT CARD (7 cols): Our Portfolio Carousel */}
            <div className="lg:col-span-7 bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-5 flex flex-col justify-between">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-3">
                  <span className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-r from-transparent to-[#FF6A13]" />
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi' ? 'हमारा पोर्टफोलियो' : 'Our Portfolio'}
                  </h2>
                  <span className="w-10 sm:w-14 h-[1.5px] bg-gradient-to-l from-transparent to-[#FF6A13]" />
                </div>
                <p className="mt-1 font-hindi text-xs sm:text-[13px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                  हमारे द्वारा विकसित कुछ प्रमुख डिजिटल प्रोजेक्ट्स
                </p>
              </div>

              {/* Carousel Row with Left & Right Arrow Buttons */}
              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevPortfolio}
                  aria-label="Previous portfolio project"
                  className="w-7 h-7 rounded-full bg-white dark:bg-[#0A1730] border border-[#DCE4F0] dark:border-white/20 text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] flex items-center justify-center shadow-sm shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {visiblePortfolio.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => navigate(`/portfolio/${item.slug}`)}
                      className="group rounded-xl bg-white dark:bg-[#0A1730] border border-[#E6ECF5] dark:border-white/12 overflow-hidden shadow-[0_4px_14px_-6px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[16/11] bg-[#0B1F4B] overflow-hidden">
                        <SafeImage
                          src={item.image}
                          alt={t(item.title, lang)}
                          fallbackTitle={t(item.title, lang)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          lazyObserve
                        />
                      </div>
                      <div className="px-2.5 py-2.5 flex-1">
                        <h3 className="font-heading text-[12.5px] font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors leading-tight truncate">
                          {t(item.title, lang)}
                        </h3>
                        <p className="mt-0.5 text-[10.5px] font-medium text-[#475569] dark:text-[#94A3B8] leading-snug truncate">
                          {t(item.subtitle, lang)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleNextPortfolio}
                  aria-label="Next portfolio project"
                  className="w-7 h-7 rounded-full bg-white dark:bg-[#0A1730] border border-[#DCE4F0] dark:border-white/20 text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] flex items-center justify-center shadow-sm shrink-0 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* RIGHT CARD (5 cols): Our Working Process 01 to 05 */}
            <div className="lg:col-span-5 bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-5 flex flex-col justify-between">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-3">
                  <span className="w-8 sm:w-12 h-[1.5px] bg-gradient-to-r from-transparent to-[#FF6A13]" />
                  <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi' ? 'हमारी कार्य प्रक्रिया' : 'Our Working Process'}
                  </h2>
                  <span className="w-8 sm:w-12 h-[1.5px] bg-gradient-to-l from-transparent to-[#FF6A13]" />
                </div>
                <p className="mt-1 font-hindi text-xs sm:text-[13px] font-medium text-[#475569] dark:text-[#CBD5E1]">
                  एक व्यवस्थित प्रक्रिया के साथ, आपकी आवश्यकता से लेकर लाइव डिलीवरी तक।
                </p>
              </div>

              {/* 5 Horizontal Step Pods Connected by Orange Arrows */}
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:flex lg:items-center lg:justify-between gap-2 lg:gap-1">
                {workingProcessSteps.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <React.Fragment key={step.num}>
                      <div className="flex-1 rounded-2xl bg-gradient-to-b from-white to-[#F6F9FD] dark:from-[#0A1730] dark:to-[#0E1E3C] border border-[#EBF0F7] dark:border-white/10 shadow-[0_6px_16px_-6px_rgba(11,31,75,0.1)] px-2 py-3 flex flex-col items-center text-center hover:border-[#FF6A13]/50 transition-colors">
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(255,106,19,0.55)] mb-2">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-heading text-[12px] font-extrabold text-[#0B1F4B] dark:text-[#FF8A00] leading-none tabular-nums">
                          {step.num}
                        </span>
                        <h3 className="mt-0.5 font-heading text-[11.5px] font-extrabold text-[#0B1F4B] dark:text-white leading-tight">
                          {step.title}
                        </h3>
                        <p className="mt-0.5 font-hindi text-[10px] font-medium text-[#475569] dark:text-[#CBD5E1] leading-tight">
                          {step.hindi}
                        </p>
                      </div>
                      {idx < workingProcessSteps.length - 1 && (
                        <ArrowRight
                          aria-hidden="true"
                          className="hidden lg:block w-3.5 h-3.5 text-[#FF6A13] shrink-0"
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. EXISTING BLOG & CONTACT US BANDS (UNCHANGED)
         ===================================================================== */}
      <section className="py-14 sm:py-16 lg:py-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Blog Band */}
          <div className="hk-v3-navy-section rounded-[24px] p-6 sm:p-8 lg:p-10 text-white shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF6A13]">
                  {lang === 'hi' ? 'ब्लॉग' : 'Blog'}
                </p>
                <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-white">
                  {lang === 'hi' ? 'नवीनतम लेख एवं अपडेट्स' : 'Latest Articles & Updates'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/blog')}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6A13] hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>{lang === 'hi' ? 'सभी लेख पढ़ें' : 'Read All Articles'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {latestPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => navigate(`/blog/${post.slug}`)}
                  className="group bg-white dark:bg-[#0E1E3C] rounded-2xl overflow-hidden shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#071538] overflow-hidden">
                    <SafeImage
                      src={post.featuredImage}
                      alt={post.title.hi || post.title.en}
                      fallbackTitle={post.title.hi || post.title.en}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      lazyObserve
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <h3 className="font-hindi text-sm sm:text-base font-extrabold text-[#0B1F4D] dark:text-white group-hover:text-[#FF6A13] transition-colors leading-snug line-clamp-2">
                      {post.title.hi || t(post.title, lang)}
                    </h3>
                    <p className="mt-3 text-xs font-semibold text-[#5B6B82] dark:text-[#94A3B8]">
                      {formatDate(post.publishedAt, lang)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Contact Us Band */}
          <div className="hk-v3-navy-section rounded-[24px] p-6 sm:p-8 lg:p-10 text-white shadow-xl">
            <div className="mb-7">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
              </h2>
              <p className="mt-1.5 font-hindi text-sm sm:text-base text-[#CBD5E1]">
                हमसे संपर्क करें और अपने प्रोजेक्ट के बारे में बात करें।
              </p>
            </div>

            <div className="bg-white dark:bg-[#0E1E3C] rounded-2xl p-6 sm:p-8 text-[#0F172A] dark:text-white shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Phone, Email, Address with Solid Orange Circular Icons */}
                <div className="lg:col-span-5 space-y-5">
                  <a href={telHref} className="flex items-center gap-4 group">
                    <span className="w-11 h-11 rounded-full bg-[#FF6A13] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Phone className="w-5 h-5" />
                    </span>
                    <span className="font-heading text-base font-bold text-[#0B1F4D] dark:text-white group-hover:text-[#FF6A13] transition-colors tabular-nums">
                      {site.settings.phone || '+91 7400740765'}
                    </span>
                  </a>

                  <a
                    href={`mailto:${site.settings.email || 'info@hkcomputers.in'}`}
                    className="flex items-center gap-4 group"
                  >
                    <span className="w-11 h-11 rounded-full bg-[#FF6A13] text-white flex items-center justify-center shrink-0 shadow-md">
                      <Mail className="w-5 h-5" />
                    </span>
                    <span className="font-heading text-base font-bold text-[#0B1F4D] dark:text-white group-hover:text-[#FF6A13] transition-colors break-all">
                      {site.settings.email || 'info@hkcomputers.in'}
                    </span>
                  </a>

                  <div className="flex items-start gap-4">
                    <span className="w-11 h-11 rounded-full bg-[#FF6A13] text-white flex items-center justify-center shrink-0 shadow-md">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <span className="font-heading text-sm sm:text-base font-bold text-[#0B1F4D] dark:text-white leading-snug pt-1">
                      {lang === 'hi'
                        ? 'रूणिजा, बड़नगर, उज्जैन (म.प्र.)'
                        : 'Runija, Badnagar, Ujjain (M.P.)'}
                    </span>
                  </div>
                </div>

                {/* Right: Clean 3-Field Form */}
                <div className="lg:col-span-7">
                  {cEnquiryCode ? (
                    <div className="p-5 rounded-xl bg-[#F0FDF4] dark:bg-[#13264A] border border-[#BBF7D0] dark:border-white/15 space-y-2.5">
                      <div className="flex items-center gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>
                          {lang === 'hi'
                            ? 'आपका संदेश सफलतापूर्वक प्राप्त हो गया है!'
                            : 'Thank you! Your message has been received.'}
                        </span>
                      </div>
                      <p className="text-sm text-[#0B1F4D] dark:text-[#CBD5E1]">
                        {lang === 'hi' ? 'रेफरेंस आईडी:' : 'Reference ID:'}{' '}
                        <strong className="font-mono text-[#FF6A13]">{cEnquiryCode}</strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => setCEnquiryCode('')}
                        className="text-xs font-bold text-[#0B1F4D] dark:text-white underline cursor-pointer"
                      >
                        {lang === 'hi' ? 'नया संदेश भेजें' : 'Send another message'}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleQuickContact} className="space-y-3.5">
                      <input
                        type="text"
                        required
                        value={cName}
                        onChange={(e) => setCName(e.target.value)}
                        placeholder={lang === 'hi' ? 'आपका नाम' : 'Your Name'}
                        className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] dark:border-white/18 bg-[#F8FAFC] dark:bg-[#0A1730] text-sm text-[#0B1F4D] dark:text-white placeholder:text-[#64748B] focus:border-[#FF6A13] focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        value={cPhone}
                        onChange={(e) => setCPhone(e.target.value)}
                        placeholder={lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'}
                        className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] dark:border-white/18 bg-[#F8FAFC] dark:bg-[#0A1730] text-sm text-[#0B1F4D] dark:text-white placeholder:text-[#64748B] focus:border-[#FF6A13] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        required
                        value={cMessage}
                        onChange={(e) => setCMessage(e.target.value)}
                        placeholder={lang === 'hi' ? 'आपका संदेश' : 'Your Message'}
                        className="w-full px-4 py-3 rounded-xl border border-[#CBD5E1] dark:border-white/18 bg-[#F8FAFC] dark:bg-[#0A1730] text-sm text-[#0B1F4D] dark:text-white placeholder:text-[#64748B] focus:border-[#FF6A13] focus:outline-none resize-none"
                      />
                      {cError && (
                        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                          {cError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={cSubmitting}
                        className="w-full hk-btn-primary py-3.5 px-6 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        <span>
                          {cSubmitting
                            ? lang === 'hi'
                              ? 'भेजा जा रहा है...'
                              : 'Sending...'
                            : lang === 'hi'
                            ? 'संदेश भेजें'
                            : 'Send Message'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
