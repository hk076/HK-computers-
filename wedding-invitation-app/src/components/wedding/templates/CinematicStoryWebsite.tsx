import React from 'react';
import { Clock, ExternalLink, Film, Heart, MapPin } from 'lucide-react';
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
 * TEMPLATE 5 — CINEMATIC STORY 3D WEDDING FILM EXPERIENCE
 * 9 Full-Screen Dramatic Dark & Liquid-Gold Film Chapters:
 * I. Welcome | II. Couple Intro | III. Our Story (4 Full-Bleed Photographed Chapters) |
 * IV. Wedding Events | V. Countdown | VI. Venue | VII. RSVP | VIII. Gallery | IX. Thank You
 */
export function CinematicStoryWebsite(props: WeddingCinemaWebsiteProps) {
  const {
    invitation,
    visibleEvents,
    storyMilestones,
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

  const heroBg = invitation.couplePhoto || '/src/assets/images/wedding_midnight_ballroom_1795743004319.jpg';

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl shadow-2xl ws-cinema-reveal-in ${
        isHi ? 'ws-font-hi' : ''
      }`}
      style={{
        backgroundColor: '#09070B',
        color: '#F5EFE6',
      }}
    >
      <CinemaTopBar props={props} skin="cinema-pass" />

      {/* CHAPTER I — FULL-BLEED CINEMATIC WELCOME */}
      <section className="relative min-h-[620px] sm:min-h-[700px] flex flex-col justify-between overflow-hidden">
        <ParallaxPhotoBackdrop
          src={heroBg}
          alt={`${groom} & ${bride} Wedding Film`}
          intensity={34}
          imgClassName="brightness-[0.72]"
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(9,7,11,0.78) 0%, rgba(9,7,11,0.28) 44%, rgba(9,7,11,0.92) 84%, #09070B 100%)',
          }}
        />
        {/* Sweeping warm anamorphic golden lens flare */}
        <div
          className="pointer-events-none absolute -inset-x-20 top-1/3 h-36 blur-3xl ws-cinema-beam"
          style={{
            backgroundImage:
              'linear-gradient(90deg, transparent, rgba(223,185,88,0.34), transparent)',
          }}
        />
        <AmbientParticleLayer theme="cinema-bokeh" dense />

        <CinemaPersonalizedBanner props={props} skin="cinema-pass" />

        <div className="relative z-20 px-6 sm:px-12 pb-14 pt-24 text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.36em] text-[#E8C675]">
            <Film className="w-3.5 h-3.5" />
            <span>{isHi ? 'अध्याय I · हमारी विवाह कथा' : 'CHAPTER I · A FILM OF FOREVER'}</span>
          </div>

          <Wedding3DText
            as="h1"
            text={`${groom} & ${bride}`}
            config={invitation.textStyle}
            templateSlug={props.template.slug}
            baseFontSizePx={58}
            className="font-semibold leading-[1.04]"
          />

          <RoyalOrnamentDivider variant="film-slate" color="#D4AF37" />

          <p className="text-xs sm:text-sm uppercase tracking-[0.28em] text-[#F2E4C8]/85">
            {dateParts.day} {dateParts.month} {dateParts.year} · {invitation.venueCity || invitation.weddingVenue}
          </p>
        </div>
      </section>

      {/* CHAPTER II — COUPLE INTRODUCTION (Chiaroscuro Dual Portraits) */}
      <section className="px-6 sm:px-12 py-16 bg-[#0B090E] border-t border-[#D4AF37]/18">
        <div className="max-w-4xl mx-auto space-y-10">
          <Reveal variant="fade-in-up" disabled={instantReveal} className="text-center max-w-2xl mx-auto space-y-4">
            <p className="text-[10px] uppercase tracking-[0.36em] text-[#D4AF37]">
              {isHi ? 'अध्याय II · वर एवं वधू' : 'CHAPTER II · STARRING'}
            </p>
            <p
              className="text-xl sm:text-3xl italic leading-relaxed text-[#FAF3E6]"
              style={{ fontFamily: displayFont }}
            >
              &ldquo;{invitationCopy}&rdquo;
            </p>
            {isBilingual && invitation.invitationMessageHi ? (
              <p className="text-xs sm:text-sm text-[#E8CFA0]/75 ws-font-hi">
                {invitation.invitationMessageHi}
              </p>
            ) : null}
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                role: isHi ? 'वर · नायक' : 'THE GROOM',
                name: groom,
                parents: invitation.groomParents,
                photo: invitation.groomPhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple,
              },
              {
                role: isHi ? 'वधू · नायिका' : 'THE BRIDE',
                name: bride,
                parents: invitation.brideParents,
                photo: invitation.bridePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple,
              },
            ].map((person, idx) => (
              <Reveal key={person.role} variant={idx === 0 ? 'slide-in-left' : 'slide-in-right'} disabled={instantReveal}>
                <div className="group relative rounded-3xl overflow-hidden border border-[#D4AF37]/35 shadow-2xl h-[390px] flex items-end">
                  <img
                    src={person.photo}
                    alt={person.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09070B] via-[#09070B]/35 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-7 space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.32em] text-[#E8C675]">{person.role}</p>
                    <h3 className="text-3xl sm:text-4xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                      {person.name}
                    </h3>
                    <p className="text-xs text-[#E8CFA0]/85">{person.parents}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER III — CINEMATIC "OUR STORY" TIMELINE (Full-Bleed Layered Photo Chapters) */}
      <section className="px-5 sm:px-10 py-16 bg-[#070509] border-t border-[#D4AF37]/18">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.36em] text-[#D4AF37]">
              {isHi ? 'अध्याय III · हमारी प्रेम कहानी' : 'CHAPTER III · OUR STORY'}
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold ws-gold-foil-text" style={{ fontFamily: displayFont }}>
              {isHi ? 'पहली मुलाकात से सात फेरों तक' : 'From First Glance To Forever'}
            </h2>
            <RoyalOrnamentDivider variant="film-slate" color="#D4AF37" />
          </div>

          <div className="space-y-10">
            {storyMilestones.map((m, idx) => {
              const reversed = idx % 2 === 1;
              const titleText = isHi && m.titleHi ? m.titleHi : m.title;
              const descText = isHi && m.descriptionHi ? m.descriptionHi : m.description;
              return (
                <Reveal key={m.id} variant="float-entrance" disabled={instantReveal}>
                  <div className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-0">
                    {/* Large Cinematic Photography Frame */}
                    <div
                      className={`md:col-span-7 overflow-hidden rounded-3xl border border-[#D4AF37]/30 shadow-[0_28px_70px_rgba(0,0,0,0.85)] ${
                        reversed ? 'md:col-start-6' : ''
                      }`}
                    >
                      <div className="relative aspect-[16/11] bg-[#141019]">
                        <img
                          src={m.photoUrl || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple}
                          alt={titleText}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#09070B]/70 via-transparent to-transparent" />
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-[#D4AF37]/50 text-[10px] font-bold uppercase tracking-[0.24em] text-[#FCEAC0]">
                          SCENE 0{idx + 1}
                        </span>
                      </div>
                    </div>

                    {/* Overlapping Dark-Glass Story Card */}
                    <div
                      className={`md:col-span-6 -mt-8 md:mt-0 mx-3 md:mx-0 relative z-10 rounded-2xl border border-[#D4AF37]/45 bg-[#120E17]/92 backdrop-blur-md p-6 sm:p-8 shadow-2xl space-y-2.5 ${
                        reversed ? 'md:col-start-1 md:row-start-1 md:-mr-12' : 'md:-ml-12'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D4AF37]">
                        {m.year}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                        {titleText}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#E8CFA0]/85 leading-relaxed">
                        {descText}
                      </p>
                      {isBilingual && m.descriptionHi ? (
                        <p className="text-xs text-[#D4AF37]/75 pt-2 border-t border-[#D4AF37]/20 ws-font-hi">
                          {m.descriptionHi}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* CHAPTER IV — THEATRICAL WEDDING EVENTS PROGRAMME */}
      <section className="px-6 sm:px-12 py-16 bg-[#0B090E] border-t border-[#D4AF37]/18">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[10px] uppercase tracking-[0.36em] text-[#D4AF37]">
              {isHi ? 'अध्याय IV · उत्सव के दृश्य' : 'CHAPTER IV · THE CELEBRATIONS'}
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold ws-gold-foil-text" style={{ fontFamily: displayFont }}>
              {isHi ? 'विवाह कार्यक्रम' : 'Wedding Acts'}
            </h2>
          </div>

          <div className="space-y-4">
            {visibleEvents.map((ev, idx) => (
              <Reveal key={ev.id} variant="fade-in-up" delayMs={idx * 70} disabled={instantReveal}>
                <div className="relative rounded-2xl border border-[#D4AF37]/32 bg-gradient-to-r from-[#15111B] via-[#110D16] to-[#15111B] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#D4AF37]/70 transition-colors">
                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37] font-semibold">
                      ACT 0{idx + 1} · {formatCinemaDate(ev.date, isHi)}
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
                      {ev.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#E8CFA0]/78 max-w-lg">{ev.description}</p>
                  </div>
                  <div className="sm:text-right shrink-0 space-y-1">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FCEAC0]">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{ev.time}</span>
                    </p>
                    <p className="text-xs text-[#E8CFA0]/80">{ev.venue}</p>
                    {ev.dressCode ? (
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]/85">
                        {ev.dressCode}
                      </p>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER V & VI — STARLIT MARQUEE COUNTDOWN + FULL-BLEED VENUE */}
      <section className="relative px-6 sm:px-12 py-16 overflow-hidden border-t border-[#D4AF37]/18">
        <ParallaxPhotoBackdrop
          src="/src/assets/images/wedding_midnight_ballroom_1795743004319.jpg"
          alt={invitation.weddingVenue}
          intensity={28}
        />
        <div className="absolute inset-0 bg-[#09070B]/82" />
        <AmbientParticleLayer theme="cinema-bokeh" />

        <div className="relative z-20 max-w-2xl mx-auto space-y-10 text-center">
          {showCountdown ? (
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.36em] text-[#D4AF37]">
                {isHi ? 'अध्याय V · शुभारंभ की घड़ी' : 'CHAPTER V · PREMIERE COUNTDOWN'}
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
                    className="rounded-2xl border border-[#D4AF37]/45 bg-[#0E0B12]/85 backdrop-blur-md py-5 px-2 shadow-2xl"
                  >
                    <p className="text-2xl sm:text-5xl font-semibold tabular-nums ws-gold-foil-text" style={{ fontFamily: displayFont }}>
                      {String(item.val).padStart(2, '0')}
                    </p>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#E8CFA0]/75 mt-1.5">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-3xl border border-[#D4AF37]/50 bg-[#0D0A10]/88 backdrop-blur-md p-7 sm:p-10 space-y-3 shadow-2xl">
            <MapPin className="w-6 h-6 mx-auto text-[#D4AF37]" />
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#D4AF37]">
              {isHi ? 'अध्याय VI · स्थान एवं दिशा' : 'CHAPTER VI · THE VENUE'}
            </p>
            <h3 className="text-2xl sm:text-4xl font-semibold text-[#FAF3E6]" style={{ fontFamily: displayFont }}>
              {invitation.weddingVenue}
            </h3>
            <p className="text-xs sm:text-sm text-[#E8CFA0]/85">
              {invitation.venueCity} · {longDate} · {invitation.weddingTime}
            </p>
            {invitation.venueDirections ? (
              <p className="text-xs text-[#F5EFE6]/70 max-w-md mx-auto">{invitation.venueDirections}</p>
            ) : null}
            {showMaps && safeMapHref ? (
              <div className="pt-2">
                <a
                  href={safeMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-bold uppercase tracking-[0.22em] text-[#09070B] shadow-xl min-h-[44px]"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #D9B056 100%)',
                  }}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isHi ? 'स्थान मानचित्र देखें' : 'Navigate To Venue'}</span>
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* CHAPTER VII — RSVP PASS */}
      <section className="px-5 sm:px-10 py-16 bg-[#0B090E] border-t border-[#D4AF37]/18">
        <div className="max-w-xl mx-auto">
          <CinemaRsvpAndWishes props={props} skin="cinema-pass" />
        </div>
      </section>

      {/* CHAPTER VIII — WIDESCREEN FILMSTRIP GALLERY */}
      {showGallery && invitation.galleryPhotos.length > 0 ? (
        <section className="px-5 sm:px-10 py-16 bg-[#070509] border-t border-[#D4AF37]/18">
          <div className="max-w-4xl mx-auto space-y-7">
            <div className="text-center space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.36em] text-[#D4AF37]">
                {isHi ? 'अध्याय VIII · स्मृति रील' : 'CHAPTER VIII · FILM STILLS'}
              </p>
              <h2 className="text-3xl sm:text-5xl font-semibold ws-gold-foil-text" style={{ fontFamily: displayFont }}>
                {isHi ? 'फ़ोटो गैलरी' : 'Captured Frames'}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {invitation.galleryPhotos.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onLightbox({ url: ph.url, caption: ph.caption || `${groom} & ${bride}` })}
                  className="group relative overflow-hidden rounded-2xl border border-[#D4AF37]/30 aspect-[4/3] cursor-pointer"
                >
                  <img
                    src={ph.url}
                    alt={ph.caption || `${groom} & ${bride}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                    <span className="text-[11px] text-[#FCEAC0] truncate">{ph.caption}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* CHAPTER IX — EMOTIONAL THANK YOU FINALE */}
      <section className="px-6 sm:px-12 pt-16 pb-8 bg-gradient-to-b from-[#0B090E] to-[#060508] border-t border-[#D4AF37]/20 text-center space-y-4">
        <Heart className="w-6 h-6 mx-auto text-[#D4AF37]" />
        <p className="text-[10px] uppercase tracking-[0.38em] text-[#D4AF37]">
          {isHi ? 'अध्याय IX · हार्दिक आभार' : 'CHAPTER IX · THANK YOU'}
        </p>
        <h2 className="text-4xl sm:text-6xl font-semibold italic ws-gold-foil-text" style={{ fontFamily: displayFont }}>
          {groom} &amp; {bride}
        </h2>
        <p className="text-xs sm:text-sm text-[#E8CFA0]/80 max-w-lg mx-auto leading-relaxed">
          {invitation.customMessage ||
            (isHi
              ? 'हमारे इस पावन सफर का हिस्सा बनने के लिए हृदय से धन्यवाद। आपका आशीर्वाद सदा हमारे साथ रहे।'
              : 'Thank you for being part of our story, our laughter, and our forever.')}
        </p>
        <RoyalOrnamentDivider variant="film-slate" color="#D4AF37" className="pt-2" />
      </section>

      <CinemaShareFooter props={props} skin="cinema-pass" />
    </div>
  );
}
