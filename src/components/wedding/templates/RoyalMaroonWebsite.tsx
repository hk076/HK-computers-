import React from 'react';
import { Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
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
 * TEMPLATE 1 — ROYAL MAROON 3D VELVET WEDDING EXPERIENCE
 * Full-screen candlelit royal hero, layered physical parchment letterhead, scalloped burgundy & gold
 * ceremony medallions, antique brass countdown, polaroid keepsake gallery & wax-sealed RSVP.
 */
export function RoyalMaroonWebsite(props: WeddingCinemaWebsiteProps) {
  const {
    invitation,
    visibleEvents,
    isHi,
    isBilingual,
    displayFont,
    groom,
    bride,
    monogram,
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

  const heroPhoto = invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-2xl ws-cinema-reveal-in ${
        isHi ? 'ws-font-hi' : ''
      }`}
      style={{
        backgroundColor: '#2B0510',
        color: '#FAF3E6',
      }}
    >
      <CinemaTopBar props={props} skin="maroon-stationery" />

      {/* 1. FULL-BLEED CANDLELIT ROYAL HERO SCENE */}
      <section className="relative min-h-[600px] sm:min-h-[680px] flex flex-col justify-between overflow-hidden">
        <ParallaxPhotoBackdrop
          src={heroPhoto}
          alt={`${groom} & ${bride}`}
          intensity={34}
          imgClassName="brightness-[0.82]"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(42,5,16,0.72) 0%, rgba(42,5,16,0.22) 42%, rgba(42,5,16,0.86) 80%, #2B0510 100%)',
          }}
        />
        <AmbientParticleLayer theme="rose-petals" />

        {/* Gold Corner Architectural Filigree */}
        <div className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#DFB958]/35 rounded-2xl z-10">
          <span className="absolute -top-px -left-px w-8 h-8 border-t-2 border-l-2 border-[#F5DE98] rounded-tl-xl" />
          <span className="absolute -top-px -right-px w-8 h-8 border-t-2 border-r-2 border-[#F5DE98] rounded-tr-xl" />
          <span className="absolute -bottom-px -left-px w-8 h-8 border-b-2 border-l-2 border-[#F5DE98] rounded-bl-xl" />
          <span className="absolute -bottom-px -right-px w-8 h-8 border-b-2 border-r-2 border-[#F5DE98] rounded-br-xl" />
        </div>

        <CinemaPersonalizedBanner props={props} skin="maroon-stationery" />

        <div className="relative z-20 px-6 sm:px-12 pb-12 pt-28 text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3A0716]/80 border border-[#DFB958]/60 backdrop-blur-sm">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#F5DE98] font-semibold">
              {invitation.weddingTitle || (isHi ? 'शुभ विवाह उत्सव' : 'WE ARE GETTING MARRIED')}
            </span>
          </div>

          <Wedding3DText
            as="h1"
            text={`${groom} & ${bride}`}
            config={invitation.textStyle}
            templateSlug={props.template.slug}
            baseFontSizePx={58}
            className="font-semibold italic leading-[1.05]"
          />

          <RoyalOrnamentDivider variant="baroque-crest" color="#E8C675" />

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm tracking-[0.22em] uppercase text-[#FAF0DC]">
            <span>{dateParts.day} {dateParts.month} {dateParts.year}</span>
            <span className="text-[#DFB958]">•</span>
            <span>{invitation.venueCity || invitation.weddingVenue}</span>
          </div>
        </div>
      </section>

      {/* 2. LAYERED PHYSICAL ROYAL PARCHMENT LETTERHEAD (Asymmetric Stacked Stationery) */}
      <section className="relative px-5 sm:px-10 py-14 ws-velvet-maroon">
        <Reveal variant="float-entrance" disabled={instantReveal} className="max-w-3xl mx-auto">
          <div className="relative">
            {/* Tilted Gold-Bordered Backing Sheet */}
            <div
              className="hidden sm:block absolute inset-0 rounded-[30px] border border-[#DFB958]/50 bg-[#4A0B1C] shadow-2xl"
              style={{ transform: 'rotate(-1.6deg) translate3d(-6px, 8px, 0)' }}
            />

            {/* Primary Embossed Cotton Stationery Sheet */}
            <div className="relative ws-paper-cotton text-[#2B1117] rounded-[28px] border-2 border-[#C89B3C] p-7 sm:p-12 shadow-[0_32px_70px_rgba(12,0,5,0.7)]">
              <div className="absolute inset-3.5 rounded-[20px] border border-[#C89B3C]/40 pointer-events-none" />

              {/* Embossed Wax Crest Seal */}
              <div className="w-16 h-16 -mt-14 sm:-mt-16 mx-auto mb-5 rounded-full border-2 border-[#FCEEC7] flex items-center justify-center shadow-[0_12px_28px_rgba(42,5,16,0.55)]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 32% 28%, #FFF6DA 0%, #DFB65C 42%, #9A6B1F 100%)',
                }}
              >
                <span className="text-sm font-bold text-[#3A0614]" style={{ fontFamily: displayFont }}>
                  {monogram}
                </span>
              </div>

              <div className="text-center max-w-xl mx-auto space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8C1632]">
                  {isHi ? 'सपरिवार सादर आमंत्रण' : 'TOGETHER WITH THEIR FAMILIES'}
                </p>
                <p
                  className="text-lg sm:text-2xl leading-relaxed text-[#380B18] italic"
                  style={{ fontFamily: displayFont }}
                >
                  &ldquo;{invitationCopy}&rdquo;
                </p>
                {isBilingual && invitation.invitationMessageHi ? (
                  <p className="text-xs sm:text-sm leading-relaxed text-[#6E1A2D] pt-2 border-t border-[#C89B3C]/30 ws-font-hi">
                    {invitation.invitationMessageHi}
                  </p>
                ) : null}
              </div>

              {/* Dual Heritage Family Lineage Ribbon */}
              <div className="mt-8 pt-7 border-t border-[#C89B3C]/35 grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-[#9A6B1F]">
                    {isHi ? 'वर पक्ष · सिंघानिया परिवार' : 'SON OF'}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#3A0614]">
                    {invitation.groomParents}
                  </p>
                  {invitation.familyDetails?.groomGrandparents ? (
                    <p className="text-[11px] text-[#6E1A2D]/75 ws-font-hi">
                      {invitation.familyDetails.groomGrandparents}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5 sm:border-l border-[#C89B3C]/30 sm:pl-6">
                  <p className="text-[10px] uppercase tracking-[0.26em] font-bold text-[#9A6B1F]">
                    {isHi ? 'वधू पक्ष · मल्होत्रा परिवार' : 'DAUGHTER OF'}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-[#3A0614]">
                    {invitation.brideParents}
                  </p>
                  {invitation.familyDetails?.brideGrandparents ? (
                    <p className="text-[11px] text-[#6E1A2D]/75 ws-font-hi">
                      {invitation.familyDetails.brideGrandparents}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. SCALLOPED ROYAL CELEBRATION ITINERARY (Alternating Velvet & Gilded Medallions) */}
      <section className="relative px-5 sm:px-10 py-14 bg-[#22040D]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#E8C675] font-semibold">
              {isHi ? 'मांगलिक कार्यक्रम' : 'THE ROYAL ITINERARY'}
            </p>
            <h2
              className="text-3xl sm:text-5xl font-semibold italic ws-gold-foil-text"
              style={{ fontFamily: displayFont }}
            >
              {isHi ? 'शाही विवाह समारोह' : 'Celebration Moments'}
            </h2>
            <RoyalOrnamentDivider variant="baroque-crest" color="#D4AF37" />
          </div>

          <div className="space-y-5">
            {visibleEvents.map((ev, idx) => {
              const isGoldSheet = idx % 2 === 1;
              return (
                <Reveal key={ev.id} variant={idx % 2 === 0 ? 'slide-in-left' : 'slide-in-right'} disabled={instantReveal}>
                  <div
                    className={`relative overflow-hidden rounded-[30px] border-2 p-6 sm:p-8 shadow-2xl transition-transform duration-300 hover:-translate-y-1 ${
                      isGoldSheet
                        ? 'ws-paper-cotton text-[#2B1117] border-[#C89B3C]'
                        : 'ws-velvet-maroon text-[#FAF3E6] border-[#DFB958]/70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.26em]"
                          style={{ color: isGoldSheet ? '#8C1632' : '#F5DE98' }}
                        >
                          <span className="px-2.5 py-0.5 rounded-full border border-current">
                            0{idx + 1}
                          </span>
                          <span>{formatCinemaDate(ev.date, isHi)}</span>
                        </div>
                        <h3
                          className="text-2xl sm:text-3xl font-semibold italic"
                          style={{ fontFamily: displayFont }}
                        >
                          {ev.name}
                        </h3>
                        <p className={`text-xs sm:text-sm leading-relaxed max-w-lg ${isGoldSheet ? 'text-[#4D1A26]/85' : 'text-[#FAF0DC]/80'}`}>
                          {ev.description}
                        </p>
                      </div>

                      <div
                        className={`sm:text-right shrink-0 space-y-1.5 pt-3 sm:pt-0 sm:pl-6 border-t sm:border-t-0 sm:border-l ${
                          isGoldSheet ? 'border-[#C89B3C]/35' : 'border-[#DFB958]/30'
                        }`}
                      >
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ color: isGoldSheet ? '#5C0F24' : '#F5DE98' }}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{ev.time}</span>
                        </p>
                        <p className="text-xs opacity-85">{ev.venue}</p>
                        {ev.dressCode ? (
                          <p
                            className="inline-block text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full mt-1"
                            style={{
                              backgroundColor: isGoldSheet ? 'rgba(92,15,36,0.09)' : 'rgba(223,185,88,0.16)',
                              color: isGoldSheet ? '#5C0F24' : '#FCEAC0',
                            }}
                          >
                            {ev.dressCode}
                          </p>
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

      {/* 4. ROYAL BRASS COUNTDOWN MEDALLIONS + VELVET VENUE ARCHWAY */}
      <section className="relative px-5 sm:px-10 py-14 ws-velvet-maroon overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-10">
          {showCountdown ? (
            <Reveal variant="scale-reveal" disabled={instantReveal} className="text-center space-y-5">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#E8C675] font-semibold">
                {isHi ? 'शुभ मुहुर्त की प्रतीक्षा' : 'COUNTING EVERY HEARTBEAT'}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-5 max-w-xl mx-auto">
                {[
                  { val: countdown.days, label: isHi ? 'दिन' : 'Days' },
                  { val: countdown.hours, label: isHi ? 'घंटे' : 'Hours' },
                  { val: countdown.minutes, label: isHi ? 'मिनट' : 'Mins' },
                  { val: countdown.seconds, label: isHi ? 'सेकंड' : 'Secs' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="relative aspect-square rounded-full border-2 border-[#DFB958]/75 bg-[#2A0510]/85 flex flex-col items-center justify-center shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
                  >
                    <span
                      className="text-2xl sm:text-4xl font-semibold tabular-nums ws-gold-foil-text"
                      style={{ fontFamily: displayFont }}
                    >
                      {String(item.val).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#F5DE98]/75 mt-0.5">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>
          ) : null}

          {/* Venue Royal Archway Card */}
          <Reveal variant="fade-in-up" disabled={instantReveal}>
            <div className="relative rounded-t-[160px] sm:rounded-t-[200px] rounded-b-3xl overflow-hidden border-2 border-[#DFB958]/80 shadow-[0_30px_70px_rgba(0,0,0,0.65)]">
              <img
                src="/src/assets/images/wedding_ceremony_decor_1795734708868.jpg"
                alt={invitation.weddingVenue}
                referrerPolicy="no-referrer"
                className="w-full h-56 sm:h-64 object-cover"
              />
              <div className="bg-[#23040E] px-6 sm:px-10 py-8 text-center space-y-3 border-t border-[#DFB958]/50">
                <MapPin className="w-6 h-6 mx-auto text-[#F5DE98]" />
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#E8C675]">
                  {isHi ? 'विवाह स्थल' : 'THE ROYAL VENUE'}
                </p>
                <h3 className="text-2xl sm:text-4xl font-semibold italic text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                  {invitation.weddingVenue}
                </h3>
                <p className="text-xs sm:text-sm text-[#F5E6C8]/80 flex flex-wrap items-center justify-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#DFB958]" />
                  <span>{longDate}</span>
                  <span>·</span>
                  <span>{invitation.weddingTime}</span>
                </p>
                {invitation.venueDirections ? (
                  <p className="text-xs text-[#F5E6C8]/70 max-w-md mx-auto">{invitation.venueDirections}</p>
                ) : null}
                {showMaps && safeMapHref ? (
                  <div className="pt-2">
                    <a
                      href={safeMapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-bold uppercase tracking-[0.2em] text-[#2A0510] shadow-lg min-h-[44px]"
                      style={{
                        backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 100%)',
                      }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isHi ? 'गूगल मैप्स खोलें' : 'View Royal Venue Map'}</span>
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. POLAROID KEEPSAKE GALLERY (Pinned Matte Prints Over Velvet) */}
      {showGallery && invitation.galleryPhotos.length > 0 ? (
        <section className="px-5 sm:px-10 py-14 bg-[#1E030B]">
          <div className="max-w-3xl mx-auto space-y-7">
            <div className="text-center space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#E8C675]">
                {isHi ? 'स्मृति एल्बम' : 'KEEPSAKE POLAROIDS'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold italic ws-gold-foil-text" style={{ fontFamily: displayFont }}>
                {isHi ? 'मधुर पल' : 'Captured Moments'}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {invitation.galleryPhotos.map((ph, idx) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onLightbox({ url: ph.url, caption: ph.caption || `${groom} & ${bride}` })}
                  className="group relative bg-[#FCF8F0] p-2.5 pb-6 rounded-md shadow-[0_18px_36px_rgba(0,0,0,0.55)] cursor-pointer transition-transform duration-300 hover:scale-[1.04] hover:z-10"
                  style={{
                    transform: `rotate(${idx % 3 === 0 ? -2.2 : idx % 3 === 1 ? 1.8 : -1}deg)`,
                  }}
                >
                  {/* Gold Wax Pin */}
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-gradient-to-br from-[#FCEAC0] to-[#9A6B1F] shadow-md border border-[#FFF5D6]" />
                  <div className="overflow-hidden aspect-[4/5] bg-[#2B0510]">
                    <img
                      src={ph.url}
                      alt={ph.caption || `${groom} & ${bride}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="text-[11px] italic text-[#3A0614] mt-2.5 truncate text-center" style={{ fontFamily: displayFont }}>
                    {ph.caption || `${groom} & ${bride}`}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 6. WAX-SEALED RSVP STATIONERY & BLESSINGS */}
      <section className="px-5 sm:px-10 py-14 ws-velvet-maroon">
        <div className="max-w-xl mx-auto">
          <CinemaRsvpAndWishes props={props} skin="maroon-stationery" />
        </div>
      </section>

      <CinemaShareFooter props={props} skin="maroon-stationery" />
    </div>
  );
}
