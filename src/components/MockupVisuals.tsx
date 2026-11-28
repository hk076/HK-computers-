import React from 'react';
import { Globe, Smartphone, ShieldCheck, ArrowRight, CheckCircle2, TrendingUp } from 'lucide-react';
import type { Lang } from '../types/cms.ts';

import hotelImg from '../assets/images/srv_hotel_resort_1795371764997.jpg';
import ecomImg from '../assets/images/srv_ecommerce_store_1795371765945.jpg';
import schoolImg from '../assets/images/srv_school_software_1795371765446.jpg';
import agriImg from '../assets/images/srv_agriculture_web_1795371764949.jpg';

/**
 * Subtle Circuit & Tech-Line Hero Backdrop matching the V3 Mockup
 */
export function HeroCircuitBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Ambient radial light blooms (subtle blue top-left, warm orange behind laptop right) */}
      <div
        className="absolute -top-24 left-[12%] w-[480px] h-[480px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-[18%] right-[8%] w-[520px] h-[420px] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FF6A13 0%, transparent 68%)' }}
      />

      {/* Precision SVG Circuit Traces & Nodes */}
      <svg
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-35"
      >
        <defs>
          <linearGradient id="hk-circuit-blue" x1="0" y1="0" x2="1440" y2="720" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" stopOpacity="0.65" />
            <stop offset="0.5" stopColor="#60A5FA" stopOpacity="0.22" />
            <stop offset="1" stopColor="#FF6A13" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {/* Left-side PCB circuit traces */}
        <path
          d="M0 110H120L165 155H290M0 185H75L110 220H210L245 185H340M0 490H145L190 445H310M60 720V590L115 535H245"
          stroke="url(#hk-circuit-blue)"
          strokeWidth="1.4"
        />
        <circle cx="290" cy="155" r="3.5" fill="#38BDF8" />
        <circle cx="340" cy="185" r="3" fill="#60A5FA" />
        <circle cx="310" cy="445" r="3.5" fill="#FF6A13" />
        <circle cx="245" cy="535" r="3" fill="#38BDF8" />

        {/* Right-side PCB circuit traces */}
        <path
          d="M1440 130H1270L1215 185H1090M1440 240H1340L1295 285H1180M1440 520H1260L1200 460H1075M1310 720V605L1255 550H1135"
          stroke="url(#hk-circuit-blue)"
          strokeWidth="1.4"
        />
        <circle cx="1090" cy="185" r="3.5" fill="#FF6A13" />
        <circle cx="1180" cy="285" r="3" fill="#38BDF8" />
        <circle cx="1075" cy="460" r="3.5" fill="#FF6A13" />
        <circle cx="1135" cy="550" r="3" fill="#60A5FA" />

        {/* Subtle geometric constellation dots */}
        <circle cx="510" cy="92" r="2.2" fill="#93C5FD" fillOpacity="0.6" />
        <circle cx="640" cy="148" r="1.8" fill="#FFFFFF" fillOpacity="0.45" />
        <circle cx="820" cy="78" r="2.5" fill="#38BDF8" fillOpacity="0.65" />
        <circle cx="585" cy="590" r="2.2" fill="#FF9E44" fillOpacity="0.6" />
      </svg>
    </div>
  );
}

/**
 * Large 3D-Perspective Laptop + Smartphone + Potted Plant Hero Showcase matching the V3 Mockup
 */
