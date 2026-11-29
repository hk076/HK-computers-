import React from 'react';
import { ExternalLink, Flower2, MapPin } from 'lucide-react';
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

/**
 * TEMPLATE 2 — FLORAL IVORY 3D LUXURY EDITORIAL EXPERIENCE
 * Fine-art peony botanical welcome, editorial magazine couple spread, floating letterpress sheet,
 * vertical botanical vine timeline, translucent glass venue pavilion, and curated masonry gallery.
 */
export function FloralIvoryWebsite(props: WeddingCinemaWebsiteProps) {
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
    countdown,
    showCountdown,
    showMaps,
    showGallery,
    onLightbox,
  } = props;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-2xl ws-cinema-reveal-in ${
        isHi ? 'ws-font-hi' : ''
      }`}
      style={{
        backgroundColor: '#FAF5EE',
        color: '#2E2320',
      }}
    >
      <CinemaTopBar props={props} skin="floral-editorial" />

      {/* 1. FLORAL FULL-SCREEN EDITORIAL WELCOME */}
      <section className="relative min-h-[600px] sm:min-h-[670px] flex flex-col justify-between overflow-hidden">
        <ParallaxPhotoBackdrop
          src={INTERACTIVE_WEBSITE_MEDIA.luxuryFloralPeonies}
          alt="Blush peonies and ivory fine-art florals"
          intensity={26}
          imgClassName="opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, rgba(252,248,242,0.82) 0%, rgba(250,245,238,0.62) 55%, rgba(250,245,238,0.95) 100%)',
          }}
        />
        <AmbientParticleLayer theme="blush-blooms" />

        <CinemaPersonalizedBanner props={props} skin="floral-editorial" />

        <div className="relative z-20 px-6 sm:px-12 py-12 text-center max-w-2xl mx-auto space-y-5">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#9A7A44] font-semibold">
            {isHi ? 'शुभ विवाह निमंत्रण · स्वागतम्' : 'AN IVORY GARDEN CELEBRATION'}
          </p>

          <Wedding3DText
            as="h1"
            text={`${groom} & ${bride}`}
            config={invitation.textStyle}
            templateSlug={props.template.slug}
            baseFontSizePx={56}
            className="font-medium leading-[1.05]"
          />

          <RoyalOrnamentDivider variant="botanical-sprig" color="#C8A96E" />

          <p className="text-xs sm:text-sm uppercase tracking-[0.24em] text-[#6D5650]">
            {dateParts.day} {dateParts.month} {dateParts.year} · {invitation.venueCity}
          </p>

          {/* Arched Fine-Art Couple Portrait Nested in Champagne Filigree */}
          <div className="pt-4">
            <div className="relative max-w-sm mx-auto">
              <div
                className="absolute -inset-2.5 rounded-t-[200px] rounded-b-[32px] border border-[#C8A96E]/55 pointer-events-none"
                style={{ transform: 'rotate(1.4deg)' }}
              />
              <div className="relative rounded-t-[190px] rounded-b-[28px] bg-white p-2.5 shadow-[0_26px_60px_-24px_rgba(115,65,72,0.38)] border border-[#DFB4B0]/65">
                <img
                  src={invitation.couplePhoto || '/src/assets/images/wedding_ivory_garden_1795743003197.jpg'}
                  alt={`${groom} & ${bride}`}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover rounded-t-[180px] rounded-b-[20px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL MAGAZINE COUPLE SPREAD (Asymmetric Portrait Composition — No Identical Boxes) */}
      <section className="px-6 sm:px-12 py-14 bg-[#FCF9F4]">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A7A44] font-semibold">
              {isHi ? 'वर एवं वधू परिचय' : 'THE GROOM & THE BRIDE'}
            </p>
            <h2 className="text-3xl sm:text-5xl font-medium text-[#2D2220]" style={{ fontFamily: displayFont }}>
              {isHi ? 'दो परिवार, एक स्नेहिल बंधन' : 'Two Hearts In Bloom'}
            </h2>
          </div>

          <div className="space-y-10">
            {/* Groom Asymmetric Editorial Row */}
            <Reveal variant="slide-in-left" disabled={instantReveal}>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-5">
                  <div className="w-48 h-60 sm:w-full sm:h-72 mx-auto rounded-[120px] overflow-hidden border-2 border-[#C8A96E]/60 p-1.5 bg-white shadow-lg">
                    <img
                      src={invitation.groomPhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple}
                      alt={groom}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-[112px]"
                    />
                  </div>
                </div>
                <div className="sm:col-span-7 text-center sm:text-left space-y-2 sm:pl-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#8B4A58] font-semibold">
                    {isHi ? 'वर · द ग्रूम' : 'THE GROOM'}
                  </p>
                  <h3 className="text-3xl sm:text-4xl font-medium italic text-[#2D2220]" style={{ fontFamily: displayFont }}>
                    {groom}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6D5650] leading-relaxed">
                    {isHi ? 'सुपुत्र:' : 'Beloved son of'} <strong className="text-[#2D2220]">{invitation.groomParents}</strong>
                  </p>
                  <div className="h-px w-16 bg-[#C8A96E]/60 mx-auto sm:mx-0 pt-1" />
                </div>
              </div>
            </Reveal>

            {/* Bride Asymmetric Mirrored Editorial Row */}
            <Reveal variant="slide-in-right" disabled={instantReveal}>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7 order-2 sm:order-1 text-center sm:text-right space-y-2 sm:pr-4">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#8B4A58] font-semibold">
                    {isHi ? 'वधू · द ब्राइड' : 'THE BRIDE'}
                  </p>
                  <h3 className="text-3xl sm:text-4xl font-medium italic text-[#2D2220]" style={{ fontFamily: displayFont }}>
                    {bride}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6D5650] leading-relaxed">
                    {isHi ? 'सुपुत्री:' : 'Beloved daughter of'} <strong className="text-[#2D2220]">{invitation.brideParents}</strong>
                  </p>
                  <div className="h-px w-16 bg-[#C8A96E]/60 mx-auto sm:ml-auto sm:mr-0 pt-1" />
                </div>
                <div className="sm:col-span-5 order-1 sm:order-2">
                  <div className="w-48 h-60 sm:w-full sm:h-72 mx-auto rounded-[120px] overflow-hidden border-2 border-[#DFB4B0]/80 p-1.5 bg-white shadow-lg">
                    <img
                      src={invitation.bridePhoto || '/src/assets/images/wedding_floral_blush_1795743001831.jpg'}
                      alt={bride}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-[112px]"
                    />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. FINE TYPOGRAPHY LETTERPRESS INVITATION STATEMENT */}
      <section
        className="relative px-6 sm:px-12 py-14 overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 18% 20%, rgba(223,180,176,0.28) 0%, transparent 50%), radial-gradient(ellipse at 85% 80%, rgba(200,169,110,0.2) 0%, transparent 50%), linear-gradient(180deg, #F6EFE6 0%, #FAF5EE 100%)',
        }}
      >
        <Reveal variant="float-entrance" disabled={instantReveal} className="max-w-2xl mx-auto text-center space-y-5">
          <Flower2 className="w-6 h-6 mx-auto text-[#C8A96E]" />
          <p className="text-[10px] uppercase tracking-[0.34em] text-[#9A7A44] font-semibold">
            {isHi ? 'हृदय से आमंत्रण' : 'THE INVITATION'}
          </p>
          <p
            className="text-2xl sm:text-3xl leading-[1.45] text-[#2D2220] italic font-normal"
            style={{ fontFamily: displayFont }}
          >
            &ldquo;{invitationCopy}&rdquo;
          </p>
          {isBilingual && invitation.invitationMessageHi ? (
            <p className="text-xs sm:text-sm leading-relaxed text-[#7A5B56] max-w-xl mx-auto pt-3 border-t border-[#DFB4B0]/55 ws-font-hi">
              {invitation.invitationMessageHi}
            </p>
          ) : null}
          <RoyalOrnamentDivider variant="botanical-sprig" color="#C8A96E" />
        </Reveal>
      </section>

      {/* 4. BOTANICAL VINE TIMELINE (Organic Vertical Stem — Zero Boxy Grids) */}
      <section className="px-6 sm:px-12 py-14 bg-[#FCF9F4]">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center space-y-1.5">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A7A44] font-semibold">
              {isHi ? 'समारोह समय-सारणी' : 'WEDDING WEEKEND'}
            </p>
            <h2 className="text-3xl sm:text-5xl font-medium text-[#2D2220]" style={{ fontFamily: displayFont }}>
              {isHi ? 'मांगलिक प्रसंग' : 'Floral Itinerary'}
            </h2>
          </div>

          <div className="relative pl-8 sm:pl-10 space-y-9">
            {/* Golden Botanical Vine Line */}
            <div
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-px"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, transparent, #C8A96E 15%, #DFB4B0 85%, transparent)',
              }}
            />
            {visibleEvents.map((ev, idx) => (
              <Reveal key={ev.id} variant="fade-in-up" delayMs={idx * 70} disabled={instantReveal}>
                <div className="relative pb-6 border-b border-[#DFB4B0]/40 last:border-b-0">
                  <span className="absolute -left-[27px] sm:-left-[31px] top-1.5 w-4 h-4 rounded-full bg-[#FCF9F4] border-2 border-[#C8A96E] flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DFB4B0]" />
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#8B4A58] font-semibold">
                      {formatCinemaDate(ev.date, isHi)}
                    </p>
                    <span className="text-xs font-medium text-[#9A7A44]">{ev.time}</span>
                  </div>
                  <h3
                    className="text-2xl sm:text-3xl font-medium text-[#2D2220] mt-1"
                    style={{ fontFamily: displayFont }}
                  >
                    {ev.name}
                  </h3>
                  <p className="text-xs font-medium text-[#8B4A58]/85 mt-1">{ev.venue}</p>
                  <p className="text-xs sm:text-sm text-[#5D4C48] leading-relaxed mt-2">
                    {ev.description}
                  </p>
                  {ev.dressCode ? (
                    <p className="text-[11px] italic text-[#9A7A44] mt-2">
                      Attire: {ev.dressCode}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FLOATING GLASS-ON-GARDEN VENUE PAVILION + AIRY CHAMPAGNE COUNTDOWN */}
      <section className="relative py-16 px-5 sm:px-10 overflow-hidden">
        <ParallaxPhotoBackdrop
          src="/src/assets/images/wedding_ivory_garden_1795743003197.jpg"
          alt={invitation.weddingVenue}
          intensity={24}
        />
        <div className="absolute inset-0 bg-[#2E1D21]/35 backdrop-blur-[1px]" />

        <div className="relative z-20 max-w-2xl mx-auto space-y-7">
          <Reveal variant="float-entrance" disabled={instantReveal}>
            <div className="rounded-[34px] bg-[#FCF9F4]/92 backdrop-blur-md border border-[#C8A96E]/60 p-7 sm:p-10 text-center shadow-[0_32px_70px_rgba(45,25,30,0.38)] space-y-3.5">
              <MapPin className="w-6 h-6 mx-auto text-[#8B4A58]" />
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A7A44] font-semibold">
                {isHi ? 'विवाह स्थल एवं मानचित्र' : 'FLOATING GARDEN PAVILION'}
              </p>
              <h3 className="text-2xl sm:text-4xl font-medium text-[#2D2220]" style={{ fontFamily: displayFont }}>
                {invitation.weddingVenue}
              </h3>
              <p className="text-xs sm:text-sm text-[#6D5650]">
                {invitation.venueCity} · {longDate} · {invitation.weddingTime}
              </p>
              {invitation.venueDirections ? (
                <p className="text-xs text-[#6D5650]/85 max-w-md mx-auto leading-relaxed">
                  {invitation.venueDirections}
                </p>
              ) : null}
              {showMaps && safeMapHref ? (
                <div className="pt-2">
                  <a
                    href={safeMapHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#8B4A58] text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-md hover:brightness-105 min-h-[44px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isHi ? 'गूगल मैप्स दिशा-निर्देश' : 'Get Directions'}</span>
                  </a>
                </div>
              ) : null}
            </div>
          </Reveal>

          {showCountdown ? (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { val: countdown.days, label: isHi ? 'दिन' : 'Days' },
                { val: countdown.hours, label: isHi ? 'घंटे' : 'Hours' },
                { val: countdown.minutes, label: isHi ? 'मिनट' : 'Mins' },
                { val: countdown.seconds, label: isHi ? 'सेकंड' : 'Secs' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-[#FCF9F4]/92 backdrop-blur-md border border-[#C8A96E]/55 py-4 text-center shadow-lg"
                >
                  <p
                    className="text-2xl sm:text-4xl font-medium tabular-nums text-[#8B4A58]"
                    style={{ fontFamily: displayFont }}
                  >
                    {String(item.val).padStart(2, '0')}
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.22em] text-[#9A7A44] mt-1">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* 6. CURATED EDITORIAL GALLERY (Varied Portrait/Landscape Rhythm) */}
      {showGallery && invitation.galleryPhotos.length > 0 ? (
        <section className="px-6 sm:px-12 py-14 bg-[#FCF9F4]">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#9A7A44] font-semibold">
                {isHi ? 'सुंदर स्मृतियाँ' : 'EDITORIAL GALLERY'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-medium text-[#2D2220]" style={{ fontFamily: displayFont }}>
                {isHi ? 'यादों की झलक' : 'Moments Together'}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3.5">
              {invitation.galleryPhotos.map((ph, idx) => {
                const spanClass =
                  idx === 0 || idx === 3 ? 'col-span-2 sm:col-span-4' : 'col-span-1 sm:col-span-2';
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => onLightbox({ url: ph.url, caption: ph.caption || `${groom} & ${bride}` })}
                    className={`${spanClass} group relative overflow-hidden rounded-[22px] border border-[#C8A96E]/45 bg-white p-1.5 shadow-sm cursor-pointer`}
                  >
                    <div className="overflow-hidden rounded-[16px] h-48 sm:h-56">
                      <img
                        src={ph.url}
                        alt={ph.caption || `${groom} & ${bride}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* 7. BOTANICAL RSVP & BLESSINGS */}
      <section className="px-5 sm:px-10 py-14 bg-[#F6EFE6]">
        <div className="max-w-xl mx-auto">
          <CinemaRsvpAndWishes props={props} skin="floral-editorial" />
        </div>
      </section>

      <CinemaShareFooter props={props} skin="floral-editorial" />
    </div>
  );
}
