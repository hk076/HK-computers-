import React from 'react';
import { Calendar, Clock, Film, MapPin } from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingEvent,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import { INTERACTIVE_WEBSITE_MEDIA } from '../../data/interactiveTemplatesData.ts';
import { CURATED_CLOSING_BLESSINGS, CURATED_GANESH_VANDANA_SHLOKAS } from '../../data/indianCardPresets.ts';
import { Wedding3DText } from './Wedding3DText.tsx';
import { RoyalOrnamentDivider } from './Wedding3DCinemaEngine.tsx';

export type ExportCardLayout = 'portrait' | 'landscape' | 'square' | 'custom';
export type ExportCardScope = 'individual_card' | 'full_invitation';
export type ExportBookletPageNumber = 1 | 2 | 3 | 4;

export interface WeddingExportCardSurfaceProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  qrDataUrl?: string;
  personalizedGuest?: PublicPersonalizedGuest | null;
  layout?: ExportCardLayout;
  scope?: ExportCardScope;
  widthPx?: number;
  heightPx?: number;
  bookletPage?: ExportBookletPageNumber;
}

function formatExportDate(iso: string, isHi: boolean): string {
  if (!iso) return isHi ? 'तिथि शीघ्र घोषित' : 'Date To Be Announced';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getThemeVisuals(template: WeddingTemplate, invitation: WeddingInvitation) {
  const slug = template.slug;
  if (slug === 'royal-maroon-envelope') {
    return {
      skin: 'royal-maroon' as const,
      isDark: true,
      bg: '#2A0510',
      panelBg: 'rgba(250, 244, 232, 0.96)',
      panelInk: '#2B1117',
      ink: '#FAF3E6',
      muted: 'rgba(250, 243, 230, 0.82)',
      accent: invitation.themeColor || '#6A1228',
      gold: '#DFB958',
      backdrop: invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple,
      divider: 'baroque-crest' as const,
    };
  }
  if (slug === 'floral-ivory-luxury') {
    return {
      skin: 'floral-ivory' as const,
      isDark: false,
      bg: '#FAF5EE',
      panelBg: 'rgba(255, 252, 247, 0.92)',
      panelInk: '#2D2220',
      ink: '#2D2220',
      muted: '#6E5650',
      accent: invitation.themeColor || '#8B4A58',
      gold: '#C8A96E',
      backdrop: INTERACTIVE_WEBSITE_MEDIA.luxuryFloralPeonies,
      divider: 'botanical-sprig' as const,
    };
  }
  if (slug === 'royal-palace-wedding') {
    return {
      skin: 'royal-palace' as const,
      isDark: true,
      bg: '#061915',
      panelBg: 'rgba(8, 34, 28, 0.88)',
      panelInk: '#FAF3E6',
      ink: '#FAF3E6',
      muted: 'rgba(232, 207, 160, 0.85)',
      accent: invitation.themeColor || '#8B1A2B',
      gold: '#DFB958',
      backdrop: invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway,
      divider: 'palace-jharokha' as const,
    };
  }
  if (slug === 'modern-minimal-wedding') {
    return {
      skin: 'modern-minimal' as const,
      isDark: false,
      bg: '#F8F5F0',
      panelBg: '#FFFFFF',
      panelInk: '#171717',
      ink: '#171717',
      muted: '#6C645C',
      accent: invitation.themeColor || '#262422',
      gold: '#B89B6A',
      backdrop: invitation.couplePhoto || INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple,
      divider: 'editorial-rule' as const,
    };
  }
  if (slug === 'cinematic-story-wedding') {
    return {
      skin: 'cinematic-story' as const,
      isDark: true,
      bg: '#09070B',
      panelBg: 'rgba(16, 12, 20, 0.86)',
      panelInk: '#F5EFE6',
      ink: '#F5EFE6',
      muted: 'rgba(232, 207, 160, 0.82)',
      accent: invitation.themeColor || '#D4AF37',
      gold: '#D4AF37',
      backdrop:
        invitation.couplePhoto || '/src/assets/images/wedding_midnight_ballroom_1795743004319.jpg',
      divider: 'film-slate' as const,
    };
  }

  // Classic & Indian Heritage Templates
  const darkHex = (template.canvasColor || '#FDF7EC').replace('#', '');
  const r = parseInt(darkHex.slice(0, 2) || 'FD', 16);
  const g = parseInt(darkHex.slice(2, 4) || 'F7', 16);
  const b = parseInt(darkHex.slice(4, 6) || 'EC', 16);
  const isDark = 0.299 * r + 0.587 * g + 0.114 * b < 115;

  return {
    skin: 'heritage' as const,
    isDark,
    bg: template.canvasColor || '#FDF7EC',
    panelBg: isDark ? 'rgba(20, 12, 16, 0.82)' : 'rgba(255, 252, 246, 0.92)',
    panelInk: isDark ? '#FAF3E6' : template.textColor || '#2B1316',
    ink: isDark ? '#FAF3E6' : template.textColor || '#2B1316',
    muted: isDark ? 'rgba(250,243,230,0.8)' : 'rgba(43,19,22,0.74)',
    accent: invitation.themeColor || template.primaryColor || '#7B1120',
    gold: template.secondaryColor || '#C89B3C',
    backdrop: template.artworkUrl || invitation.couplePhoto || template.thumbnailUrl,
    divider: 'baroque-crest' as const,
  };
}

/**
 * Unified Print-Ready Wedding Design Surface.
 * Renders the EXACT SAME visual aesthetics, layered paper/velvet textures,
 * gold ornaments, photography, and 3D Typography Engine (`Wedding3DText staticMode`)
 * for Live Export Preview, High-DPI PNG Capture (1x/2x/3x), and Print-Ready PDF Export.
 */
export function WeddingExportCardSurface({
  invitation,
  template,
  qrDataUrl,
  personalizedGuest,
  layout = 'portrait',
  scope = 'individual_card',
  widthPx,
  heightPx,
  bookletPage,
}: WeddingExportCardSurfaceProps) {
  const theme = getThemeVisuals(template, invitation);
  const isHi = invitation.language === 'Hindi' || invitation.language === 'Hinglish';
  const groom = invitation.groomName || 'Aarav';
  const bride = invitation.brideName || 'Meera';
  const monogram = `${groom.trim().charAt(0).toUpperCase()} & ${bride.trim().charAt(0).toUpperCase()}`;
  const formattedDate = formatExportDate(invitation.weddingDate, isHi);
  const visibleEvents: WeddingEvent[] = [...(invitation.events || [])]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 6);

  const isLandscape = layout === 'landscape';
  const isSquare = layout === 'square';
  const isFullSheet = scope === 'full_invitation' && !bookletPage;

  // Logical CSS render dimensions (scaled cleanly by pixelRatio 1x / 2x / 3x during export)
  const renderW = widthPx || (isLandscape ? 1120 : isSquare ? 900 : 760);
  const renderH =
    heightPx ||
    (isFullSheet
      ? 1680
      : isLandscape
        ? 760
        : isSquare
          ? 900
          : 1080);

  const guestLine = personalizedGuest
    ? isHi
      ? `आदरणीय श्री ${personalizedGuest.displayName} जी${personalizedGuest.familyName ? ` (${personalizedGuest.familyName})` : ' एवं परिवार'}`
      : `Honoured Guest · ${personalizedGuest.displayName}${personalizedGuest.familyName ? ` & ${personalizedGuest.familyName}` : ' & Family'}`
    : invitation.guestAddressLine ||
      (isHi ? 'श्रीमान सपरिवार सादर आमंत्रित हैं' : 'Together With Their Families');

  const inviteMsg = isHi
    ? invitation.invitationMessageHi ||
      invitation.familyDetails?.familyInviteLine ||
      invitation.familyMessage ||
      'आप सपरिवार हमारे पावन विवाह उत्सव में सादर आमंत्रित हैं।'
    : invitation.invitationMessageEn ||
      invitation.familyMessage ||
      'Together with our families, we joyfully invite you to celebrate our wedding.';

  const coupleTitle = isHi ? `${groom} संग ${bride}` : `${groom} & ${bride}`;

  // Common Layered Background & Ornamental Luxury Frame
  const renderLuxuryBackdrop = () => (
    <>
      {theme.backdrop ? (
        <img
          src={theme.backdrop}
          alt=""
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
          style={{
            opacity:
              theme.skin === 'floral-ivory'
                ? 0.55
                : theme.skin === 'modern-minimal'
                  ? 0.14
                  : theme.skin === 'royal-palace'
                    ? 0.48
                    : theme.skin === 'cinematic-story'
                      ? 0.45
                      : 0.32,
          }}
        />
      ) : null}

      {/* Skin-specific atmospheric lighting & texture layer */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            theme.skin === 'royal-maroon'
              ? 'radial-gradient(ellipse at 50% 25%, rgba(132,20,48,0.45) 0%, rgba(42,5,16,0.92) 72%, rgba(24,2,9,0.98) 100%)'
              : theme.skin === 'floral-ivory'
                ? 'radial-gradient(circle at 50% 48%, rgba(252,248,242,0.88) 0%, rgba(250,245,238,0.72) 60%, rgba(235,214,210,0.45) 100%)'
                : theme.skin === 'royal-palace'
                  ? 'radial-gradient(circle at 50% 35%, rgba(223,185,88,0.22) 0%, rgba(6,25,21,0.82) 58%, rgba(4,16,13,0.97) 100%)'
                  : theme.skin === 'modern-minimal'
                    ? 'linear-gradient(145deg, rgba(255,255,255,0.94) 0%, rgba(244,238,230,0.92) 100%)'
                    : theme.skin === 'cinematic-story'
                      ? 'radial-gradient(ellipse at 50% 35%, rgba(212,175,55,0.18) 0%, rgba(9,7,11,0.82) 62%, rgba(6,5,8,0.98) 100%)'
                      : theme.isDark
                        ? `radial-gradient(circle at 50% 30%, ${theme.accent}44 0%, ${theme.bg}EE 75%)`
                        : `radial-gradient(circle at 50% 30%, rgba(255,252,246,0.9) 0%, ${theme.bg}EC 75%)`,
        }}
      />

      {/* Royal Palace Crimson Velvet Curtain Drapes */}
      {theme.skin === 'royal-palace' ? (
        <>
          <div
            className="pointer-events-none absolute top-0 left-0 w-24 h-72 opacity-85"
            style={{
              backgroundImage: 'linear-gradient(120deg, #6E0D1F 0%, #9E1B32 52%, transparent 92%)',
              borderBottomRightRadius: '100%',
            }}
          />
          <div
            className="pointer-events-none absolute top-0 right-0 w-24 h-72 opacity-85"
            style={{
              backgroundImage: 'linear-gradient(240deg, #6E0D1F 0%, #9E1B32 52%, transparent 92%)',
              borderBottomLeftRadius: '100%',
            }}
          />
        </>
      ) : null}

      {/* Double Ornamental Architectural Gold Frame */}
      <div
        className={`pointer-events-none absolute inset-4 border-2 ${
          theme.skin === 'modern-minimal'
            ? 'rounded-none'
            : theme.skin === 'royal-palace'
              ? 'rounded-t-[140px] rounded-b-2xl'
              : 'rounded-[24px]'
        }`}
        style={{
          borderColor: `${theme.gold}B5`,
          boxShadow: `inset 0 0 28px ${theme.gold}28`,
        }}
      >
        <div
          className={`absolute inset-2.5 border ${
            theme.skin === 'modern-minimal'
              ? 'rounded-none'
              : theme.skin === 'royal-palace'
                ? 'rounded-t-[130px] rounded-b-xl'
                : 'rounded-[16px]'
          }`}
          style={{ borderColor: `${theme.gold}58` }}
        />
      </div>
    </>
  );

  // ============================================================================
  // BOOKLET PAGE 2 — COUPLE & FAMILY LINEAGE
  // ============================================================================
  if (bookletPage === 2) {
    return (
      <div
        className="relative overflow-hidden flex flex-col justify-between p-12 select-none"
        style={{ width: `${renderW}px`, height: `${renderH}px`, backgroundColor: theme.bg, color: theme.ink }}
      >
        {renderLuxuryBackdrop()}
        <div className="relative z-10 flex flex-col justify-between h-full text-center py-4">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.34em] font-bold" style={{ color: theme.gold }}>
              {isHi ? '॥ स्नेहभरा विवाह निमंत्रण ॥' : 'WITH THE BLESSINGS OF OUR ELDERS'}
            </p>
            <Wedding3DText
              text={isHi ? 'वर एवं वधू परिचय' : 'The Groom & The Bride'}
              config={invitation.textStyle}
              templateSlug={template.slug}
              as="h2"
              baseFontSizePx={42}
              isHi={isHi}
              staticMode
            />
            <RoyalOrnamentDivider variant={theme.divider} color={theme.gold} />
            <p className="text-base leading-relaxed max-w-xl mx-auto px-4" style={{ color: theme.muted }}>
              {inviteMsg}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 my-4 px-6">
            {[
              {
                role: isHi ? 'चि. वर (THE GROOM)' : 'THE GROOM',
                name: groom,
                parents: invitation.familyDetails?.groomParents || invitation.groomParents,
                grandparents: invitation.familyDetails?.groomGrandparents,
                photo: invitation.groomPhoto,
              },
              {
                role: isHi ? 'सौ. कां. वधू (THE BRIDE)' : 'THE BRIDE',
                name: bride,
                parents: invitation.familyDetails?.brideParents || invitation.brideParents,
                grandparents: invitation.familyDetails?.brideGrandparents,
                photo: invitation.bridePhoto,
              },
            ].map((person) => (
              <div
                key={person.role}
                className={`p-6 border flex items-center gap-6 text-left shadow-xl ${
                  theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-3xl'
                }`}
                style={{
                  backgroundColor: theme.panelBg,
                  borderColor: `${theme.gold}80`,
                  color: theme.panelInk,
                }}
              >
                {person.photo ? (
                  <img
                    src={person.photo}
                    alt={person.name}
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    className="w-28 h-28 rounded-full object-cover border-2 shrink-0 shadow-md"
                    style={{ borderColor: theme.gold }}
                  />
                ) : null}
                <div className="space-y-1.5 min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.26em] font-bold" style={{ color: theme.gold }}>
                    {person.role}
                  </p>
                  <p className="text-3xl font-semibold" style={{ fontFamily: '"Playfair Display", "Rozha One", serif' }}>
                    {person.name}
                  </p>
                  <p className="text-sm opacity-85">{person.parents}</p>
                  {person.grandparents ? (
                    <p className="text-xs opacity-70">{person.grandparents}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs uppercase tracking-[0.26em]" style={{ color: theme.gold }}>
            {formattedDate} · {invitation.venueCity}
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // BOOKLET PAGE 3 — WEDDING CEREMONIES TIMELINE
  // ============================================================================
  if (bookletPage === 3) {
    return (
      <div
        className="relative overflow-hidden flex flex-col justify-between p-12 select-none"
        style={{ width: `${renderW}px`, height: `${renderH}px`, backgroundColor: theme.bg, color: theme.ink }}
      >
        {renderLuxuryBackdrop()}
        <div className="relative z-10 flex flex-col justify-between h-full py-4">
          <div className="text-center space-y-2">
            <p className="text-xs uppercase tracking-[0.34em] font-bold" style={{ color: theme.gold }}>
              {isHi ? '॥ मांगलिक कार्यक्रम सारणी ॥' : 'ROYAL CELEBRATION SCHEDULE'}
            </p>
            <Wedding3DText
              text={isHi ? 'वैवाहिक कार्यक्रम' : 'Wedding Ceremonies'}
              config={invitation.textStyle}
              templateSlug={template.slug}
              as="h2"
              baseFontSizePx={42}
              isHi={isHi}
              staticMode
            />
            <RoyalOrnamentDivider variant={theme.divider} color={theme.gold} />
          </div>

          <div
            className={`grid ${visibleEvents.length > 3 ? 'grid-cols-2' : 'grid-cols-1'} gap-4 px-4 my-auto`}
          >
            {visibleEvents.map((ev) => (
              <div
                key={ev.id}
                className={`p-5 border shadow-lg space-y-2 ${
                  theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-2xl'
                }`}
                style={{
                  backgroundColor: theme.panelBg,
                  borderColor: `${theme.gold}75`,
                  color: theme.panelInk,
                }}
              >
                <p className="text-lg font-bold leading-snug" style={{ color: theme.isDark && theme.skin === 'royal-palace' ? '#FCEAC0' : theme.accent }}>
                  {ev.name}
                </p>
                <p className="text-xs font-semibold flex items-center gap-1.5 opacity-85">
                  <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: theme.gold }} />
                  <span>{formatExportDate(ev.date, isHi)}</span>
                  {ev.time ? (
                    <>
                      <span>·</span>
                      <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: theme.gold }} />
                      <span>{ev.time}</span>
                    </>
                  ) : null}
                </p>
                <p className="text-xs flex items-start gap-1.5 opacity-80">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: theme.gold }} />
                  <span>{ev.venue || invitation.weddingVenue}</span>
                </p>
                {ev.description ? (
                  <p className="text-[11px] opacity-75 leading-relaxed">{ev.description}</p>
                ) : null}
              </div>
            ))}
          </div>

          <p className="text-center text-xs uppercase tracking-[0.26em]" style={{ color: theme.gold }}>
            {coupleTitle} · {invitation.venueCity}
          </p>
        </div>
      </div>
    );
  }

  // ============================================================================
  // BOOKLET PAGE 4 — FAMILY HOSTS, VENUE & QR CODE
  // ============================================================================
  if (bookletPage === 4) {
    const fam = invitation.familyDetails || {};
    const closing = invitation.closingBlessing || invitation.customMessage || CURATED_CLOSING_BLESSINGS[0];
    return (
      <div
        className="relative overflow-hidden flex flex-col justify-between p-12 select-none"
        style={{ width: `${renderW}px`, height: `${renderH}px`, backgroundColor: theme.bg, color: theme.ink }}
      >
        {renderLuxuryBackdrop()}
        <div className="relative z-10 flex flex-col justify-between h-full text-center py-4 px-4">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.34em] font-bold" style={{ color: theme.gold }}>
              {isHi ? '॥ स्वागतकर्ता एवं विवाह स्थल ॥' : 'VENUE & WARM HOSPITALITY'}
            </p>
            <Wedding3DText
              text={isHi ? 'विवाह स्थल एवं परिवार' : 'Venue & Family'}
              config={invitation.textStyle}
              templateSlug={template.slug}
              as="h2"
              baseFontSizePx={42}
              isHi={isHi}
              staticMode
            />
            <RoyalOrnamentDivider variant={theme.divider} color={theme.gold} />
          </div>

          <div
            className={`p-7 border shadow-xl space-y-4 ${
              theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-3xl'
            }`}
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `${theme.gold}80`,
              color: theme.panelInk,
            }}
          >
            <p className="text-xs uppercase tracking-[0.26em] font-bold" style={{ color: theme.gold }}>
              {isHi ? 'विवाह स्थल' : 'WEDDING VENUE'}
            </p>
            <p className="text-2xl font-bold">{invitation.weddingVenue}</p>
            <p className="text-base opacity-80">{invitation.venueCity}</p>
            <p className="text-sm font-semibold" style={{ color: theme.gold }}>
              {formattedDate} {invitation.weddingTime ? `· ${invitation.weddingTime}` : ''}
            </p>
            {invitation.venueDirections ? (
              <p className="text-xs opacity-75">{invitation.venueDirections}</p>
            ) : null}
            <div className="pt-3 border-t border-[#C8A252]/30 text-xs space-y-1 opacity-85">
              <p>
                <strong>{isHi ? 'विनीत:' : 'Hosted By:'}</strong>{' '}
                {fam.relativesVineet || `${invitation.groomParents} & ${invitation.brideParents}`}
              </p>
              {fam.contactPersons || invitation.whatsappNumber ? (
                <p>
                  <strong>{isHi ? 'संपर्क / RSVP:' : 'Family Desk:'}</strong>{' '}
                  {fam.contactPersons || invitation.whatsappNumber}
                </p>
              ) : null}
            </div>
          </div>

          <p className="text-sm italic max-w-lg mx-auto leading-relaxed" style={{ color: theme.muted }}>
            &ldquo;{closing}&rdquo;
          </p>

          <div className="flex flex-col items-center gap-2.5">
            {qrDataUrl ? (
              <div className="p-3 rounded-2xl bg-white border-2 shadow-xl" style={{ borderColor: theme.gold }}>
                <img src={qrDataUrl} alt="Invitation QR" className="w-32 h-32" />
              </div>
            ) : null}
            <p className="text-[11px] uppercase tracking-[0.22em]" style={{ color: theme.gold }}>
              {isHi ? 'Google Maps, गैलरी व ऑनलाइन RSVP के लिए स्कैन करें' : 'Scan For Google Maps, Gallery & Online RSVP'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // PRIMARY PRINT-READY INVITATION CARD (Portrait / Landscape / Square / Full Sheet / Cover Page 1)
  // ============================================================================
  const filmstripPhotos = (invitation.galleryPhotos || []).slice(0, 3);

  return (
    <div
      className="relative overflow-hidden flex flex-col justify-between select-none"
      style={{
        width: `${renderW}px`,
        height: `${renderH}px`,
        backgroundColor: theme.bg,
        color: theme.ink,
        padding: isLandscape ? '38px 46px' : '42px 44px',
      }}
    >
      {renderLuxuryBackdrop()}

      <div
        className={`relative z-10 flex h-full ${
          isLandscape ? 'flex-row items-center gap-9' : 'flex-col justify-between text-center'
        }`}
      >
        {/* LEFT / TOP VISUAL MEDALLION & COUPLE PORTRAIT */}
        <div
          className={
            isLandscape
              ? 'w-[42%] flex flex-col items-center justify-center space-y-4'
              : 'space-y-3'
          }
        >
          {/* Top Auspicious Blessing / Ganesh Vandana */}
          <div className="space-y-1">
            <p
              className="text-xs font-bold uppercase tracking-[0.3em]"
              style={{ color: theme.gold }}
            >
              {invitation.showGaneshVandana !== false && (theme.skin === 'royal-palace' || theme.skin === 'royal-maroon' || isHi)
                ? '॥ श्री गणेशाय नमः ॥'
                : template.blessingText || 'SHUBH VIVAH'}
            </p>
            {bookletPage === 1 && invitation.ganeshVandana ? (
              <p className="text-[11px] opacity-80 max-w-md mx-auto ws-font-hi">
                {invitation.ganeshVandana || CURATED_GANESH_VANDANA_SHLOKAS[0]}
              </p>
            ) : null}
          </div>

          {/* Sculpted Portrait / Wax Crest Focal Frame */}
          <div className="relative mx-auto flex flex-col items-center">
            <div
              className={`relative overflow-hidden border-2 shadow-[0_24px_54px_rgba(0,0,0,0.45)] ${
                theme.skin === 'royal-palace' || theme.skin === 'floral-ivory'
                  ? 'rounded-t-[160px] rounded-b-2xl'
                  : theme.skin === 'modern-minimal'
                    ? 'rounded-none'
                    : 'rounded-3xl'
              }`}
              style={{
                width: isLandscape ? '290px' : isSquare ? '240px' : '270px',
                height: isLandscape ? '360px' : isSquare ? '240px' : '300px',
                borderColor: theme.gold,
                padding: '6px',
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF',
              }}
            >
              <img
                src={invitation.couplePhoto || theme.backdrop}
                alt={coupleTitle}
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${
                  theme.skin === 'royal-palace' || theme.skin === 'floral-ivory'
                    ? 'rounded-t-[152px] rounded-b-xl'
                    : theme.skin === 'modern-minimal'
                      ? 'rounded-none'
                      : 'rounded-2xl'
                }`}
              />
            </div>

            {/* Signature Embossed Gold Wax Seal + Tassel (Royal Maroon) OR Monogram Ring (Minimal/Floral) */}
            <div
              className="-mt-7 relative z-20 w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-xl"
              style={{
                borderColor: '#FCEEC7',
                backgroundImage:
                  theme.skin === 'modern-minimal'
                    ? 'linear-gradient(135deg, #FFFFFF 0%, #F4EFE8 100%)'
                    : 'radial-gradient(circle at 32% 28%, #FFF7DC 0%, #E5C16A 42%, #9A6B1F 100%)',
                color: theme.skin === 'modern-minimal' ? '#171717' : '#3A0614',
              }}
            >
              <span className="text-xs font-bold tracking-wider">{monogram}</span>
            </div>
          </div>

          {/* Cinematic Story Signature 3-Frame Filmstrip */}
          {theme.skin === 'cinematic-story' && filmstripPhotos.length > 0 ? (
            <div className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#D4AF37]/50 bg-black/75">
              <Film className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              {filmstripPhotos.map((p) => (
                <img
                  key={p.id}
                  src={p.url}
                  alt=""
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  className="w-16 h-11 object-cover rounded border border-[#D4AF37]/45"
                />
              ))}
            </div>
          ) : null}
        </div>

        {/* RIGHT / BOTTOM TYPOGRAPHY, DATE, VENUE, EVENTS & QR */}
        <div
          className={
            isLandscape
              ? 'w-[58%] flex flex-col justify-between h-full py-2 text-center'
              : 'flex-1 flex flex-col justify-between pt-3 space-y-3'
          }
        >
          {/* Guest Plaque */}
          <div
            className={`mx-auto px-5 py-2 border text-xs font-semibold ${
              theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-full'
            }`}
            style={{
              backgroundColor: theme.isDark ? 'rgba(223,185,88,0.14)' : 'rgba(139,74,88,0.08)',
              borderColor: `${theme.gold}80`,
              color: theme.isDark ? '#FCEAC0' : theme.accent,
            }}
          >
            {guestLine}
          </div>

          {/* 3D STYLED COUPLE NAMES (Matches Live Website Preview 1:1!) */}
          <div className="space-y-2 py-1">
            <p className="text-[11px] uppercase tracking-[0.32em] font-semibold" style={{ color: theme.gold }}>
              {invitation.weddingTitle || (isHi ? 'शुभ विवाह निमंत्रण' : 'WEDDING INVITATION')}
            </p>
            <Wedding3DText
              text={coupleTitle}
              config={invitation.textStyle}
              templateSlug={template.slug}
              as="h1"
              baseFontSizePx={isLandscape ? 50 : isSquare ? 46 : 54}
              isHi={isHi}
              staticMode
              className="font-semibold"
            />
            <RoyalOrnamentDivider variant={theme.divider} color={theme.gold} />
            <p className="text-sm leading-relaxed max-w-xl mx-auto px-2" style={{ color: theme.muted }}>
              {inviteMsg}
            </p>
          </div>

          {/* Date & Venue Luxury Plaque */}
          <div
            className={`p-5 border shadow-lg space-y-1.5 ${
              theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-2xl'
            }`}
            style={{
              backgroundColor: theme.panelBg,
              borderColor: `${theme.gold}80`,
              color: theme.panelInk,
            }}
          >
            <p
              className="text-base font-bold"
              style={{ color: theme.isDark && theme.skin === 'royal-palace' ? '#FCEAC0' : theme.accent }}
            >
              {formattedDate}
              {invitation.weddingTime ? ` · ${invitation.weddingTime}` : ''}
            </p>
            <p className="text-sm font-semibold">
              {invitation.weddingVenue}
              {invitation.venueCity ? `, ${invitation.venueCity}` : ''}
            </p>
            <p className="text-xs opacity-75">
              {invitation.groomParents} &amp; {invitation.brideParents}
            </p>
          </div>

          {/* Full Invitation Sheet Extra Schedule Section */}
          {isFullSheet && visibleEvents.length > 0 ? (
            <div className="space-y-2.5 pt-2">
              <p className="text-[11px] uppercase tracking-[0.28em] font-bold" style={{ color: theme.gold }}>
                {isHi ? 'मांगलिक कार्यक्रम' : 'WEDDING CELEBRATIONS'}
              </p>
              <div className="grid grid-cols-2 gap-3 text-left">
                {visibleEvents.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3.5 border ${
                      theme.skin === 'modern-minimal' ? 'rounded-none' : 'rounded-xl'
                    }`}
                    style={{
                      backgroundColor: theme.panelBg,
                      borderColor: `${theme.gold}60`,
                      color: theme.panelInk,
                    }}
                  >
                    <p className="text-xs font-bold truncate" style={{ color: theme.accent }}>
                      {ev.name}
                    </p>
                    <p className="text-[11px] opacity-80 mt-0.5">
                      {formatExportDate(ev.date, isHi)} {ev.time ? `· ${ev.time}` : ''}
                    </p>
                    <p className="text-[10px] opacity-70 truncate">{ev.venue || invitation.weddingVenue}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Bottom QR + Studio Signature Strip */}
          <div className="flex items-center justify-between gap-4 pt-2 border-t" style={{ borderColor: `${theme.gold}40` }}>
            <div className="text-left space-y-0.5">
              <p className="text-xs font-bold" style={{ color: theme.gold }}>
                {isHi ? 'डिजिटल विवाह पत्रिका · Google Maps & RSVP' : 'Scan For Maps, Gallery & RSVP'}
              </p>
              <p className="text-[11px] opacity-75">
                {invitation.whatsappNumber ? `RSVP Desk: ${invitation.whatsappNumber}` : template.name}
              </p>
              <p className="text-[10px] uppercase tracking-[0.18em] opacity-55">
                HK COMPUTERS Digital Wedding Studio
              </p>
            </div>
            {qrDataUrl ? (
              <div className="p-1.5 rounded-xl bg-white border shrink-0 shadow" style={{ borderColor: theme.gold }}>
                <img src={qrDataUrl} alt="QR" className="w-16 h-16" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