export function HeroMockupStage({ lang }: { lang: Lang }) {
  return (
    <div className="relative w-full max-w-[660px] mx-auto pt-4 pb-6 select-none">
      {/* Radiant Orange-to-Sky 3D Orbital Light Arc Behind Devices */}
      <svg
        viewBox="0 0 640 420"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -inset-y-6 w-[calc(100%+3rem)] h-[calc(100%+3rem)]"
      >
        <defs>
          <linearGradient id="hk-hero-ring-1" x1="110" y1="40" x2="540" y2="340" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6A13" stopOpacity="0.98" />
            <stop offset="0.48" stopColor="#FF9E44" stopOpacity="0.55" />
            <stop offset="0.82" stopColor="#38BDF8" stopOpacity="0.32" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0.06" />
          </linearGradient>
          <radialGradient id="hk-desk-glow" cx="50%" cy="50%" r="50%">
            <stop stopColor="#FF6A13" stopOpacity="0.42" />
            <stop offset="0.6" stopColor="#38BDF8" stopOpacity="0.14" />
            <stop offset="1" stopColor="#071538" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="340" cy="215" rx="228" ry="158" fill="url(#hk-desk-glow)" />
        <ellipse
          cx="340"
          cy="208"
          rx="212"
          ry="148"
          stroke="url(#hk-hero-ring-1)"
          strokeWidth="4.5"
          transform="rotate(-9 340 208)"
        />
        <ellipse
          cx="340"
          cy="208"
          rx="234"
          ry="166"
          stroke="#38BDF8"
          strokeOpacity="0.18"
          strokeWidth="1.4"
          strokeDasharray="6 8"
          transform="rotate(-9 340 208)"
        />
        <circle cx="152" cy="112" r="5" fill="#38BDF8" />
        <circle cx="526" cy="126" r="4.5" fill="#FF6A13" />
        <circle cx="118" cy="278" r="3" fill="#FDBA74" />
      </svg>

      {/* Main 3D Stage: Angled Smartphone (Left Front) + Large 3D Laptop (Center) + Lush Potted Plant (Right) */}
      <div className="relative z-10 flex items-end justify-center">
        {/* Floating 3D Smartphone on Left Front */}
        <div
          className="relative z-30 -mr-9 sm:-mr-12 mb-4 w-[104px] sm:w-[138px] shrink-0"
          style={{
            transform: 'perspective(900px) rotateY(14deg) rotateX(3deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="rounded-[20px] sm:rounded-[24px] bg-gradient-to-b from-[#1E293B] via-[#0B1733] to-[#050C1F] p-[5px] sm:p-1.5 border border-white/35 shadow-[0_26px_44px_-10px_rgba(0,0,0,0.85)]">
            {/* Speaker Notch */}
            <div className="mx-auto mb-1 w-8 h-1 rounded-full bg-white/20" />
            <div className="rounded-[15px] sm:rounded-[18px] overflow-hidden bg-white">
              {/* Phone Top Brand Bar */}
              <div className="bg-white px-2 py-1.5 flex items-center justify-between border-b border-slate-200">
                <span className="text-[7px] sm:text-[8.5px] font-extrabold text-[#0B1F4D] tracking-tight">
                  <span className="text-[#FF6A13]">HK</span> COMPUTERS
                </span>
                <span className="w-2.5 h-2 flex flex-col justify-between">
                  <span className="h-[1.5px] bg-[#0B1F4D] block rounded" />
                  <span className="h-[1.5px] bg-[#0B1F4D] block rounded" />
                  <span className="h-[1.5px] bg-[#0B1F4D] block rounded" />
                </span>
              </div>

              {/* Phone Navy Hero Screen */}
              <div className="bg-gradient-to-br from-[#071538] via-[#0B1F4D] to-[#12307A] p-2 sm:p-2.5 text-white space-y-1.5">
                <span className="inline-block px-1.5 py-0.5 rounded-full bg-[#FF6A13]/25 border border-[#FF6A13]/60 text-[5.5px] sm:text-[6.5px] font-bold text-[#FDBA74]">
                  IT &amp; Digital Solutions
                </span>
                <p className="font-heading text-[8.5px] sm:text-[10.5px] font-extrabold leading-[1.15]">
                  Smart Digital{' '}
                  <span className="text-[#FF6A13] block">Growing Business</span>
                </p>
                <div className="h-4 sm:h-4.5 rounded-md bg-[#FF6A13] flex items-center justify-center text-[6px] sm:text-[7px] font-bold shadow">
                  Explore Services →
                </div>
              </div>

              {/* Phone Service Cards Mini Preview */}
              <div className="p-2 bg-[#F4F7FC] space-y-1.5">
                <div className="grid grid-cols-2 gap-1">
                  <div className="h-8 rounded-lg bg-[#0B1F4D] p-1 flex flex-col justify-center items-center">
                    <Globe className="w-2.5 h-2.5 text-[#FF6A13]" />
                    <span className="text-[5.5px] text-white font-bold mt-0.5">Website</span>
                  </div>
                  <div className="h-8 rounded-lg bg-white border border-slate-200 p-1 flex flex-col justify-center items-center">
                    <Smartphone className="w-2.5 h-2.5 text-[#22C55E]" />
                    <span className="text-[5.5px] text-[#0B1F4D] font-bold mt-0.5">Android</span>
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-slate-200 px-1.5 py-1 flex items-center justify-between">
                  <span className="text-[5.5px] font-extrabold text-[#0B1F4D]">500+ Clients</span>
                  <CheckCircle2 className="w-2.5 h-2.5 text-[#FF6A13]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Large 3D Perspective Laptop (Center Focal Anchor) */}
        <div className="relative z-20 flex-1 max-w-[495px]">
          <div
            style={{
              transform: 'perspective(1150px) rotateY(-8deg) rotateX(2deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Glossy Dark Aluminum Display Lid */}
            <div className="rounded-t-[18px] sm:rounded-t-[22px] bg-gradient-to-b from-[#1E293B] via-[#0B1733] to-[#060E24] p-2 sm:p-3 border border-white/30 shadow-[0_34px_65px_-16px_rgba(0,0,0,0.82)] relative">
              {/* Camera Webcam Dot */}
              <div className="mx-auto mb-1.5 w-1.5 h-1.5 rounded-full bg-slate-500/80" />

              {/* Crisp Glossy Screen Showing Live HK COMPUTERS Website */}
              <div className="relative rounded-lg sm:rounded-xl overflow-hidden bg-white border border-white/15">
                {/* Diagonal Screen Glass Reflection */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.14]"
                />

                {/* Mini Top Navy Bar inside Laptop */}
                <div className="bg-[#0B1F4D] px-3 py-1 flex items-center justify-between text-[6px] text-white/85">
                  <span>Runija, Badnagar, Ujjain (M.P.) · +91 7400740765</span>
                  <span className="hidden sm:inline text-[#FF9E44] font-bold">info@hkcomputers.in</span>
                </div>

                {/* Mini White Navigation Header inside Laptop */}
                <div className="bg-white px-3 py-1.5 flex items-center justify-between border-b border-slate-200">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded bg-[#0B1F4D] text-[7px] font-black text-[#FF6A13] flex items-center justify-center">
                      HK
                    </span>
                    <span className="text-[8px] sm:text-[9.5px] font-extrabold text-[#0B1F4D]">
                      <span className="text-[#FF6A13]">HK</span> COMPUTERS
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-[7px] font-semibold text-slate-600">
                    <span className="text-[#FF6A13] font-bold border-b border-[#FF6A13]">Home</span>
                    <span>About</span>
                    <span>Services</span>
                    <span>Portfolio</span>
                    <span>Contact</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#FF6A13] text-white text-[6.5px] font-bold">
                    Free Consult
                  </span>
                </div>

                {/* Mini Navy Hero Inside Laptop */}
                <div className="bg-gradient-to-br from-[#061335] via-[#0B1F4D] to-[#12307A] p-3.5 sm:p-5 text-white grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-7 space-y-1.5">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/10 border border-[#FF6A13]/60 text-[6.5px] font-bold text-[#FDBA74]">
                      Professional IT &amp; Digital Solutions
                    </span>
                    <p className="font-heading text-[11px] sm:text-[14.5px] font-extrabold leading-[1.15]">
                      Smart Digital Solutions for{' '}
                      <span className="text-[#FF6A13]">Growing Businesses</span>
                    </p>
                    <p className="text-[7px] sm:text-[8px] text-slate-300 leading-snug font-hindi">
                      {lang === 'hi'
                        ? 'वेबसाइट, सॉफ्टवेयर, SEO और डिजिटल समाधान।'
                        : 'Websites, E-Commerce, Android Apps & IT Support.'}
                    </p>
                    <div className="pt-1 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-md bg-[#FF6A13] text-[6.5px] sm:text-[7.5px] font-bold inline-flex items-center gap-0.5 shadow">
                        Explore Services <ArrowRight className="w-2 h-2" />
                      </span>
                      <span className="px-2 py-1 rounded-md border border-white/35 text-[6.5px] sm:text-[7.5px] font-semibold">
                        Consult
                      </span>
                    </div>
                  </div>
                  <div className="col-span-5">
                    <div className="rounded-xl bg-white/10 border border-white/18 p-2.5 space-y-2 backdrop-blur-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[7px] font-bold text-[#FDBA74] inline-flex items-center gap-1">
                          <TrendingUp className="w-2.5 h-2.5 text-[#FF6A13]" />
                          Growth
                        </span>
                        <ShieldCheck className="w-3 h-3 text-[#4ADE80]" />
                      </div>
                      <div className="flex items-end gap-1.5 h-11 pt-1">
                        <span className="flex-1 bg-sky-400/70 rounded-t h-4" />
                        <span className="flex-1 bg-sky-400/85 rounded-t h-6" />
                        <span className="flex-1 bg-[#FF8A3D] rounded-t h-8" />
                        <span className="flex-1 bg-[#FF6A13] rounded-t h-10" />
                      </div>
                      <div className="flex items-center justify-between text-[6px] text-white/80 font-semibold">
                        <span>500+ Clients</span>
                        <span className="text-[#4ADE80]">4.9★</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini Service Cards Strip Inside Laptop */}
                <div className="bg-[#F4F7FC] px-3 py-2.5 grid grid-cols-4 gap-1.5">
                  {['Web Design', 'E-Commerce', 'Android App', 'SEO & Growth'].map((item, idx) => (
                    <div
                      key={item}
                      className={`rounded-lg py-1.5 px-1 text-center text-[6.5px] sm:text-[7px] font-bold shadow-xs ${
                        idx === 0
                          ? 'bg-[#0B1F4D] text-white border border-[#FF6A13]'
                          : 'bg-white text-[#0B1F4D] border border-slate-200'
                      }`}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Chamfered Metallic Laptop Keyboard Deck & Base */}
            <div className="relative mx-auto w-[108%] -ml-[4%] h-4 sm:h-5 rounded-b-2xl bg-gradient-to-b from-slate-100 via-slate-300 to-slate-500 shadow-[0_18px_32px_rgba(0,0,0,0.65)] flex flex-col items-center justify-start border-t border-white/70">
              <div className="w-20 sm:w-24 h-1.5 rounded-b-lg bg-slate-400/90" />
              <div className="w-[92%] h-[2px] mt-1 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            </div>
          </div>
        </div>

        {/* Lush 3D Potted Desk Plant on Right Front */}
        <div className="relative z-30 -ml-6 sm:-ml-8 mb-1 w-20 sm:w-28 shrink-0">
          <svg
            viewBox="0 0 110 132"
            fill="none"
            className="w-full h-auto drop-shadow-[0_16px_24px_rgba(0,0,0,0.55)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hk-pot-grad" x1="28" y1="74" x2="82" y2="124" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFFFFF" />
                <stop offset="0.65" stopColor="#E2E8F0" />
                <stop offset="1" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="hk-leaf-bright" x1="55" y1="12" x2="55" y2="74" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4ADE80" />
                <stop offset="1" stopColor="#15803D" />
              </linearGradient>
            </defs>
            {/* Rich Layered Green Leaves */}
            <path d="M55 74C50 48 28 24 14 30C10 46 28 66 55 74Z" fill="#16A34A" />
            <path d="M55 74C60 44 82 22 96 28C100 44 82 66 55 74Z" fill="#22C55E" />
            <path d="M55 70C46 36 42 12 56 8C70 12 64 38 55 70Z" fill="url(#hk-leaf-bright)" />
            <path d="M55 76C36 60 12 54 8 66C18 76 38 78 55 76Z" fill="#15803D" />
            <path d="M55 76C74 60 96 54 102 65C92 75 72 78 55 76Z" fill="#16A34A" />
            <path d="M55 72C42 46 26 40 22 48C28 58 42 68 55 72Z" fill="#4ADE80" fillOpacity="0.85" />
            <path d="M55 72C68 46 84 40 88 48C82 58 68 68 55 72Z" fill="#86EFAC" fillOpacity="0.7" />
            {/* Soil rim */}
            <ellipse cx="55" cy="74" rx="26" ry="5" fill="#451A03" />
            {/* White Ceramic Pot with 3D Shading */}
            <path d="M27 75H83L75 120C74.2 124.2 70.6 127 66.4 127H43.6C39.4 127 35.8 124.2 35 120L27 75Z" fill="url(#hk-pot-grad)" />
            <rect x="24" y="71" width="62" height="8" rx="4" fill="#F8FAFC" />
            <path d="M64 79H83L75 120C74.2 124.2 70.6 127 66.4 127H58L64 79Z" fill="#64748B" fillOpacity="0.22" />
          </svg>
        </div>
      </div>

      {/* Glossy Dark Desk Surface Reflection Line */}
      <div
        aria-hidden="true"
        className="mx-auto mt-1 w-[88%] h-2.5 rounded-full bg-gradient-to-r from-transparent via-sky-300/35 to-transparent blur-xs"
      />
    </div>
  );
}

/**
 * Service Detail Hero Right Visual — Devices + Stylized City Skyline + Potted Plant (Item 8)
 */
export function ServiceDetailHeroVisual({ title }: { title: string }) {
  return (
    <div className="relative w-full max-w-[460px] mx-auto pt-3 pb-2 select-none">
      {/* Twilight City Skyline Backdrop */}
      <svg
        viewBox="0 0 460 190"
        fill="none"
        aria-hidden="true"
        className="w-full h-auto opacity-85"
      >
        <defs>
          <linearGradient id="sky-glow" x1="230" y1="0" x2="230" y2="190" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF8A3D" stopOpacity="0.28" />
            <stop offset="1" stopColor="#0B1F4D" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="230" cy="115" rx="200" ry="70" fill="url(#sky-glow)" />
        {/* Skyline silhouettes */}
        <path
          d="M12 168V118H36V94H64V168M72 168V84H98V64H116V168M124 168V100H162V168M292 168V76H326V52H348V168M356 168V96H396V78H422V168M428 168V112H450V168"
          fill="#071538"
          fillOpacity="0.72"
        />
        {/* Warm window lights */}
        <rect x="80" y="96" width="5" height="6" fill="#FDBA74" fillOpacity="0.7" />
        <rect x="90" y="96" width="5" height="6" fill="#FDBA74" fillOpacity="0.5" />
        <rect x="304" y="88" width="5" height="6" fill="#FDBA74" fillOpacity="0.75" />
        <rect x="334" y="68" width="5" height="6" fill="#38BDF8" fillOpacity="0.7" />
        <rect x="370" y="108" width="6" height="6" fill="#FDBA74" fillOpacity="0.6" />
        <rect x="404" y="92" width="5" height="6" fill="#FDBA74" fillOpacity="0.65" />
      </svg>

      {/* Foreground Devices Sitting Over Skyline */}
      <div className="relative -mt-32 sm:-mt-36 z-10 flex items-end justify-center">
        {/* Mobile Device */}
        <div className="w-[74px] sm:w-[88px] -mr-5 mb-2 z-20 rounded-2xl bg-[#071538] p-1 border border-white/30 shadow-xl">
          <div className="rounded-xl bg-gradient-to-b from-[#0B1F4D] to-[#12307A] p-2 text-white space-y-1.5">
            <div className="w-6 h-1 bg-white/30 rounded-full mx-auto" />
            <div className="h-9 rounded bg-gradient-to-tr from-[#FF6A13] to-[#FDBA74] opacity-90" />
            <div className="h-2 rounded bg-white/80 w-4/5" />
            <div className="h-2 rounded bg-white/40 w-3/5" />
          </div>
        </div>

        {/* Laptop Device */}
        <div className="w-[260px] sm:w-[310px] z-10">
          <div className="rounded-t-xl bg-[#071538] p-2 border border-white/25 shadow-2xl">
            <div className="rounded-md overflow-hidden bg-gradient-to-br from-[#0B1F4D] via-[#12307A] to-[#1E40AF] p-3.5 text-white">
              <div className="flex items-center justify-between text-[8px] text-white/75 mb-2">
                <span className="font-bold text-white">HK COMPUTERS</span>
                <span className="px-1.5 py-0.5 rounded bg-[#FF6A13] text-white font-bold">Live</span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold leading-snug line-clamp-2">{title}</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                <div className="h-10 rounded bg-white/15 border border-white/15" />
                <div className="h-10 rounded bg-[#FF6A13]/35 border border-[#FF6A13]/50" />
                <div className="h-10 rounded bg-white/15 border border-white/15" />
              </div>
            </div>
          </div>
          <div className="mx-auto w-[106%] -ml-[3%] h-3 rounded-b-lg bg-gradient-to-b from-slate-200 to-slate-400 shadow-lg" />
        </div>

        {/* Small Desk Plant */}
        <div className="w-12 -ml-3 mb-1 z-20 hidden sm:block">
          <svg viewBox="0 0 60 72" fill="none" className="w-full h-auto" aria-hidden="true">
            <path d="M30 40C25 24 14 14 10 18C9 26 18 36 30 40Z" fill="#16A34A" />
            <path d="M30 40C35 22 47 13 51 18C52 27 42 36 30 40Z" fill="#22C55E" />
            <path d="M30 37C27 20 26 8 31 7C36 8 34 21 30 37Z" fill="#4ADE80" />
            <path d="M16 42H44L40 67C39.6 69 38 70 36 70H24C22 70 20.4 69 20 67L16 42Z" fill="#F8FAFC" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Curated Featured Portfolio Showcase matching V3 Mockup Item 9
 */
export interface ShowcasePortfolioCard {
  id: string;
  slug: string;
  filterKey: 'Website' | 'E-Commerce' | 'Software' | 'Education' | 'Hotel & Resort' | 'Agriculture';
  title: { en: string; hi: string };
  subtitle: { en: string; hi: string };
  description: { en: string; hi: string };
  badge: string;
  accentBg: string;
  image: string;
  technologies: string[];
  features: { en: string[]; hi: string[] };
}

export const SHOWCASE_PORTFOLIO_ITEMS: ShowcasePortfolioCard[] = [
  {
    id: 'showcase-prepzora',
    slug: 'prepzora-exam-preparation-platform',
    filterKey: 'Education',
    title: { en: 'PrepZora', hi: 'PrepZora' },
    subtitle: { en: 'Exam Preparation Platform', hi: 'ऑनलाइन परीक्षा तैयारी प्लेटफॉर्म' },
    description: {
      en: 'Interactive test series, timed mock exams, instant score analytics, and student progress dashboard built for competitive exam institutes.',
      hi: 'प्रतियोगी परीक्षा संस्थानों के लिए ऑनलाइन मॉक टेस्ट, रैंक विश्लेषण और छात्र प्रगति डैशबोर्ड।',
    },
    badge: 'PrepZora',
    accentBg: 'from-[#1D4ED8] to-[#0B1F4D]',
    image: schoolImg,
    technologies: ['React', 'TypeScript', 'Node.js', 'Analytics'],
    features: {
      en: [
        'Timed MCQ & full-length mock test engine',
        'Instant scorecard with topic-wise accuracy breakdown',
        'Hindi & English bilingual question support',
        'Admin test builder and student batch management',
      ],
      hi: [
        'टाइमर आधारित MCQ और पूर्ण मॉक टेस्ट प्रणाली',
        'तुरंत स्कोरकार्ड और विषय-वार विश्लेषण',
        'हिंदी और अंग्रेजी दोनों भाषाओं में प्रश्न सेट',
        'एडमिन टेस्ट बिल्डर और बैच प्रबंधन',
      ],
    },
  },
  {
    id: 'showcase-ranveer-palace',
    slug: 'ranveer-palace-hotel-resort-website',
    filterKey: 'Hotel & Resort',
    title: { en: 'Ranveer Palace', hi: 'रणवीर पैलेस' },
    subtitle: { en: 'Hotel & Resort Website', hi: 'होटल एवं रिसॉर्ट वेबसाइट' },
    description: {
      en: 'Elegant hospitality website featuring room showcase, marriage garden gallery, direct WhatsApp booking enquiry, and Google Maps integration.',
      hi: 'होटल व मैरिज गार्डन के लिए रूम गैलरी, बैंक्वेट जानकारी और सीधी WhatsApp बुकिंग वेबसाइट।',
    },
    badge: 'Ranveer Palace',
    accentBg: 'from-[#92400E] to-[#451A03]',
    image: hotelImg,
    technologies: ['Responsive Web', 'SEO', 'WhatsApp Booking', 'Gallery'],
    features: {
      en: [
        'Luxury room & banquet hall photo showcases',
        'Direct room & wedding event booking enquiry form',
        'Google Maps location pin and local hotel SEO',
        'Fast mobile loading for travellers and families',
      ],
      hi: [
        'कमरे और बैंक्वेट हॉल की आकर्षक फोटो गैलरी',
        'सीधा रूम और शादी-इवेंट बुकिंग इंक्वायरी फॉर्म',
        'Google Maps लोकेशन और लोकल होटल SEO',
        'मोबाइल पर तेज़ और सहज अनुभव',
      ],
    },
  },
  {
    id: 'showcase-trishakti',
    slug: 'trishakti-green-naturals-ecommerce',
    filterKey: 'E-Commerce',
    title: { en: 'Trishakti Green Naturals', hi: 'त्रिशक्ति ग्रीन नेचुरल्स' },
    subtitle: { en: 'E-Commerce', hi: 'ई-कॉमर्स ऑनलाइन स्टोर' },
    description: {
      en: 'Clean herbal and natural products online storefront with categorized catalog, cart, UPI/COD checkout flow, and order management.',
      hi: 'हर्बल और प्राकृतिक उत्पादों के लिए कैटलॉग, कार्ट, UPI/COD चेकआउट और ऑर्डर ट्रैकिंग स्टोर।',
    },
    badge: 'Trishakti Green',
    accentBg: 'from-[#15803D] to-[#14532D]',
    image: ecomImg,
    technologies: ['E-Commerce', 'Catalog', 'UPI / COD', 'Mobile First'],
    features: {
      en: [
        'Category browsing for herbal, wellness, and organic goods',
        'Mobile-optimized product detail pages and quick cart',
        'WhatsApp order confirmation and shipment updates',
        'Easy admin inventory and product management',
      ],
      hi: [
        'हर्बल और ऑर्गेनिक उत्पादों की व्यवस्थित श्रेणियां',
        'मोबाइल के अनुकूल प्रोडक्ट पेज और त्वरित कार्ट',
        'WhatsApp ऑर्डर पुष्टि और डिलीवरी अपडेट',
        'आसान एडमिन स्टॉक व उत्पाद प्रबंधन',
      ],
    },
  },
  {
    id: 'showcase-krishiledger',
    slug: 'krishiledger-agro-ledger-app',
    filterKey: 'Agriculture',
    title: { en: 'KrishiLedger', hi: 'कृषिलेजर (KrishiLedger)' },
    subtitle: { en: 'Agro Ledger App', hi: 'एग्रो लेजर एवं मंडी ऐप' },
    description: {
      en: 'Bilingual farmer and mandi trader ledger application to track crop lots, input bills, farmer khata balances, and seasonal statements.',
      hi: 'किसानों व कृषि व्यापारियों के लिए फसल हिसाब, खाद-बीज बिल और पार्टी खाता प्रबंधन ऐप।',
    },
    badge: 'KrishiLedger',
    accentBg: 'from-[#166534] to-[#0B1F4D]',
    image: agriImg,
    technologies: ['Android App', 'Hindi UI', 'Ledger', 'Cloud Sync'],
    features: {
      en: [
        'Simple Hindi & English farmer account ledger',
        'Crop purchase, seed & fertilizer billing records',
        'One-tap WhatsApp balance statement sharing',
        'Offline-friendly mobile interface for rural connectivity',
      ],
      hi: [
        'सरल हिंदी व अंग्रेजी में किसान और व्यापारी खाता',
        'फसल खरीद, खाद-बीज बिल और भुगतान रिकॉर्ड',
        'एक क्लिक में WhatsApp पर खाता विवरण साझा करें',
        'ग्रामीण नेटवर्क में भी तेज़ चलने वाला मोबाइल इंटरफ़ेस',
      ],
    },
  },
];
