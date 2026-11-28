import React from 'react';
import { Calendar, Clock, ExternalLink, MapPin, Sparkles } from 'lucide-react';
import { INTERACTIVE_WEBSITE_MEDIA } from '../../../data/interactiveTemplatesData.ts';
import { Reveal } from '../Reveal.tsx';
import {
  AmbientParticleLayer,
  ParallaxPhotoBackdrop,
  RoyalOrnamentDivider,
} from '../Wedding3DCinemaEngine.tsx';
import { Wedding3DText } from '../Wedding3DText.tsx';
import {
  CinemaPersonalizedBanner,
  CinemaRsvpAndWishes,
  CinemaShareFooter,
  CinemaTopBar,
  formatCinemaDate,
  type WeddingCinemaWebsiteProps,
} from './templateShared.tsx';

/** Each Indian ceremony gets its own rich palace atmosphere palette */
function getCeremonyPalaceTheme(name: string, idx: number) {
  const lower = name.toLowerCase();
  if (lower.includes('haldi') || lower.includes('हल्दी') || idx === 0) {
    return {
      eyebrow: 'MARIGOLD COURTYARD · हल्दी',
      bg: 'linear-gradient(155deg, rgba(168,112,18,0.34) 0%, rgba(16,42,36,0.94) 68%)',
      badgeBg: '#C88A1A',
      border: 'rgba(245, 206, 102, 0.72)',
    };
  }
  if (lower.includes('mehendi') || lower.includes('मेहंदी') || idx === 1) {
    return {
      eyebrow: 'EMERALD JHAROKHA · मेहंदी',
      bg: 'linear-gradient(155deg, rgba(16,96,68,0.48) 0%, rgba(7,31,26,0.95) 72%)',
      badgeBg: '#126146',
      border: 'rgba(134, 214, 174, 0.52)',
    };
  }
  if (lower.includes('sangeet') || lower.includes('संगीत') || idx === 2) {
    return {
      eyebrow: 'DARBAR-E-KHAS · संगीत',
      bg: 'linear-gradient(155deg, rgba(114,22,52,0.46) 0%, rgba(10,27,24,0.95) 72%)',
      badgeBg: '#8B1A3A',
      border: 'rgba(232, 188, 104, 0.68)',
    };
  }
  if (lower.includes('wedding') || lower.includes('विवाह') || lower.includes('phera') || idx === 3) {
    return {
      eyebrow: 'ROYAL MANDAP · पाणिग्रहण',
      bg: 'linear-gradient(155deg, rgba(139,26,43,0.58) 0%, rgba(18,22,22,0.96) 72%)',
      badgeBg: '#9E1B2E',
      border: 'rgba(244, 212, 128, 0.85)',
    };
  }
  return {
    eyebrow: 'DIWAN-E-AAM · प्रीतिभोज',
    bg: 'linear-gradient(155deg, rgba(212,175,55,0.28) 0%, rgba(8,29,25,0.96) 72%)',
    badgeBg: '#A67C23',
    border: 'rgba(223, 185, 88, 0.65)',
  };
}

/**
 * TEMPLATE 3 — ROYAL PALACE 3D WEDDING EXPERIENCE
 * Twilight sandstone Mughal archway hero, rising golden diya embers, optional Shree Ganesh Vandana,
 * twin royal Gharana jharokhas, 5 themed Indian wedding ceremony pavilions & emerald darbar venue.
 */
