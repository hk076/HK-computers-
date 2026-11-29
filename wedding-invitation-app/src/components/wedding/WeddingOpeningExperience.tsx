import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { PublicPersonalizedGuest, WeddingOpeningStyle } from '../../types/wedding.ts';
import { WEDDING_OPENING_EXPERIENCES } from '../../data/weddingSeed.ts';
import { formatPersonalizedGreeting, getInvitationStrings } from '../../data/weddingI18n.ts';

interface WeddingOpeningExperienceProps {
  style: WeddingOpeningStyle;
  groomName: string;
  brideName: string;
  blessingText?: string;
  weddingDate?: string;
  primaryColor?: string;
  accentColor?: string;
  embedded?: boolean;
  locale?: 'en' | 'hi' | 'bilingual';
  personalizedGuest?: PublicPersonalizedGuest | null;
  onOpened: () => void;
}

export function WeddingOpeningExperience({
  style,
  groomName,
  brideName,
  blessingText,
  weddingDate,
  primaryColor = '#4A1726',
  accentColor = '#C6A15B',
  embedded = false,
  locale = 'en',
  personalizedGuest = null,
  onOpened,
}: WeddingOpeningExperienceProps) {
  const [opening, setOpening] = useState(false);
  const invStrings = getInvitationStrings(locale);
  const guestGreeting = personalizedGuest
    ? formatPersonalizedGreeting({
        guestName: personalizedGuest.displayName,
        familyName: personalizedGuest.familyName,
        style: personalizedGuest.greetingStyle,
        locale,
      })
    : null;

  const initials = `${(groomName || 'A').trim().charAt(0).toUpperCase()} & ${(brideName || 'A')
    .trim()
    .charAt(0)
    .toUpperCase()}`;

  const meta =
    WEDDING_OPENING_EXPERIENCES.find((o) => o.id === style) || WEDDING_OPENING_EXPERIENCES[0];

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      onOpened();
    }, reduced ? 60 : 720);
  };

  const formattedDate = (() => {
    if (!weddingDate) return '';
    const d = new Date(weddingDate);
    if (Number.isNaN(d.getTime())) return weddingDate;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  })();

  const wrapperCls = embedded
    ? 'relative w-full min-h-[420px] rounded-[24px] overflow-hidden flex items-center justify-center p-6 select-none'
    : 'fixed inset-0 z-50 flex items-center justify-center p-5 select-none overflow-hidden';

  return (
    <div
      className={`${wrapperCls} ${opening ? 'ws-opening-active' : ''}`}
      style={{
        backgroundColor: '#21131B',
        backgroundImage: `radial-gradient(circle at 50% 35%, ${primaryColor}CC 0%, #21131B 75%)`,
      }}
    >
      {/* Ambient floating golden dust */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[
          { left: '14%', top: '20%', delay: '0s' },
          { left: '84%', top: '24%', delay: '1.2s' },
          { left: '22%', top: '76%', delay: '2.1s' },
          { left: '78%', top: '72%', delay: '0.7s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="ws-gold-dust absolute w-2 h-2 rounded-full"
            style={{
              left: dot.left,
              top: dot.top,
              backgroundColor: accentColor,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>

      {/* Personalized Recipient Plaque (shown when opened via a guest's personal link) */}
      {guestGreeting ? (
        <div className="absolute top-4 sm:top-6 inset-x-4 z-20 flex justify-center pointer-events-none">
          <div className="max-w-md w-full rounded-2xl px-5 py-3 text-center bg-[#21131B]/92 border border-[#C6A15B]/70 shadow-[0_16px_44px_rgba(0,0,0,0.45)] backdrop-blur-md">
            <p className="text-[10px] tracking-[0.22em] uppercase text-[#C6A15B] ws-font-hi">
              {guestGreeting.eyebrow}
            </p>
            <p className="ws-font-hi-display text-lg sm:text-xl font-semibold text-[#FAF7F2] mt-0.5 leading-snug">
              {guestGreeting.headline}
            </p>
            <p className="text-[11px] text-[#E9D9B8]/85 mt-0.5 ws-font-hi">
              {guestGreeting.subline}
            </p>
          </div>
        </div>
      ) : null}

      {/* 1. ROYAL DOOR REVEAL */}
      {style === 'royal_door' ? (
        <div className="relative w-full max-w-md aspect-[4/5] max-h-[520px] ws-perspective flex items-center justify-center">
          <div className="absolute inset-0 grid grid-cols-2 rounded-[26px] overflow-hidden border-2 border-[#C6A15B]/60 shadow-2xl">
            <div
              className="ws-open-door-left relative border-r border-[#C6A15B]/55 flex flex-col items-end justify-center pr-3"
              style={{
                backgroundImage: `linear-gradient(135deg, ${primaryColor} 0%, #21131B 100%)`,
              }}
            >
              <div className="absolute inset-3 border border-[#C6A15B]/35 rounded-l-xl pointer-events-none" />
              <span className="w-3 h-10 rounded-full border-2 border-[#E9D9B8] bg-[#C6A15B]/80 shadow" />
            </div>
            <div
              className="ws-open-door-right relative border-l border-[#C6A15B]/55 flex flex-col items-start justify-center pl-3"
              style={{
                backgroundImage: `linear-gradient(225deg, ${primaryColor} 0%, #21131B 100%)`,
              }}
            >
              <div className="absolute inset-3 border border-[#C6A15B]/35 rounded-r-xl pointer-events-none" />
              <span className="w-3 h-10 rounded-full border-2 border-[#E9D9B8] bg-[#C6A15B]/80 shadow" />
            </div>
          </div>
          <div className="relative z-10 text-center px-6 py-7 rounded-2xl bg-[#21131B]/90 border border-[#C6A15B]/55 shadow-2xl max-w-[84%] space-y-3">
            {blessingText ? (
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#E9D9B8]">{blessingText}</p>
            ) : null}
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold text-[#FAF7F2] leading-tight">
              {groomName} <span style={{ color: accentColor }}>&amp;</span> {brideName}
            </h2>
            {formattedDate ? (
              <p className="text-xs tracking-[0.18em] uppercase text-[#E9D9B8]/80">{formattedDate}</p>
            ) : null}
            <button
              type="button"
              onClick={triggerOpen}
              className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.16em] text-[#21131B] cursor-pointer min-h-[44px] shadow-lg"
              style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open Royal Doors</span>
            </button>
          </div>
        </div>
      ) : style === 'curtain' ? (
        /* 2. VELVET CURTAIN REVEAL */
        <div className="relative w-full max-w-md aspect-[4/5] max-h-[520px] rounded-[26px] overflow-hidden border border-[#C6A15B]/45 flex items-center justify-center shadow-2xl">
          <div
            className="ws-open-curtain-left absolute inset-y-0 left-0 w-1/2 border-r border-[#C6A15B]/40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #4A1726 0px, #350F1A 18px, #5C1E31 36px)',
            }}
          />
          <div
            className="ws-open-curtain-right absolute inset-y-0 right-0 w-1/2 border-l border-[#C6A15B]/40"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #5C1E31 0px, #350F1A 18px, #4A1726 36px)',
            }}
          />
          <div className="relative z-10 text-center px-6 py-7 rounded-2xl bg-[#21131B]/88 border border-[#C6A15B]/55 max-w-[85%] space-y-3">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#C6A15B]">
              You Are Cordially Invited
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold text-[#FAF7F2]">
              {groomName} &amp; {brideName}
            </h2>
            {formattedDate ? (
              <p className="text-xs text-[#E9D9B8]/80">{formattedDate}</p>
            ) : null}
            <button
              type="button"
              onClick={triggerOpen}
              className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.16em] text-[#21131B] cursor-pointer min-h-[44px]"
              style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
            >
              <span>Draw Back Curtains</span>
            </button>
          </div>
        </div>
      ) : style === 'scroll' ? (
        /* 3. ROYAL SCROLL UNROLL */
        <div className="relative w-full max-w-md flex flex-col items-center justify-center">
          <div
            className="ws-open-scroll-top w-full h-7 rounded-full border border-[#E9D9B8] shadow-xl flex items-center justify-between px-2"
            style={{ backgroundImage: 'linear-gradient(90deg, #8A6228 0%, #E9D9B8 50%, #8A6228 100%)' }}
          >
            <span className="w-4 h-4 rounded-full bg-[#4A1726] border border-[#E9D9B8]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#21131B]">
              Royal Farman
            </span>
            <span className="w-4 h-4 rounded-full bg-[#4A1726] border border-[#E9D9B8]" />
          </div>
          <div className="ws-open-card-rise w-[90%] bg-[#FAF7F2] text-[#241B19] border-x-4 border-[#C6A15B] px-7 py-9 text-center space-y-3 shadow-2xl">
            {blessingText ? (
              <p className="text-xs font-semibold text-[#7F1D1D]">{blessingText}</p>
            ) : null}
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A6B2F]">
              Sacred Wedding Scroll
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold text-[#241B19]">
              {groomName} &amp; {brideName}
            </h2>
            {formattedDate ? (
              <p className="text-xs tracking-[0.16em] uppercase text-[#241B19]/70">{formattedDate}</p>
            ) : null}
            <button
              type="button"
              onClick={triggerOpen}
              className="mt-2 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A1726] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer min-h-[44px]"
            >
              <span>Unroll Invitation</span>
            </button>
          </div>
          <div
            className="ws-open-scroll-bottom w-full h-7 rounded-full border border-[#E9D9B8] shadow-xl flex items-center justify-between px-2"
            style={{ backgroundImage: 'linear-gradient(90deg, #8A6228 0%, #E9D9B8 50%, #8A6228 100%)' }}
          >
            <span className="w-4 h-4 rounded-full bg-[#4A1726] border border-[#E9D9B8]" />
            <span className="w-4 h-4 rounded-full bg-[#4A1726] border border-[#E9D9B8]" />
          </div>
        </div>
      ) : style === 'floral' ? (
        /* 4. FLORAL PETAL REVEAL */
        <div className="ws-open-zoom-fade relative w-full max-w-md rounded-[28px] bg-[#FAF7F2] text-[#241B19] border-2 border-[#D8A6A1] p-8 sm:p-10 text-center space-y-4 shadow-2xl overflow-hidden">
          <svg
            viewBox="0 0 240 240"
            className="w-28 h-28 mx-auto text-[#D8A6A1]"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="120" cy="120" r="96" stroke="#C6A15B" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="120" cy="120" r="82" stroke="#D8A6A1" strokeWidth="1.5" />
            <path d="M120 26 C132 46 132 58 120 68 C108 58 108 46 120 26Z" fill="#D8A6A1" fillOpacity="0.65" />
            <path d="M120 214 C132 194 132 182 120 172 C108 182 108 194 120 214Z" fill="#D8A6A1" fillOpacity="0.65" />
            <path d="M26 120 C46 108 58 108 68 120 C58 132 46 132 26 120Z" fill="#D8A6A1" fillOpacity="0.65" />
            <path d="M214 120 C194 108 182 108 172 120 C182 132 194 132 214 120Z" fill="#D8A6A1" fillOpacity="0.65" />
            <text
              x="120"
              y="128"
              textAnchor="middle"
              fill="#4A1726"
              fontSize="26"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontWeight="600"
            >
              {initials}
            </text>
          </svg>
          {blessingText ? (
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6B2F]">{blessingText}</p>
          ) : null}
          <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold text-[#241B19]">
            {groomName} &amp; {brideName}
          </h2>
          {formattedDate ? (
            <p className="text-xs tracking-[0.18em] uppercase text-[#241B19]/65">{formattedDate}</p>
          ) : null}
          <button
            type="button"
            onClick={triggerOpen}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#4A1726] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer min-h-[44px]"
          >
            <span>Bloom Into Invitation</span>
          </button>
        </div>
      ) : style === 'ring' ? (
        /* 5. RING EMBLEM OPENING */
        <div className="ws-open-zoom-fade relative w-full max-w-md rounded-[28px] bg-[#16101B] text-[#FAF7F2] border border-[#C6A15B]/50 p-8 sm:p-10 text-center space-y-4 shadow-2xl">
          <div className="ws-ring-pulse flex items-center justify-center">
            <svg viewBox="0 0 180 100" className="w-36 h-20" fill="none" aria-hidden="true">
              <circle cx="72" cy="54" r="30" stroke="#E9D9B8" strokeWidth="3" />
              <circle cx="108" cy="54" r="30" stroke="#C6A15B" strokeWidth="3" />
              <polygon points="72,16 80,25 72,32 64,25" fill="#FAF7F2" stroke="#C6A15B" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#C6A15B]">
            Two Hearts · One Promise
          </p>
          <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold">
            {groomName} &amp; {brideName}
          </h2>
          {formattedDate ? <p className="text-xs text-[#E9D9B8]/75">{formattedDate}</p> : null}
          <button
            type="button"
            onClick={triggerOpen}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.16em] text-[#21131B] cursor-pointer min-h-[44px]"
            style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
          >
            <span>Enter Celebration</span>
          </button>
        </div>
      ) : style === 'palace' ? (
        /* 6. PALACE ARCH ENTRANCE */
        <div className="ws-open-zoom-fade relative w-full max-w-md rounded-t-[200px] rounded-b-[24px] bg-[#21131B] text-[#FAF7F2] border-2 border-[#C6A15B]/70 px-7 pt-14 pb-9 text-center space-y-4 shadow-2xl">
          <div className="pointer-events-none absolute inset-3 rounded-t-[188px] rounded-b-[16px] border border-[#C6A15B]/35" />
          <p className="text-[11px] tracking-[0.24em] uppercase text-[#C6A15B]">
            {blessingText || 'Royal Palace Invitation'}
          </p>
          <div className="w-16 h-16 mx-auto rounded-full border border-[#C6A15B]/60 flex items-center justify-center ws-font-editorial text-xl text-[#E9D9B8]">
            {initials}
          </div>
          <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold">
            {groomName} &amp; {brideName}
          </h2>
          {formattedDate ? <p className="text-xs text-[#E9D9B8]/75">{formattedDate}</p> : null}
          <button
            type="button"
            onClick={triggerOpen}
            className="relative z-10 inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.16em] text-[#21131B] cursor-pointer min-h-[44px]"
            style={{ backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)' }}
          >
            <span>Step Inside The Palace</span>
          </button>
        </div>
      ) : style === 'gold_foil' ? (
        /* 7. GOLD FOIL CARD ANIMATION */
        <div className="ws-open-card-rise relative w-full max-w-md rounded-[26px] bg-[#FAF7F2] text-[#241B19] border-2 border-[#C6A15B] p-8 sm:p-10 text-center space-y-4 shadow-2xl overflow-hidden">
          <div
            className="ws-foil-sweep pointer-events-none absolute inset-y-0 w-24 opacity-45"
            style={{
              backgroundImage:
                'linear-gradient(90deg, transparent 0%, rgba(198,161,91,0.55) 50%, transparent 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#C6A15B]/45" />
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A6B2F]">
            24K Gold Foil Edition
          </p>
          <h2 className="ws-font-royal text-2xl sm:text-3xl font-semibold tracking-wide text-[#241B19]">
            {groomName} &amp; {brideName}
          </h2>
          <div className="w-16 h-px mx-auto bg-[#C6A15B]" />
          {formattedDate ? (
            <p className="text-xs uppercase tracking-[0.2em] text-[#241B19]/70">{formattedDate}</p>
          ) : null}
          <button
            type="button"
            onClick={triggerOpen}
            className="relative z-10 inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#241B19] text-[#E9D9B8] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer min-h-[44px]"
          >
            <span>Reveal Invitation</span>
          </button>
        </div>
      ) : style === 'book' ? (
        /* 8. INTERACTIVE WEDDING BOOK */
        <div className="relative w-full max-w-sm ws-perspective">
          <div className="ws-open-book-cover relative rounded-r-[24px] rounded-l-[8px] bg-[#FAF7F2] text-[#241B19] border-2 border-[#C6A15B] border-l-[14px] border-l-[#4A1726] p-8 text-center space-y-4 shadow-2xl">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A6B2F]">
              Our Wedding Story
            </p>
            <div className="w-20 h-20 mx-auto rounded-full border border-[#C6A15B] flex items-center justify-center ws-font-editorial text-2xl font-semibold text-[#4A1726]">
              {initials}
            </div>
            <h2 className="ws-font-editorial text-3xl font-semibold leading-tight">
              {groomName} &amp; {brideName}
            </h2>
            {formattedDate ? <p className="text-xs text-[#241B19]/65">{formattedDate}</p> : null}
            <button
              type="button"
              onClick={triggerOpen}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A1726] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer min-h-[44px]"
            >
              <span>Turn Cover Page</span>
            </button>
          </div>
        </div>
      ) : (
        /* 9. LUXURY ENVELOPE OPENING (Default) */
        <div className="relative w-full max-w-md ws-perspective">
          <div className="relative rounded-[24px] bg-[#F5EFE4] border-2 border-[#C6A15B]/70 shadow-2xl overflow-hidden pt-16 pb-8 px-6 text-center">
            {/* 3D Envelope Top Flap */}
            <div
              className="ws-open-flap absolute top-0 inset-x-0 h-28 border-b border-[#C6A15B]/45"
              style={{
                backgroundImage: 'linear-gradient(180deg, #E9D9B8 0%, #DFC89F 100%)',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
            />
            {/* Wax Seal */}
            <button
              type="button"
              onClick={triggerOpen}
              aria-label="Break wax seal and open wedding invitation"
              className="relative z-10 w-16 h-16 mx-auto rounded-full bg-[#4A1726] border-2 border-[#E9D9B8] shadow-xl flex items-center justify-center ws-font-editorial text-lg font-semibold text-[#E9D9B8] cursor-pointer hover:scale-105 transition-transform"
            >
              {initials}
            </button>

            <div className="ws-open-card-rise mt-5 space-y-2.5 text-[#241B19]">
              {blessingText ? (
                <p className="text-[11px] font-medium text-[#9A6B2F]">{blessingText}</p>
              ) : null}
              <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold leading-tight">
                {groomName} &amp; {brideName}
              </h2>
              {formattedDate ? (
                <p className="text-xs uppercase tracking-[0.18em] text-[#241B19]/65">
                  {formattedDate}
                </p>
              ) : null}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={triggerOpen}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#21131B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer min-h-[44px] shadow-md ws-font-hi"
                >
                  <span>{invStrings.openInvitationBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Opening Mode Caption */}
      <p className="absolute bottom-3 inset-x-0 text-center text-[10px] uppercase tracking-[0.24em] text-[#E9D9B8]/60 pointer-events-none">
        {meta.name}
      </p>
    </div>
  );
}
