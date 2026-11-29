import React from 'react';
import type {
  WeddingCardBorderStyle,
  WeddingCardPage,
  WeddingCardPaperTexture,
  WeddingEvent,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  HINDI_EVENT_ICON_OPTIONS,
  HINDI_HEADING_TYPOGRAPHY_PRESETS,
  INDIAN_LOCAL_CARD_MEDIA,
  getIndianLocalCardDesign,
} from '../../data/indianLocalCardTemplates.ts';
import { DEFAULT_INDIAN_FAMILY_DETAILS } from '../../data/indianCardPresets.ts';
import { Wedding3DText } from './Wedding3DText.tsx';

export interface AuthenticIndianCardPageProps {
  page: WeddingCardPage;
  pageIndex: number;
  totalPages: number;
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  events: WeddingEvent[];
  qrDataUrl?: string;
  staticExportMode?: boolean;
  /** Compact density used in mini-previews */
  compact?: boolean;
}

function formatHindiFriendlyDate(iso: string): string {
  if (!iso) return 'शुभ तिथि';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('hi-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getEventSymbol(evt: WeddingEvent): string {
  if (evt.icon) {
    const match = HINDI_EVENT_ICON_OPTIONS.find((opt) => opt.id === evt.icon);
    if (match) return match.symbol;
  }
  const lower = evt.name.toLowerCase();
  if (lower.includes('गणेश') || lower.includes('ganesh')) return 'ॐ';
  if (lower.includes('माता') || lower.includes('mata')) return '🪔';
  if (lower.includes('मंडप') || lower.includes('mandap')) return '🏛';
  if (lower.includes('हल्दी') || lower.includes('haldi')) return '🌼';
  if (lower.includes('मेहंदी') || lower.includes('mehendi') || lower.includes('mehndi')) return '🌿';
  if (lower.includes('संगीत') || lower.includes('sangeet')) return '🎶';
  if (lower.includes('बारात') || lower.includes('baraat')) return '🎺';
  if (lower.includes('प्रीतिभोज') || lower.includes('preetibhoj') || lower.includes('reception')) return '🍽';
  if (lower.includes('विदाई') || lower.includes('vidai')) return '🌸';
  return '🔥';
}

function getPaperTextureStyle(
  texture: WeddingCardPaperTexture,
  baseBg: string,
  fallbackGradient: string
): React.CSSProperties {
  switch (texture) {
    case 'obsidian_velvet':
      return {
        backgroundColor: baseBg || '#0D0B0C',
        backgroundImage: `radial-gradient(circle at 50% 18%, rgba(110, 22, 42, 0.42) 0%, rgba(13, 11, 12, 0.94) 64%), repeating-linear-gradient(45deg, rgba(216,176,88,0.03) 0px, rgba(216,176,88,0.03) 2px, transparent 2px, transparent 14px)`,
      };
    case 'maroon_brocade':
      return {
        backgroundColor: baseBg || '#5C0D1D',
        backgroundImage: `radial-gradient(circle at 50% 30%, rgba(145, 24, 48, 0.72) 0%, ${baseBg || '#5C0D1D'} 72%), repeating-linear-gradient(135deg, rgba(232,194,104,0.045) 0px, rgba(232,194,104,0.045) 2px, transparent 2px, transparent 16px)`,
      };
    case 'vermilion_silk':
      return {
        backgroundColor: baseBg || '#991119',
        backgroundImage: `radial-gradient(circle at 50% 22%, rgba(206, 30, 40, 0.55) 0%, ${baseBg || '#991119'} 72%), repeating-linear-gradient(0deg, rgba(255,220,140,0.03) 0px, rgba(255,220,140,0.03) 1px, transparent 1px, transparent 12px)`,
      };
    case 'handmade_cream':
      return {
        backgroundColor: baseBg || '#F9F3E4',
        backgroundImage: `radial-gradient(circle at 50% 0%, rgba(255,252,244,0.95) 0%, ${baseBg || '#F5ECD7'} 100%), repeating-linear-gradient(90deg, rgba(168,124,48,0.025) 0px, rgba(168,124,48,0.025) 1px, transparent 1px, transparent 10px)`,
      };
    case 'ivory_linen':
      return {
        backgroundColor: baseBg || '#FAF5EC',
        backgroundImage: `linear-gradient(165deg, #FDFBF6 0%, ${baseBg || '#F4E9D8'} 100%), repeating-linear-gradient(45deg, rgba(181,91,109,0.025) 0px, rgba(181,91,109,0.025) 1px, transparent 1px, transparent 14px)`,
      };
    case 'press_cotton':
      return {
        backgroundColor: baseBg || '#FBF3DF',
        backgroundImage: `linear-gradient(180deg, #FDF8EA 0%, ${baseBg || '#F6E8CA'} 100%), radial-gradient(circle at 50% 50%, rgba(197,139,39,0.06) 0%, transparent 72%)`,
      };
    case 'royal_parchment':
    default:
      return {
        backgroundColor: baseBg,
        backgroundImage: fallbackGradient,
      };
  }
}

function CornerFiligreeSvg({
  color,
  secondaryColor,
  variant,
  position,
}: {
  color: string;
  secondaryColor: string;
  variant: WeddingCardBorderStyle;
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotate =
    position === 'tl'
      ? '0deg'
      : position === 'tr'
        ? '90deg'
        : position === 'br'
          ? '180deg'
          : '270deg';
  const posClass =
    position === 'tl'
      ? 'top-2.5 left-2.5'
      : position === 'tr'
        ? 'top-2.5 right-2.5'
        : position === 'bl'
          ? 'bottom-2.5 left-2.5'
          : 'bottom-2.5 right-2.5';

  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute ${posClass} w-11 h-11 sm:w-14 sm:h-14`}
      style={{ transform: `rotate(${rotate})` }}
      aria-hidden="true"
    >
      {variant === 'floral_botanical' ? (
        <g fill="none" stroke={color} strokeWidth="1.4">
          <path d="M4 54 C4 24, 24 4, 54 4" strokeOpacity="0.9" />
          <path d="M10 44 C12 24, 24 12, 44 10" stroke={secondaryColor} strokeWidth="1.1" />
          <circle cx="16" cy="16" r="6" fill={color} fillOpacity="0.2" stroke={color} />
          <circle cx="16" cy="16" r="2.5" fill={secondaryColor} stroke="none" />
          <path d="M24 10 Q32 4 36 12 Q28 16 24 10 Z" fill={color} fillOpacity="0.28" />
          <path d="M10 24 Q4 32 12 36 Q16 28 10 24 Z" fill={color} fillOpacity="0.28" />
        </g>
      ) : variant === 'lotus_embossed' ? (
        <g fill="none" stroke={color} strokeWidth="1.35">
          <circle cx="18" cy="18" r="12" strokeOpacity="0.8" />
          <circle cx="18" cy="18" r="9" stroke={secondaryColor} strokeDasharray="2 2" />
          <path
            d="M18 10 C21 14, 21 20, 18 24 C15 20, 15 14, 18 10 Z M10 18 C14 15, 20 15, 24 18 C20 21, 14 21, 10 18 Z"
            fill={color}
            fillOpacity="0.22"
          />
          <path d="M32 6 H58 M6 32 V58" strokeOpacity="0.7" />
        </g>
      ) : variant === 'printing_press_double' ? (
        <g fill="none" stroke={color} strokeWidth="1.6">
          <path d="M4 4 H56 M4 4 V56" />
          <path d="M9 9 H48 M9 9 V48" stroke={secondaryColor} strokeWidth="1.1" />
          <rect x="4" y="4" width="12" height="12" fill={color} fillOpacity="0.16" />
          <path d="M10 6 V14 M6 10 H14" stroke={color} strokeWidth="1.3" />
          <circle cx="24" cy="9" r="2" fill={secondaryColor} stroke="none" />
          <circle cx="9" cy="24" r="2" fill={secondaryColor} stroke="none" />
        </g>
      ) : variant === 'mandap_temple' || variant === 'mughal_jharokha' ? (
        <g fill="none" stroke={color} strokeWidth="1.45">
          <path d="M4 58 V16 Q4 4 16 4 H58" />
          <path d="M10 52 V20 Q10 10 20 10 H52" stroke={secondaryColor} strokeWidth="1" />
          <path d="M14 14 Q26 14 26 26 Q14 26 14 14 Z" fill={color} fillOpacity="0.22" />
          <circle cx="20" cy="20" r="2.4" fill={color} stroke="none" />
          <path d="M32 4 Q36 12 44 10" stroke={color} strokeWidth="1.1" />
          <path d="M4 32 Q12 36 10 44" stroke={color} strokeWidth="1.1" />
        </g>
      ) : (
        <g fill="none" stroke={color} strokeWidth="1.5">
          <path d="M4 56 V4 H56" />
          <path d="M9 50 V9 H50" stroke={secondaryColor} strokeWidth="1" />
          <path d="M14 14 L26 14 L20 20 L14 26 Z" fill={color} fillOpacity="0.28" />
          <circle cx="14" cy="14" r="2.2" fill={color} stroke="none" />
          <path d="M30 9 C36 9, 38 14, 44 14 M9 30 C9 36, 14 38, 14 44" strokeOpacity="0.85" />
        </g>
      )}
    </svg>
  );
}

function GaneshSacredEmblem({ color, accent, size = 56 }: { color: string; accent: string; size?: number }) {
  return (
    <div
      className="mx-auto inline-flex items-center justify-center rounded-full border-2 shadow-sm"
      style={{
        width: size,
        height: size,
        borderColor: accent,
        background: `radial-gradient(circle, ${accent}28 0%, transparent 72%)`,
      }}
    >
      <svg viewBox="0 0 64 64" className="w-[72%] h-[72%]" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="3 2" />
        <path
          d="M32 10 L36 16 H28 Z"
          fill={accent}
        />
        <path
          d="M23 23 C23 17, 41 17, 41 23 C41 28, 36 30, 35 34 C34 39, 39 41, 41 39 C42 43, 36 47, 31 44 C27 42, 28 36, 29 33 C25 32, 21 29, 23 23 Z"
          fill={color}
          fillOpacity="0.92"
        />
        <path d="M19 24 C15 24, 15 33, 21 33" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M45 24 C49 24, 49 33, 43 33" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="32" cy="21" r="1.6" fill={accent} />
        <path d="M22 50 Q32 54 42 50" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function OrnamentalDivider({ color }: { color: string }) {
  return (
    <div className="flex items-center justify-center gap-2 my-2" aria-hidden="true">
      <span className="h-[1px] w-10 sm:w-14 opacity-70" style={{ backgroundColor: color }} />
      <svg viewBox="0 0 36 16" className="w-8 h-3.5 shrink-0">
        <path d="M2 8 L10 3 L18 8 L10 13 Z" fill="none" stroke={color} strokeWidth="1.2" />
        <path d="M18 8 L26 3 L34 8 L26 13 Z" fill="none" stroke={color} strokeWidth="1.2" />
        <circle cx="18" cy="8" r="2.6" fill={color} />
      </svg>
      <span className="h-[1px] w-10 sm:w-14 opacity-70" style={{ backgroundColor: color }} />
    </div>
  );
}

/**
 * Shared Pure Physical Printed Indian Wedding Card Page Renderer.
 * Renders identically inside:
 * 1) The interactive 3D Card Stage (Digital Mode & Print Card Mode)
 * 2) The Multi-Page Editor live mini-preview
 * 3) The High-Resolution PNG Export & Multi-Page Print-Ready PDF Export!
 */
export function AuthenticIndianCardPage({
  page,
  pageIndex,
  totalPages,
  invitation,
  template,
  events,
  qrDataUrl,
  staticExportMode = false,
  compact = false,
}: AuthenticIndianCardPageProps) {
  const spec = getIndianLocalCardDesign(template.slug);
  const borderStyle: WeddingCardBorderStyle =
    page.borderStyle || invitation.cardBorderStyle || spec.borderStyle;
  const paperTexture: WeddingCardPaperTexture =
    page.paperTexture || invitation.cardPaperTexture || spec.paperTexture;

  const isInnerLightBookletPage =
    template.slug === 'local-multipage-royal-booklet' &&
    page.type !== 'cover' &&
    page.type !== 'closing';

  const bgColor =
    page.backgroundColor ||
    (isInnerLightBookletPage ? '#FCF5E5' : spec.cardBg);
  const textColor =
    page.textColor ||
    (isInnerLightBookletPage ? '#3A1118' : spec.textPrimary);
  const accentColor = page.accentColor || spec.accentGold;
  const borderColor = isInnerLightBookletPage ? '#B8872C' : spec.borderColor;
  const secondaryBorder = isInnerLightBookletPage ? '#8B1E2E' : spec.secondaryBorderColor;

  const isLightSurface =
    !spec.isDark ||
    isInnerLightBookletPage ||
    bgColor.toLowerCase().startsWith('#f') ||
    bgColor.toLowerCase().startsWith('#e') ||
    bgColor.toLowerCase().startsWith('#fff');

  const mutedText = isLightSurface ? 'rgba(65, 32, 24, 0.78)' : 'rgba(247, 231, 196, 0.80)';
  const panelBg = isLightSurface ? 'rgba(255, 255, 255, 0.62)' : 'rgba(255, 248, 228, 0.06)';
  const panelBorder = isLightSurface ? `${borderColor}48` : `${accentColor}48`;

  const headingPreset =
    HINDI_HEADING_TYPOGRAPHY_PRESETS.find((p) => p.id === invitation.hindiHeadingPreset) ||
    HINDI_HEADING_TYPOGRAPHY_PRESETS.find((p) => p.id === spec.defaultHeadingPreset) ||
    HINDI_HEADING_TYPOGRAPHY_PRESETS[0];

  const hiHeadingFont = page.fontFamilyHi || spec.fontHiHeading;
  const hiBodyFont = spec.fontHiBody;
  const enHeadingFont = page.fontFamilyEn || spec.fontEnHeading;

  const family = invitation.familyDetails || DEFAULT_INDIAN_FAMILY_DETAILS;

  // Full-bleed edge-to-edge card artwork ONLY for edge-to-edge artworks (no wooden table background)
  const useFullBleedCoverArt =
    page.type === 'cover' &&
    (template.slug === 'local-maroon-floral' ||
      template.slug === 'local-red-gold-traditional' ||
      template.slug === 'local-royal-palace-mandap');

  const coverArtSrc =
    page.imageUrl ||
    (template.slug === 'local-maroon-floral'
      ? INDIAN_LOCAL_CARD_MEDIA.maroonFloralCover
      : template.slug === 'local-red-gold-traditional'
        ? INDIAN_LOCAL_CARD_MEDIA.redMandapCover
        : template.slug === 'local-royal-palace-mandap'
          ? INDIAN_LOCAL_CARD_MEDIA.palaceMandapArch
          : spec.coverArtworkUrl);

  const paperStyle = getPaperTextureStyle(paperTexture, bgColor, spec.cardBgGradient);

  const padClass = compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8';

  const renderCoverBody = () => {
    // Variant A: Royal Palace & Mandap (Lower framed gold/maroon text cartouche over palace archway artwork!)
    if (template.slug === 'local-royal-palace-mandap') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center">
          <div className="pt-1">
            <span
              className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wider border backdrop-blur-sm"
              style={{
                backgroundColor: 'rgba(42, 7, 16, 0.78)',
                borderColor: `${accentColor}99`,
                color: accentColor,
                fontFamily: hiBodyFont,
              }}
            >
              {page.subtitle || '॥ श्री गणेशाय नमः ॥'}
            </span>
          </div>

          <div
            className="mt-auto rounded-2xl border-2 px-4 py-4 sm:px-6 sm:py-5 space-y-2 shadow-xl"
            style={{
              backgroundColor: 'rgba(46, 6, 17, 0.90)',
              borderColor: accentColor,
            }}
          >
            <p
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: accentColor, fontFamily: enHeadingFont }}
            >
              {headingPreset.english} · ROYAL PALACE INVITATION
            </p>
            <Wedding3DText
              as="h1"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={page.heading || headingPreset.hindi}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-2xl font-bold' : 'text-3xl sm:text-4xl font-bold'}
            />
            <OrnamentalDivider color={accentColor} />
            <Wedding3DText
              as="h2"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={`${invitation.groomName}  संग  ${invitation.brideName}`}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-lg font-bold' : 'text-xl sm:text-2xl font-bold'}
            />
            <p className="text-xs sm:text-sm font-medium" style={{ color: '#FBE8C2', fontFamily: hiBodyFont }}>
              {formatHindiFriendlyDate(invitation.weddingDate)} · {invitation.weddingTime}
            </p>
            <p className="text-[11px] opacity-90" style={{ color: accentColor, fontFamily: hiBodyFont }}>
              {invitation.weddingVenue}
            </p>
          </div>
        </div>
      );
    }

    // Variant B: Traditional Hindi Typography Showcase (Template 09 — Calligraphic Devanagari Hero)
    if (template.slug === 'local-hindi-typography-card') {
      return (
        <div className="relative z-10 flex flex-col items-center justify-between h-full text-center py-2">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-semibold tracking-wider" style={{ color: accentColor, fontFamily: hiBodyFont }}>
              {page.subtitle || headingPreset.subline}
            </p>
            <div className="flex items-center justify-center gap-2 text-[10px] tracking-[0.28em] uppercase opacity-75" style={{ color: accentColor }}>
              <span>शुभम्</span>
              <span>•</span>
              <span>लाभम्</span>
              <span>•</span>
              <span>मंगलम्</span>
            </div>
          </div>

          <div className="my-auto space-y-3 py-2 w-full">
            <div
              className="inline-block px-4 py-1 border-y text-[11px] tracking-[0.25em] uppercase"
              style={{ borderColor: `${accentColor}88`, color: accentColor }}
            >
              पावन परिणय निमंत्रण
            </div>
            <Wedding3DText
              as="h1"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={page.heading || headingPreset.hindi}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-4xl font-bold leading-tight' : 'text-5xl sm:text-6xl font-bold leading-tight'}
            />
            <OrnamentalDivider color={accentColor} />
            <div className="space-y-1.5 pt-1">
              <p
                className={compact ? 'text-xl font-bold' : 'text-2xl sm:text-3xl font-bold'}
                style={{ color: textColor, fontFamily: hiHeadingFont }}
              >
                {invitation.groomName}
              </p>
              <p className="text-sm sm:text-base italic font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                — परिणय सूत्र —
              </p>
              <p
                className={compact ? 'text-xl font-bold' : 'text-2xl sm:text-3xl font-bold'}
                style={{ color: textColor, fontFamily: hiHeadingFont }}
              >
                {invitation.brideName}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
              <span>हल्दी</span>
              <span>·</span>
              <span>मेहंदी</span>
              <span>·</span>
              <span>बारात</span>
              <span>·</span>
              <span>विवाह</span>
              <span>·</span>
              <span>प्रीतिभोज</span>
            </div>
          </div>

          <div className="w-full border-t pt-3 space-y-1" style={{ borderColor: `${accentColor}55` }}>
            <p className="text-xs sm:text-sm font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
              {formatHindiFriendlyDate(invitation.weddingDate)} · {invitation.weddingTime}
            </p>
            <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
              {invitation.weddingVenue}, {invitation.venueCity}
            </p>
          </div>
        </div>
      );
    }

    // Variant C: Local Printing Press Style (Template 05 — Structured Authentic Local Shop Patrika Cover)
    if (template.slug === 'local-printing-press') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center py-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold px-2" style={{ color: borderColor, fontFamily: hiBodyFont }}>
              <span>॥ श्री गणेशाय नमः ॥</span>
              <span>॥ श्री महाकालेश्वराय नमः ॥</span>
            </div>
            <div className="border-y-2 py-1.5 my-1" style={{ borderColor: secondaryBorder }}>
              <p className="text-[11px] font-semibold tracking-wide" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                विघ्न हरण मंगल करण, श्री गणपति महाराज · प्रथम निमंत्रण आपको, पूर्ण कीजिये काज
              </p>
            </div>
          </div>

          <div className="my-auto space-y-2.5 py-2">
            <GaneshSacredEmblem color={borderColor} accent={secondaryBorder} size={compact ? 46 : 56} />
            <Wedding3DText
              as="h1"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={page.heading || 'शुभ विवाह पत्रिका'}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-2xl font-bold' : 'text-3xl sm:text-4xl font-bold'}
            />
            <div
              className="mx-auto max-w-[92%] rounded-lg border-2 px-4 py-3 space-y-1.5"
              style={{ borderColor: borderColor, backgroundColor: 'rgba(158, 27, 27, 0.05)' }}
            >
              <p className={compact ? 'text-lg font-bold' : 'text-2xl font-bold'} style={{ color: borderColor, fontFamily: hiHeadingFont }}>
                {invitation.groomName}
              </p>
              <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                (सुपुत्र: {invitation.groomParents})
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: borderColor, color: '#FFF7E4' }}>
                संग · परिणय
              </div>
              <p className={compact ? 'text-lg font-bold' : 'text-2xl font-bold'} style={{ color: borderColor, fontFamily: hiHeadingFont }}>
                {invitation.brideName}
              </p>
              <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                (सुपुत्री: {invitation.brideParents})
              </p>
            </div>
          </div>

          <div className="space-y-1 border-t-2 pt-2.5" style={{ borderColor: secondaryBorder }}>
            <p className="text-xs sm:text-sm font-bold" style={{ color: borderColor, fontFamily: hiBodyFont }}>
              शुभ दिनांक: {formatHindiFriendlyDate(invitation.weddingDate)} · {invitation.weddingTime}
            </p>
            <p className="text-[11px] font-medium" style={{ color: mutedText, fontFamily: hiBodyFont }}>
              स्थल: {invitation.weddingVenue}, {invitation.venueCity}
            </p>
            <p className="text-[10px] pt-1 border-t border-dashed" style={{ borderColor: `${borderColor}55`, color: mutedText, fontFamily: hiBodyFont }}>
              प्रतिष्ठा में: {invitation.guestAddressLine || 'श्रीमान ________________ जी एवं परिवार'}
            </p>
          </div>
        </div>
      );
    }

    // Variant D: Full-bleed Art Framed Cards (Maroon Floral & Red Gold Mandap) OR Classic Medallion Royal Cover (Black Gold, Cream Gold, 12-Page Booklet, Cream Floral, Custom Family)
    return (
      <div className="relative z-10 flex flex-col justify-between h-full text-center">
        <div className="space-y-1.5">
          <p
            className="text-xs sm:text-sm font-semibold tracking-wider"
            style={{ color: accentColor, fontFamily: hiBodyFont }}
          >
            {page.subtitle || '॥ श्री गणेशाय नमः ॥'}
          </p>
          {!useFullBleedCoverArt && (
            <div className="pt-1">
              {spec.coverArtworkMode === 'medallion_top' && coverArtSrc && template.slug !== 'local-cream-floral-family' ? (
                <div
                  className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 shadow-md"
                  style={{ borderColor: accentColor }}
                >
                  <img
                    src={coverArtSrc}
                    alt="Shree Ganesh Sacred Art"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <GaneshSacredEmblem
                  color={isLightSurface ? borderColor : accentColor}
                  accent={accentColor}
                  size={compact ? 46 : 58}
                />
              )}
            </div>
          )}
        </div>

        {/* Center text panel (frosted backdrop over full-bleed artwork to guarantee 100% WCAG contrast!) */}
        <div
          className={`my-auto space-y-2.5 ${useFullBleedCoverArt ? 'rounded-2xl border px-4 py-4 sm:px-6 sm:py-5 backdrop-blur-[2px]' : 'px-2 py-2'}`}
          style={
            useFullBleedCoverArt
              ? {
                  backgroundColor:
                    template.slug === 'local-maroon-floral'
                      ? 'rgba(72, 10, 23, 0.80)'
                      : 'rgba(130, 12, 19, 0.80)',
                  borderColor: `${accentColor}88`,
                }
              : undefined
          }
        >
          <p
            className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] font-semibold"
            style={{ color: accentColor, fontFamily: enHeadingFont }}
          >
            {template.slug === 'local-multipage-royal-booklet'
              ? '12-PAGE ROYAL WEDDING BOOKLET'
              : headingPreset.english}
          </p>
          <Wedding3DText
            as="h1"
            config={invitation.textStyle}
            templateSlug={template.slug}
            text={page.heading || headingPreset.hindi}
            isHi
            staticMode={staticExportMode}
            className={compact ? 'text-2xl font-bold' : 'text-3xl sm:text-4xl font-bold'}
          />
          <OrnamentalDivider color={accentColor} />
          <div className="space-y-1">
            <Wedding3DText
              as="h2"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={invitation.groomName}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-xl font-bold' : 'text-2xl sm:text-3xl font-bold'}
            />
            <p
              className="text-xs sm:text-sm font-semibold tracking-widest"
              style={{ color: accentColor, fontFamily: hiBodyFont }}
            >
              ✦ संग ✦
            </p>
            <Wedding3DText
              as="h2"
              config={invitation.textStyle}
              templateSlug={template.slug}
              text={invitation.brideName}
              isHi
              staticMode={staticExportMode}
              className={compact ? 'text-xl font-bold' : 'text-2xl sm:text-3xl font-bold'}
            />
          </div>
          {invitation.familyMessage && !compact ? (
            <p
              className="text-[11px] sm:text-xs leading-relaxed max-w-sm mx-auto pt-1"
              style={{ color: mutedText, fontFamily: hiBodyFont }}
            >
              {invitation.invitationMessageHi || invitation.familyMessage}
            </p>
          ) : null}
        </div>

        <div
          className={`pt-2.5 border-t space-y-1 ${useFullBleedCoverArt ? 'rounded-xl px-3 py-2' : ''}`}
          style={{
            borderColor: `${accentColor}55`,
            backgroundColor: useFullBleedCoverArt ? 'rgba(40, 5, 12, 0.72)' : undefined,
          }}
        >
          <p className="text-xs sm:text-sm font-bold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
            {formatHindiFriendlyDate(invitation.weddingDate)} · {invitation.weddingTime}
          </p>
          <p className="text-[11px]" style={{ color: isLightSurface ? mutedText : '#F7E7C4', fontFamily: hiBodyFont }}>
            {invitation.weddingVenue} · {invitation.venueCity}
          </p>
        </div>
      </div>
    );
  };

  const renderInnerPageBody = () => {
    // 1. Ganesh Vandana & Invocation Page
    if (page.type === 'ganesh') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-3">
          <div className="space-y-1.5">
            <GaneshSacredEmblem
              color={isLightSurface ? borderColor : accentColor}
              accent={accentColor}
              size={compact ? 48 : 62}
            />
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: accentColor }}>
              {page.titleHi || 'श्री गणेश वंदना'}
            </p>
            <h2 className={compact ? 'text-xl font-bold' : 'text-2xl sm:text-3xl font-bold'} style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || '॥ श्री गणेशाय नमः ॥'}
            </h2>
            <OrnamentalDivider color={accentColor} />
          </div>

          <div
            className="rounded-xl border px-4 py-4 space-y-2.5"
            style={{ backgroundColor: panelBg, borderColor: panelBorder }}
          >
            <p
              className="text-sm sm:text-base leading-relaxed whitespace-pre-line font-semibold"
              style={{ color: textColor, fontFamily: hiBodyFont }}
            >
              {page.body || invitation.ganeshVandana || 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'}
            </p>
            {page.subtitle ? (
              <p className="text-xs" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                {page.subtitle}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-2 pt-1">
            <div className="rounded-xl border p-3 text-center" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[11px] font-bold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                वर-वधू परिचय
              </p>
              <p className="text-sm sm:text-base font-bold mt-1" style={{ color: textColor, fontFamily: hiHeadingFont }}>
                {invitation.groomName} <span style={{ color: accentColor }}>संग</span> {invitation.brideName}
              </p>
              <p className="text-[11px] mt-1" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                {invitation.groomParents} · {invitation.brideParents}
              </p>
            </div>
          </div>

          <p className="text-[11px] italic" style={{ color: mutedText, fontFamily: hiBodyFont }}>
            {page.footerNote || 'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।'}
          </p>
        </div>
      );
    }

    // 2. Bride & Groom Details Page
    if (page.type === 'couple') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              {page.titleHi || 'वर-वधू परिचय'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || 'पावन परिणय सूत्र'}
            </h2>
            <OrnamentalDivider color={accentColor} />
          </div>

          <div className="space-y-3 my-auto">
            <div className="rounded-xl border p-3.5 space-y-1" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: accentColor }}>
                वर · GROOM
              </p>
              <p className="text-xl sm:text-2xl font-bold" style={{ color: textColor, fontFamily: hiHeadingFont }}>
                {invitation.groomName}
              </p>
              <p className="text-xs" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                सुपुत्र: {invitation.groomParents}
              </p>
              {family.groomGrandparents ? (
                <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                  पौत्र: {family.groomGrandparents}
                </p>
              ) : null}
            </div>

            <div className="text-sm font-bold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
              ✦ शुभ परिणय ✦
            </div>

            <div className="rounded-xl border p-3.5 space-y-1" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: accentColor }}>
                वधू · BRIDE
              </p>
              <p className="text-xl sm:text-2xl font-bold" style={{ color: textColor, fontFamily: hiHeadingFont }}>
                {invitation.brideName}
              </p>
              <p className="text-xs" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                सुपुत्री: {invitation.brideParents}
              </p>
              {family.brideGrandparents ? (
                <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                  पौत्री: {family.brideGrandparents}
                </p>
              ) : null}
            </div>
          </div>

          <p className="text-xs" style={{ color: mutedText, fontFamily: hiBodyFont }}>
            {page.footerNote || 'दो परिवारों के स्नेहिल मिलन में आपका हार्दिक स्वागत है।'}
          </p>
        </div>
      );
    }

    // 3. Events Overview Schedule Page
    if (page.type === 'events') {
      const displayEvents = events.slice(0, 6);
      return (
        <div className="relative z-10 flex flex-col justify-between h-full space-y-2.5">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              {page.titleHi || 'मांगलिक कार्यक्रम'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || 'शुभ मांगलिक कार्यक्रम'}
            </h2>
            <OrnamentalDivider color={accentColor} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-auto">
            {displayEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg border px-3 py-2 text-left space-y-0.5"
                style={{ backgroundColor: panelBg, borderColor: panelBorder }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm" aria-hidden="true">
                    {getEventSymbol(ev)}
                  </span>
                  <p className="text-xs font-bold leading-snug" style={{ color: textColor, fontFamily: hiBodyFont }}>
                    {ev.name}
                  </p>
                </div>
                <p className="text-[10px] font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                  {formatHindiFriendlyDate(ev.date)} · {ev.time}
                </p>
                {ev.venue ? (
                  <p className="text-[10px] truncate" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                    {ev.venue}
                  </p>
                ) : null}
              </div>
            ))}
          </div>

          <p className="text-[11px] text-center font-medium pt-1 border-t" style={{ borderColor: panelBorder, color: mutedText, fontFamily: hiBodyFont }}>
            कार्यक्रम स्थल: {invitation.weddingVenue}
          </p>
        </div>
      );
    }

    // 4. Dedicated Individual Ceremony Pages (Haldi, Mehendi, Baraat, Ceremony, Preetibhoj)
    if (
      page.type === 'haldi' ||
      page.type === 'mehendi' ||
      page.type === 'baraat' ||
      page.type === 'ceremony' ||
      page.type === 'preetibhoj'
    ) {
      const keywordMap: Record<string, string[]> = {
        haldi: ['हल्दी', 'haldi'],
        mehendi: ['मेहंदी', 'mehendi', 'संगीत', 'sangeet'],
        baraat: ['बारात', 'baraat'],
        ceremony: ['पाणिग्रहण', 'विवाह', 'wedding', 'वरमाला'],
        preetibhoj: ['प्रीतिभोज', 'preetibhoj', 'reception'],
      };
      const matchedEvent = events.find((e) =>
        (keywordMap[page.type] || []).some((k) => e.name.toLowerCase().includes(k))
      );
      const badgeMap: Record<string, string> = {
        haldi: '🌼 हल्दी रस्म · HALDI',
        mehendi: '🌿 मेहंदी एवं संगीत · MEHENDI',
        baraat: '🎺 बारात स्वागत · BARAAT',
        ceremony: '🔥 पाणिग्रहण संस्कार · WEDDING',
        preetibhoj: '🍽 सपरिवार प्रीतिभोज · PREETIBHOJ',
      };

      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-3">
          <div>
            <span
              className="inline-block px-3 py-1 rounded-full text-[11px] font-bold border"
              style={{ borderColor: accentColor, color: accentColor, backgroundColor: panelBg }}
            >
              {badgeMap[page.type] || page.titleHi}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-2.5" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || matchedEvent?.name || page.titleHi}
            </h2>
            {page.subtitle ? (
              <p className="text-xs mt-1" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                {page.subtitle}
              </p>
            ) : null}
            <OrnamentalDivider color={accentColor} />
          </div>

          <div
            className="rounded-2xl border p-4 sm:p-5 space-y-3 my-auto"
            style={{ backgroundColor: panelBg, borderColor: panelBorder }}
          >
            {page.imageUrl ? (
              <div className="mx-auto w-28 h-28 rounded-xl overflow-hidden border" style={{ borderColor: accentColor }}>
                <img src={page.imageUrl} alt={page.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
            ) : null}
            <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: textColor, fontFamily: hiBodyFont }}>
              {page.body || matchedEvent?.description}
            </p>
            <div className="pt-2 border-t space-y-1" style={{ borderColor: panelBorder }}>
              <p className="text-xs sm:text-sm font-bold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                {matchedEvent
                  ? `${formatHindiFriendlyDate(matchedEvent.date)} · ${matchedEvent.time}`
                  : `${formatHindiFriendlyDate(invitation.weddingDate)} · ${invitation.weddingTime}`}
              </p>
              <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
                {matchedEvent?.venue || invitation.weddingVenue}
              </p>
              {matchedEvent?.dressCode ? (
                <p className="text-[10px] font-semibold" style={{ color: accentColor }}>
                  परिधान: {matchedEvent.dressCode}
                </p>
              ) : null}
            </div>
          </div>

          <p className="text-[11px]" style={{ color: mutedText, fontFamily: hiBodyFont }}>
            {page.footerNote || `${invitation.groomName} संग ${invitation.brideName}`}
          </p>
        </div>
      );
    }

    // 5. Family Invitation Page (विनीत, दर्शनाभिलाषी, बाल आग्रह)
    if (page.type === 'family') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-2.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              {page.titleHi || 'सपरिवार निमंत्रण'}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold mt-0.5" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || 'विनीत · दर्शनाभिलाषी · बाल आग्रह'}
            </h2>
            <OrnamentalDivider color={accentColor} />
          </div>

          <div className="space-y-2 text-left my-auto">
            <div className="rounded-lg border p-2.5" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                दर्शनाभिलाषी (Darshanabhilashi)
              </p>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: textColor, fontFamily: hiBodyFont }}>
                {family.darshanabhilashi || DEFAULT_INDIAN_FAMILY_DETAILS.darshanabhilashi}
              </p>
            </div>

            <div className="rounded-lg border p-2.5" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                विनीत (Vineet / Hosts)
              </p>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: textColor, fontFamily: hiBodyFont }}>
                {family.relativesVineet || DEFAULT_INDIAN_FAMILY_DETAILS.relativesVineet}
              </p>
            </div>

            <div className="rounded-lg border p-2.5" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor, fontFamily: hiBodyFont }}>
                बाल आग्रह (Bal Aagrah)
              </p>
              <p className="text-xs mt-0.5 italic leading-relaxed" style={{ color: textColor, fontFamily: hiBodyFont }}>
                “{family.balAagrah || DEFAULT_INDIAN_FAMILY_DETAILS.balAagrah}”
              </p>
            </div>
          </div>

          <p className="text-[11px] font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
            {family.contactPersons || DEFAULT_INDIAN_FAMILY_DETAILS.contactPersons}
          </p>
        </div>
      );
    }

    // 6. Venue & Map Page
    if (page.type === 'venue') {
      return (
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: accentColor }}>
              {page.titleHi || 'विवाह स्थल व मार्ग'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold mt-0.5" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {page.heading || 'विवाह स्थल एवं संपर्क'}
            </h2>
            <OrnamentalDivider color={accentColor} />
          </div>

          <div className="rounded-xl border p-4 space-y-2 my-auto" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
            <p className="text-base sm:text-lg font-bold" style={{ color: textColor, fontFamily: hiHeadingFont }}>
              {invitation.weddingVenue}
            </p>
            <p className="text-xs font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
              {invitation.venueCity}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: mutedText, fontFamily: hiBodyFont }}>
              {invitation.venueDirections || 'मुख्य मार्ग से सुगम प्रवेश एवं अतिथियों के लिए विशाल पार्किंग व्यवस्था।'}
            </p>
            {qrDataUrl ? (
              <div className="pt-2 flex flex-col items-center gap-1">
                <div className="p-1.5 rounded-lg bg-white border shadow-sm" style={{ borderColor: accentColor }}>
                  <img src={qrDataUrl} alt="Digital Invite QR" className="w-20 h-20" />
                </div>
                <p className="text-[10px]" style={{ color: mutedText }}>
                  Scan for Live Directions & RSVP
                </p>
              </div>
            ) : null}
          </div>

          <p className="text-[11px] font-semibold" style={{ color: accentColor, fontFamily: hiBodyFont }}>
            संपर्क: {family.contactPersons || invitation.whatsappNumber}
          </p>
        </div>
      );
    }

    // 7. Closing / Custom Page
    return (
      <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: accentColor }}>
            {page.subtitle || '॥ शुभम् भवतु ॥'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1" style={{ color: textColor, fontFamily: hiHeadingFont }}>
            {page.heading || page.titleHi || page.title}
          </h2>
          <OrnamentalDivider color={accentColor} />
        </div>

        <div className="rounded-2xl border p-5 space-y-3 my-auto" style={{ backgroundColor: panelBg, borderColor: panelBorder }}>
          {page.imageUrl ? (
            <div className="mx-auto w-32 h-32 rounded-xl overflow-hidden border" style={{ borderColor: accentColor }}>
              <img src={page.imageUrl} alt={page.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
          ) : (
            <GaneshSacredEmblem
              color={isLightSurface ? borderColor : accentColor}
              accent={accentColor}
              size={52}
            />
          )}
          <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: textColor, fontFamily: hiBodyFont }}>
            {page.body || invitation.closingBlessing || invitation.customMessage}
          </p>
        </div>

        <div className="space-y-1 pt-1 border-t" style={{ borderColor: panelBorder }}>
          <p className="text-base sm:text-lg font-bold" style={{ color: accentColor, fontFamily: hiHeadingFont }}>
            {page.footerNote || `${invitation.groomName}  ♥  ${invitation.brideName}`}
          </p>
          <p className="text-[10px]" style={{ color: mutedText }}>
            {invitation.venueCity} · {formatHindiFriendlyDate(invitation.weddingDate)}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative w-full ${staticExportMode ? 'h-full' : 'aspect-[3/4]'} overflow-hidden select-none ${padClass} flex flex-col`}
      style={{
        ...paperStyle,
        color: textColor,
      }}
    >
      {/* Full-bleed edge-to-edge card artwork for Maroon Floral, Red Mandap & Royal Palace Cover */}
      {useFullBleedCoverArt && coverArtSrc ? (
        <img
          src={coverArtSrc}
          alt={template.name}
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        />
      ) : null}

      {/* Double Ornamental Physical Printed Card Frame */}
      <div
        className="pointer-events-none absolute inset-2.5 sm:inset-3.5 border-2"
        style={{
          borderColor: borderColor,
          borderRadius: borderStyle === 'mughal_jharokha' ? '22px' : '8px',
        }}
      />
      <div
        className="pointer-events-none absolute inset-4 sm:inset-5 border"
        style={{
          borderColor: secondaryBorder,
          borderStyle: borderStyle === 'printing_press_double' ? 'double' : 'solid',
          borderWidth: borderStyle === 'printing_press_double' ? '3px' : '1px',
          borderRadius: borderStyle === 'mughal_jharokha' ? '16px' : '4px',
        }}
      />

      {/* Four Bespoke SVG Corner Filigrees */}
      <CornerFiligreeSvg color={borderColor} secondaryColor={secondaryBorder} variant={borderStyle} position="tl" />
      <CornerFiligreeSvg color={borderColor} secondaryColor={secondaryBorder} variant={borderStyle} position="tr" />
      <CornerFiligreeSvg color={borderColor} secondaryColor={secondaryBorder} variant={borderStyle} position="bl" />
      <CornerFiligreeSvg color={borderColor} secondaryColor={secondaryBorder} variant={borderStyle} position="br" />

      {/* Subtle gold foil sheen on dark/luxury cards (static-safe) */}
      {!staticExportMode && !isLightSurface ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background:
              'linear-gradient(125deg, transparent 22%, rgba(255,234,174,0.35) 48%, transparent 72%)',
          }}
          aria-hidden="true"
        />
      ) : null}

      {/* Inner Safe Content Box */}
      <div className="relative z-10 flex-1 flex flex-col px-2.5 py-2.5 sm:px-4 sm:py-3">
        {page.type === 'cover' ? renderCoverBody() : renderInnerPageBody()}
      </div>

      {/* Subtle Page Number Footer for Multi-Page Cards */}
      {totalPages > 1 ? (
        <div
          className="relative z-10 text-center text-[9px] font-semibold tracking-widest uppercase opacity-75 pt-1"
          style={{ color: accentColor }}
        >
          पृष्ठ {pageIndex + 1} / {totalPages} · {page.titleHi || page.title}
        </div>
      ) : null}
    </div>
  );
}
