import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { INTERACTIVE_WEBSITE_MEDIA } from '../../../data/interactiveTemplatesData.ts';
import { Reveal } from '../Reveal.tsx';
import { ParallaxPhotoBackdrop, RoyalOrnamentDivider } from '../Wedding3DCinemaEngine.tsx';
import { Wedding3DText } from '../Wedding3DText.tsx';
import {
  CinemaPersonalizedBanner,
  CinemaRsvpAndWishes,
  CinemaShareFooter,
  CinemaTopBar,
  formatCinemaDate,
  type WeddingCinemaWebsiteProps,
} from './templateShared.tsx';

/**
 * TEMPLATE 4 — MODERN MINIMAL 3D EDITORIAL WEDDING EXPERIENCE
 * Vogue / Kinfolk architectural composition: sculptural typography, oversized asymmetric photography,
 * floating hairline linen panels, editorial schedule index, contact-sheet gallery, and studio RSVP.
 */
export function ModernMinimalWebsite(props: WeddingCinemaWebsiteProps) {
  const {
    invitation,
    visibleEvents,
    isHi,
    isBilingual,
    displayFont,
    groom,
    bride,
    longDate,
    dateParts,
    invitationCopy,
    safeMapHref,
    instantReveal,
    compact,
    countdown,
    showCountdown,
    showMaps,
    showGallery,
    onLightbox,
  } = props;

  const heroImg = invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-xl border border-[#DFD8CE] ws-cinema-reveal-in ${
        isHi ? 'ws-font-hi' : ''
      }`}
      style={{
        backgroundColor: '#FAF8F5',
        color: '#171717',
      }}
    >
      <CinemaTopBar props={props} skin="minimal-studio" />
      <CinemaPersonalizedBanner props={props} skin="minimal-studio" />

      {/* 1. VOGUE-EDITORIAL ASYMMETRIC ARCHITECTURAL HERO */}
      <section className="px-6 sm:px-12 pt-10 pb-14 border-b border-[#E5DFD6] bg-[#FFFFFF]">
        <div className="max-w-4xl mx-auto">
          {/* Editorial Issue Masthead Strip */}
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.34em] text-[#7A7168] pb-6 border-b border-[#EAE4DC]">
            <span>{isHi ? 'अंक ०१ · विवाह पत्रिका' : 'ISSUE 01 · CELEBRATION'}</span>
            <span>{dateParts.day} / {dateParts.month.slice(0, 3)} / {dateParts.year}</span>
          </div>

          <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-12'} gap-8 sm:gap-10 items-end pt-8`}>
            <div className={`${compact ? '' : 'md:col-span-6'} space-y-6`}>
              <p className="text-[10px] uppercase tracking-[0.38em] text-[#8E8274]">
                {invitation.weddingTitle || (isHi ? 'शुभ विवाह' : 'THE WEDDING OF')}
              </p>

              <Wedding3DText
                as="h1"
                text={`${groom} & ${bride}`}
                config={invitation.textStyle}
                templateSlug={props.template.slug}
                baseFontSizePx={52}
                className="font-light tracking-tight leading-[1.02]"
              />

              <div className="pt-5 border-t border-[#171717]/15 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.3em] text-[#8E8274] mb-1">
                    {isHi ? 'दिनांक' : 'DATE'}
                  </p>
                  <p className="font-medium text-[#171717]">{longDate}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.3em] text-[#8E8274] mb-1">
                    {isHi ? 'स्थान' : 'LOCATION'}
                  </p>
                  <p className="font-medium text-[#171717]">{invitation.venueCity}</p>
                </div>
              </div>
            </div>

            {/* Sculptural Offset Editorial Portrait with Floating Caption */}
            <div className={`${compact ? '' : 'md:col-span-6'} relative`}>
              <div className="relative bg-[#EDE7DF] p-3 sm:p-4 shadow-[0_28px_60px_-28px_rgba(23,23,23,0.28)]">
                <div className="overflow-hidden aspect-[4/5]">
                  <img
                    src={heroImg}
                    alt={`${groom} & ${bride}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                  />
                </div>
                <div className="flex items-center justify-between pt-3 text-[9px] uppercase tracking-[0.28em] text-[#7A7168]">
                  <span>{groom} &amp; {bride}</span>
                  <span>{invitation.weddingTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLOATING EDITORIAL STATEMENT & FAMILY LINEAGE */}
      <section className="px-6 sm:px-12 py-16 bg-[#F3EFEA] border-b border-[#E5DFD6]">
        <Reveal variant="fade-in-up" disabled={instantReveal} className="max-w-3xl mx-auto">
          <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-12'} gap-8 items-start`}>
            <div className={`${compact ? '' : 'md:col-span-4'} space-y-2`}>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8E8274]">01 / NOTE</p>
              <h2 className="text-2xl sm:text-3xl font-light text-[#171717]" style={{ fontFamily: displayFont }}>
                {isHi ? 'हमारा निमंत्रण' : 'A Quiet Joy'}
              </h2>
            </div>

            <div className={`${compact ? '' : 'md:col-span-8'} space-y-6`}>
              <p
                className="text-xl sm:text-2xl font-light leading-[1.5] text-[#171717]"
                style={{ fontFamily: displayFont }}
              >
                {invitationCopy}
              </p>
              {isBilingual && invitation.invitationMessageHi ? (
                <p className="text-xs sm:text-sm text-[#57524C] leading-relaxed pt-3 border-t border-[#DFD8CE] ws-font-hi">
                  {invitation.invitationMessageHi}
                </p>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#171717]/15">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.3em] text-[#8E8274] mb-1.5">
                    {isHi ? 'वर का परिवार' : 'GROOM’S FAMILY'}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#171717]">{invitation.groomParents}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.3em] text-[#8E8274] mb-1.5">
                    {isHi ? 'वधू का परिवार' : 'BRIDE’S FAMILY'}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#171717]">{invitation.brideParents}</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. OVERSIZED ARCHITECTURAL TYPOGRAPHIC COUNTDOWN */}
      {showCountdown ? (
        <section className="px-6 sm:px-12 py-14 bg-[#FFFFFF] border-b border-[#E5DFD6]">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-6 text-[10px] font-mono uppercase tracking-[0.3em] text-[#8E8274]">
              <span>02 / COUNTDOWN</span>
              <span>{dateParts.day} {dateParts.month} {dateParts.year}</span>
            </div>
            <div className="grid grid-cols-4 border-t border-b border-[#171717]/15 divide-x divide-[#171717]/15">
              {[
                { val: countdown.days, label: isHi ? 'दिन' : 'Days' },
                { val: countdown.hours, label: isHi ? 'घंटे' : 'Hours' },
                { val: countdown.minutes, label: isHi ? 'मिनट' : 'Mins' },
                { val: countdown.seconds, label: isHi ? 'सेकंड' : 'Secs' },
              ].map((item) => (
                <div key={item.label} className="py-6 px-2 text-center">
                  <p
                    className="text-3xl sm:text-6xl font-light tabular-nums text-[#171717]"
                    style={{ fontFamily: displayFont }}
                  >
                    {String(item.val).padStart(2, '0')}
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-[#8E8274] mt-2">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. MAGAZINE INDEX SCHEDULE (Asymmetric Typographic Rules — Zero Box Cards) */}
      <section className="px-6 sm:px-12 py-16 bg-[#FAF8F5] border-b border-[#E5DFD6]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="flex items-end justify-between border-b border-[#171717] pb-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8E8274]">03 / PROGRAMME</p>
              <h2 className="text-3xl sm:text-5xl font-light text-[#171717] mt-1" style={{ fontFamily: displayFont }}>
                {isHi ? 'कार्यक्रम विवरण' : 'The Schedule'}
              </h2>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#8E8274]">
              {String(visibleEvents.length).padStart(2, '0')} {isHi ? 'समारोह' : 'CHAPTERS'}
            </span>
          </div>

          <div className="divide-y divide-[#DFD8CE]">
            {visibleEvents.map((ev, idx) => (
              <Reveal key={ev.id} variant="fade-in-up" delayMs={idx * 65} disabled={instantReveal}>
                <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                  <div className="sm:col-span-2">
                    <span
                      className="text-3xl sm:text-4xl font-light text-[#B5A89A]"
                      style={{ fontFamily: displayFont }}
                    >
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="sm:col-span-4 space-y-1 text-xs">
                    <p className="font-mono font-semibold text-[#171717] uppercase tracking-wider">{ev.time}</p>
                    <p className="text-[#665F58]">{formatCinemaDate(ev.date, isHi)}</p>
                    {ev.dressCode ? (
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8E8274] pt-1">
                        Attire — {ev.dressCode}
                      </p>
                    ) : null}
                  </div>
                  <div className="sm:col-span-6 space-y-1.5">
                    <h3 className="text-2xl font-normal text-[#171717]" style={{ fontFamily: displayFont }}>
                      {ev.name}
                    </h3>
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#665F58]">{ev.venue}</p>
                    <p className="text-xs sm:text-sm text-[#524D48] leading-relaxed">{ev.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FULL-BLEED ARCHITECTURAL VENUE SPREAD */}
      <section className="relative min-h-[420px] flex items-end overflow-hidden border-b border-[#E5DFD6]">
        <ParallaxPhotoBackdrop
          src="/src/assets/images/luxury_minimal_editorial_couple_1795831403513.jpg"
          alt={invitation.weddingVenue}
          intensity={26}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/82 via-[#171717]/25 to-transparent" />

        <div className="relative z-20 w-full p-6 sm:p-12">
          <div className="max-w-3xl mx-auto bg-[#FFFFFF]/95 backdrop-blur-md p-7 sm:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border border-[#E5DFD6] shadow-2xl">
            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.32em] text-[#8E8274]">04 / THE SETTING</p>
              <h3 className="text-2xl sm:text-4xl font-light text-[#171717]" style={{ fontFamily: displayFont }}>
                {invitation.weddingVenue}
              </h3>
              <p className="text-xs sm:text-sm text-[#57524C]">
                {invitation.venueCity} · {invitation.weddingTime}
              </p>
              {invitation.venueDirections ? (
                <p className="text-xs text-[#7A7168] max-w-md">{invitation.venueDirections}</p>
              ) : null}
            </div>
            {showMaps && safeMapHref ? (
              <a
                href={safeMapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#171717] text-white text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#333] transition-colors shrink-0 min-h-[44px]"
              >
                <span>{isHi ? 'मानचित्र खोलें' : 'Open Map'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* 6. ASYMMETRIC CONTACT-SHEET PHOTO GALLERY */}
      {showGallery && invitation.galleryPhotos.length > 0 ? (
        <section className="px-6 sm:px-12 py-16 bg-[#FFFFFF] border-b border-[#E5DFD6]">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-end justify-between border-b border-[#E5DFD6] pb-4">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#8E8274]">05 / GALLERY</p>
                <h2 className="text-3xl sm:text-4xl font-light text-[#171717] mt-1" style={{ fontFamily: displayFont }}>
                  {isHi ? 'यादों की फ़्रेम' : 'Visual Studies'}
                </h2>
              </div>
              <RoyalOrnamentDivider variant="editorial-rule" color="#171717" className="w-24 hidden sm:flex" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-12 gap-4 items-start">
              {invitation.galleryPhotos.map((ph, idx) => {
                const layoutClass =
                  idx % 3 === 0
                    ? 'col-span-2 sm:col-span-7 aspect-[4/3]'
                    : idx % 3 === 1
                      ? 'col-span-1 sm:col-span-5 aspect-[3/4]'
                      : 'col-span-1 sm:col-span-6 aspect-[4/3]';
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => onLightbox({ url: ph.url, caption: ph.caption || `${groom} & ${bride}` })}
                    className={`${layoutClass} group relative overflow-hidden bg-[#F3EFEA] cursor-pointer text-left`}
                  >
                    <img
                      src={ph.url}
                      alt={ph.caption || `${groom} & ${bride}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 7. MINIMAL STUDIO RSVP */}
      <section className="px-6 sm:px-12 py-16 bg-[#F3EFEA]">
        <div className="max-w-xl mx-auto">
          <CinemaRsvpAndWishes props={props} skin="minimal-studio" />
        </div>
      </section>

      <CinemaShareFooter props={props} skin="minimal-studio" />
    </div>
  );
}