export function RoyalPalaceWebsite(props: WeddingCinemaWebsiteProps) {
  const {
    invitation,
    visibleEvents,
    isHi,
    isBilingual,
    displayFont,
    groom,
    bride,
    longDate,
    invitationCopy,
    safeMapHref,
    instantReveal,
    countdown,
    showCountdown,
    showMaps,
    showGallery,
    onLightbox,
  } = props;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-2xl border-2 border-[#DFB958]/70 ws-cinema-reveal-in ${
        isHi ? 'ws-font-hi' : ''
      }`}
      style={{
        backgroundColor: '#061915',
        color: '#FAF3E6',
      }}
    >
      <CinemaTopBar props={props} skin="palace-scroll" />

      {/* 1. GRAND ROYAL PALACE ARCHWAY HERO */}
      <section className="relative min-h-[620px] sm:min-h-[700px] flex flex-col justify-between overflow-hidden">
        <ParallaxPhotoBackdrop
          src={invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway}
          alt="Royal Indian Heritage Palace Courtyard"
          intensity={32}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(5,20,17,0.82) 0%, rgba(5,20,17,0.28) 38%, rgba(5,20,17,0.88) 78%, #061915 100%)',
          }}
        />
        <AmbientParticleLayer theme="palace-embers" dense />

        <div className="relative z-20">
          <CinemaPersonalizedBanner props={props} skin="palace-scroll" />

          {/* Optional Illuminated Ganesh Vandana Carved Gold Plaque */}
          {invitation.showGaneshVandana !== false ? (
            <div className="px-5 pt-7 text-center">
              <div className="inline-block max-w-xl rounded-2xl border border-[#DFB958]/60 bg-[#071F1A]/80 backdrop-blur-md px-6 py-3.5 shadow-xl space-y-1">
                <p className="text-sm font-bold tracking-[0.22em] text-[#FCEAC0] ws-font-hi">
                  ॥ श्री गणेशाय नमः ॥
                </p>
                <p className="text-[11px] sm:text-xs text-[#E8CFA0]/90 ws-font-hi">
                  {invitation.ganeshVandana ||
                    'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="relative z-20 px-6 sm:px-12 pb-12 pt-20 text-center max-w-2xl mx-auto space-y-4">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#F5DE98] font-semibold">
            {invitation.weddingTitle || (isHi ? 'शाही राजवाड़ा विवाह महोत्सव' : 'ROYAL HERITAGE CELEBRATION')}
          </p>

          <Wedding3DText
            as="h1"
            text={`${groom} & ${bride}`}
            config={invitation.textStyle}
            templateSlug={props.template.slug}
            baseFontSizePx={58}
            className="font-bold leading-[1.05]"
          />

          <RoyalOrnamentDivider variant="palace-jharokha" color="#DFB958" />

          <div
            className="inline-flex flex-wrap items-center justify-center gap-2.5 px-6 py-2.5 rounded-full border border-[#DFB958]/75 text-xs font-semibold text-[#FAF3E6] shadow-xl"
            style={{ backgroundColor: 'rgba(139, 26, 43, 0.92)' }}
          >
            <Calendar className="w-3.5 h-3.5 text-[#FCEAC0]" />
            <span>{longDate}</span>
            <span className="text-[#DFB958]">•</span>
            <span>{invitation.weddingTime}</span>
          </div>
        </div>
      </section>

      {/* 2. ROYAL COUPLE DARBAR INTRODUCTION & TWIN GHARANA JHAROKHAS */}
      <section
        className="px-5 sm:px-10 py-14 relative"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.14) 0%, transparent 55%), linear-gradient(180deg, #061915 0%, #09241E 100%)',
        }}
      >
        <div className="max-w-3xl mx-auto space-y-8">
          <Reveal variant="float-entrance" disabled={instantReveal} className="text-center space-y-4 max-w-xl mx-auto">
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#DFB958] font-semibold">
              {isHi ? 'राजसी स्वागत एवं आमंत्रण' : 'ROYAL INVITATION'}
            </p>
            <p
              className="text-xl sm:text-2xl italic leading-relaxed text-[#FAF0DC]"
              style={{ fontFamily: displayFont }}
            >
              &ldquo;{invitationCopy}&rdquo;
            </p>
            {isBilingual && invitation.invitationMessageHi ? (
              <p className="text-xs sm:text-sm text-[#E8CFA0]/85 pt-2 border-t border-[#DFB958]/25 ws-font-hi">
                {invitation.invitationMessageHi}
              </p>
            ) : null}
          </Reveal>

          {/* Twin Mughal Jharokha Couple & Family Lineage Arches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Reveal variant="slide-in-left" disabled={instantReveal}>
              <div className="relative rounded-t-[130px] rounded-b-2xl border-2 border-[#DFB958]/70 bg-[#0B2D26] p-6 pt-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.5)] space-y-3">
                <div className="w-28 h-28 mx-auto rounded-full border-2 border-[#FCEAC0] p-1 bg-[#8B1A2B] shadow-lg overflow-hidden">
                  <img
                    src={invitation.groomPhoto || '/src/assets/images/wedding_hindu_couple_1795734707112.jpg'}
                    alt={groom}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#DFB958]">
                  {isHi ? 'वर · राजकुमार' : 'THE GROOM'}
                </p>
                <h3 className="text-3xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                  {groom}
                </h3>
                <p className="text-xs text-[#E8CFA0]/85 leading-relaxed">{invitation.groomParents}</p>
              </div>
            </Reveal>

            <Reveal variant="slide-in-right" disabled={instantReveal}>
              <div className="relative rounded-t-[130px] rounded-b-2xl border-2 border-[#DFB958]/70 bg-[#0B2D26] p-6 pt-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.5)] space-y-3">
                <div className="w-28 h-28 mx-auto rounded-full border-2 border-[#FCEAC0] p-1 bg-[#8B1A2B] shadow-lg overflow-hidden">
                  <img
                    src={invitation.bridePhoto || '/src/assets/images/wedding_hero_royal_1795734706068.jpg'}
                    alt={bride}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#DFB958]">
                  {isHi ? 'वधू · राजकुमारी' : 'THE BRIDE'}
                </p>
                <h3 className="text-3xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                  {bride}
                </h3>
                <p className="text-xs text-[#E8CFA0]/85 leading-relaxed">{invitation.brideParents}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. FIVE DISTINCT INDIAN ROYAL CEREMONY PAVILIONS (Haldi, Mehendi, Sangeet, Wedding, Reception) */}
      <section className="px-5 sm:px-10 py-14 bg-[#071D18] relative">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#DFB958] font-semibold">
              {isHi ? 'राजसी समारोह श्रृंखला' : 'ROYAL PALACE CEREMONIES'}
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold ws-gold-foil-text" style={{ fontFamily: displayFont }}>
              {isHi ? 'शाही उत्सव के पांच पड़ाव' : 'Five Days Of Royal Splendour'}
            </h2>
            <RoyalOrnamentDivider variant="palace-jharokha" color="#DFB958" />
          </div>

          <div className="space-y-5">
            {visibleEvents.map((ev, idx) => {
              const theme = getCeremonyPalaceTheme(ev.name, idx);
              return (
                <Reveal key={ev.id} variant="float-entrance" delayMs={idx * 65} disabled={instantReveal}>
                  <div
                    className="relative overflow-hidden rounded-t-[42px] rounded-b-2xl border p-6 sm:p-8 shadow-2xl"
                    style={{
                      backgroundImage: theme.bg,
                      borderColor: theme.border,
                    }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FCEAC0]">
                          <Sparkles className="w-3 h-3 text-[#DFB958]" />
                          <span>{theme.eyebrow}</span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                          {ev.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#FAF3E6]/80 leading-relaxed max-w-lg">
                          {ev.description}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0 space-y-1.5">
                        <span
                          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold text-[#FAF3E6] border border-[#FCEAC0]/40"
                          style={{ backgroundColor: theme.badgeBg }}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{ev.time}</span>
                        </span>
                        <p className="text-xs text-[#F5DE98] font-medium">{formatCinemaDate(ev.date, isHi)}</p>
                        <p className="text-xs text-[#E8CFA0]/85">{ev.venue}</p>
                        {ev.dressCode ? (
                          <p className="text-[11px] italic text-[#FCEAC0]/85">Attire: {ev.dressCode}</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ROYAL COUNTDOWN & PALACE DARBAR VENUE */}
      <section className="relative px-5 sm:px-10 py-14 overflow-hidden">
        <ParallaxPhotoBackdrop
          src="/src/assets/images/wedding_palace_arch_1795743001718.jpg"
          alt={invitation.weddingVenue}
          intensity={28}
        />
        <div className="absolute inset-0 bg-[#061814]/82" />
        <AmbientParticleLayer theme="palace-embers" />

        <div className="relative z-20 max-w-2xl mx-auto space-y-8 text-center">
          {showCountdown ? (
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#DFB958] font-semibold">
                {isHi ? 'शाही बारात आगमन तक' : 'UNTIL THE ROYAL BARAAT ARRIVES'}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                {[
                  { val: countdown.days, label: isHi ? 'दिन' : 'Days' },
                  { val: countdown.hours, label: isHi ? 'घंटे' : 'Hours' },
                  { val: countdown.minutes, label: isHi ? 'मिनट' : 'Mins' },
                  { val: countdown.seconds, label: isHi ? 'सेकंड' : 'Secs' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-t-[28px] rounded-b-xl border border-[#DFB958]/70 bg-[#0A2620]/88 backdrop-blur-md py-4 px-2 shadow-xl"
                  >
                    <p className="text-2xl sm:text-4xl font-bold tabular-nums ws-gold-foil-text" style={{ fontFamily: displayFont }}>
                      {String(item.val).padStart(2, '0')}
                    </p>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#E8CFA0]/80 mt-1">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-t-[130px] rounded-b-3xl border-2 border-[#DFB958]/80 bg-[#08211C]/90 backdrop-blur-md px-6 sm:px-10 py-9 space-y-3 shadow-2xl">
            <MapPin className="w-6 h-6 mx-auto text-[#F5DE98]" />
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#DFB958]">
              {isHi ? 'राजसी विवाह स्थल' : 'THE HERITAGE PALACE VENUE'}
            </p>
            <h3 className="text-2xl sm:text-4xl font-bold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
              {invitation.weddingVenue}
            </h3>
            <p className="text-xs sm:text-sm text-[#E8CFA0]/85">{invitation.venueCity}</p>
            {invitation.venueDirections ? (
              <p className="text-xs text-[#FAF3E6]/72 max-w-md mx-auto leading-relaxed">
                {invitation.venueDirections}
              </p>
            ) : null}
            {showMaps && safeMapHref ? (
              <div className="pt-2">
                <a
                  href={safeMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] text-[#071B17] shadow-xl min-h-[44px]"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 100%)',
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isHi ? 'पैलेस का रास्ता देखें' : 'Navigate To Palace'}</span>
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* 5. ROYAL ARCH GALLERY */}
      {showGallery && invitation.galleryPhotos.length > 0 ? (
        <section className="px-5 sm:px-10 py-14 bg-[#071C17]">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#DFB958]">
                {isHi ? 'शाही झलकियाँ' : 'PALACE ARCHIVES'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold ws-gold-foil-text" style={{ fontFamily: displayFont }}>
                {isHi ? 'राजसी छवियाँ' : 'Royal Gallery'}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {invitation.galleryPhotos.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onLightbox({ url: ph.url, caption: ph.caption || `${groom} & ${bride}` })}
                  className="group overflow-hidden rounded-t-[68px] rounded-b-xl border border-[#DFB958]/60 bg-[#0C2E27] p-1.5 shadow-xl cursor-pointer"
                >
                  <div className="overflow-hidden rounded-t-[60px] rounded-b-lg aspect-[3/4]">
                    <img
                      src={ph.url}
                      alt={ph.caption || `${groom} & ${bride}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. EMERALD & GOLD ROYAL RSVP */}
      <section className="px-5 sm:px-10 py-14 bg-[#061814]">
        <div className="max-w-xl mx-auto">
          <CinemaRsvpAndWishes props={props} skin="palace-scroll" />
        </div>
      </section>

      <CinemaShareFooter props={props} skin="palace-scroll" />
    </div>
  );
}
