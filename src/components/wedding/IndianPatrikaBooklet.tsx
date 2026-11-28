import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Heart,
  Image as ImageIcon,
  Layers,
  MapPin,
  MessageSquareHeart,
  Phone,
  QrCode,
  Send,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingEvent,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  BOOKLET_CHAPTERS,
  CURATED_CLOSING_BLESSINGS,
  CURATED_GANESH_VANDANA_SHLOKAS,
} from '../../data/indianCardPresets.ts';
import { WEDDING_MEDIA } from '../../data/weddingSeed.ts';
import {
  IndianCardCornerFrame,
  TraditionalMotifArtwork,
  WeddingSectionDivider,
} from './WeddingOrnaments.tsx';
import { sanitizeHref } from '../../utils/safeUrl.ts';
import {
  downloadPrintableBookletPdf,
  downloadShareableCardPng,
} from '../../utils/weddingCardExport.ts';

interface IndianPatrikaBookletProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  visibleEvents: WeddingEvent[];
  personalizedGuest?: PublicPersonalizedGuest | null;
  greetingText?: string | null;
  isDark: boolean;
  isHindiLocale: boolean;
  primary: string;
  secondary: string;
  canvas: string;
  textCol: string;
  mutedText: string;
  cardBg: string;
  cardBorder: string;
  displayFont: string;
  countdown: { days: number; hours: number; minutes: number; seconds: number; passed: boolean };
  canonicalUrl: string;
  qrDataUrl: string;
  waShareHref: string;
  copied: boolean;
  onCopyLink: () => void;
  onDownloadQr: () => void;
  showCountdown: boolean;
  showMaps: boolean;
  showGallery: boolean;
  showRsvp: boolean;
  showWishes: boolean;
  showQr: boolean;
  compact?: boolean;
  onLightbox?: (img: { url: string; caption: string }) => void;
  // RSVP & Wishes handlers passed from renderer
  rsvpState: {
    name: string;
    setName: (v: string) => void;
    phone: string;
    setPhone: (v: string) => void;
    count: number;
    setCount: (v: number) => void;
    attendance: 'attending' | 'not_attending' | 'maybe';
    setAttendance: (v: 'attending' | 'not_attending' | 'maybe') => void;
    note: string;
    setNote: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
  wishState: {
    wishes: WeddingGuestMessage[];
    name: string;
    setName: (v: string) => void;
    text: string;
    setText: (v: string) => void;
    submitting: boolean;
    feedback: { ok: boolean; text: string } | null;
    onSubmit: (e: React.FormEvent) => void;
  };
}

function formatIndianDate(iso: string, isHindi: boolean): string {
  if (!iso) return isHindi ? 'शुभ तिथि शीघ्र घोषित' : 'Date to be announced';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function IndianPatrikaBooklet({
  invitation,
  template,
  visibleEvents,
  personalizedGuest,
  greetingText,
  isDark,
  isHindiLocale,
  primary,
  secondary,
  canvas,
  textCol,
  mutedText,
  cardBg,
  cardBorder,
  displayFont,
  countdown,
  canonicalUrl,
  qrDataUrl,
  waShareHref,
  copied,
  onCopyLink,
  onDownloadQr,
  showCountdown,
  showMaps,
  showGallery,
  showRsvp,
  showWishes,
  showQr,
  compact = false,
  onLightbox,
  rsvpState,
  wishState,
}: IndianPatrikaBookletProps) {
  const [viewMode, setViewMode] = useState<'booklet' | 'scroll'>(
    invitation.bookletMode === false ? 'scroll' : 'booklet'
  );
  const [activePage, setActivePage] = useState(0);
  const [exportingPng, setExportingPng] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const motif = invitation.traditionalMotif || template.defaultMotif || 'ganesh';
  const fam = invitation.familyDetails || {};
  const ganeshShloka = invitation.ganeshVandana || CURATED_GANESH_VANDANA_SHLOKAS[0];
  const closingText =
    invitation.closingBlessing || invitation.customMessage || CURATED_CLOSING_BLESSINGS[0];
  const coverArtwork = template.artworkUrl || invitation.couplePhoto || template.thumbnailUrl;
  const coupleIllustration =
    invitation.secondaryPhoto || WEDDING_MEDIA.indianRoyalCouple;

  const guestAddressDisplay = personalizedGuest
    ? isHindiLocale
      ? `श्रीमान ${personalizedGuest.displayName} जी${personalizedGuest.familyName ? ` (${personalizedGuest.familyName})` : ' एवं परिवार'}`
      : `Dear ${personalizedGuest.displayName}${personalizedGuest.familyName ? ` & ${personalizedGuest.familyName}` : ' & Family'}`
    : invitation.guestAddressLine || 'श्रीमान ________________ जी एवं परिवार';

  const handleExportPng = async () => {
    setExportingPng(true);
    try {
      await downloadShareableCardPng({
        invitation,
        template,
        shareUrl: canonicalUrl,
        personalizedGuest,
      });
    } finally {
      setExportingPng(false);
    }
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      await downloadPrintableBookletPdf({
        invitation,
        template,
        shareUrl: canonicalUrl,
        personalizedGuest,
      });
    } finally {
      setExportingPdf(false);
    }
  };

  const sectionCardClass =
    'relative rounded-[26px] border-2 px-5 sm:px-9 py-8 sm:py-10 overflow-hidden shadow-lg transition-all';

  const renderPageShell = (
    pageNumber: number,
    titleHi: string,
    titleEn: string,
    children: React.ReactNode
  ) => (
    <section
      key={pageNumber}
      className={sectionCardClass}
      style={{
        backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFDF8',
        borderColor: `${secondary}88`,
        boxShadow: isDark
          ? '0 24px 60px -20px rgba(0,0,0,0.65)'
          : '0 24px 60px -24px rgba(123,17,32,0.18)',
      }}
    >
      <IndianCardCornerFrame color={primary} secondary={secondary} />
      {/* Inner delicate dashed zari border */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-5 rounded-[18px] border border-dashed"
        style={{ borderColor: `${secondary}55` }}
        aria-hidden="true"
      />
      <div className="relative z-10 space-y-5">
        <div className="text-center space-y-1">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.26em]"
            style={{ color: isDark ? secondary : primary }}
          >
            {isHindiLocale
              ? `पृष्ठ ${pageNumber} / 9 · ${titleHi}`
              : `Page ${pageNumber} of 9 · ${titleEn}`}
          </p>
          {isHindiLocale ? (
            <p className="text-[11px] opacity-65">{titleEn}</p>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );

  // ---------------- 9 AUTHENTIC PRINTED INDIAN CARD PAGES ----------------
  const pages: React.ReactNode[] = [
    // 1. COVER / शुभारंभ
    renderPageShell(
      1,
      'शुभारंभ आवरण',
      'Invitation Cover',
      <div className="text-center space-y-5">
        <p
          className="text-sm sm:text-base font-bold tracking-wider"
          style={{ color: isDark ? secondary : primary }}
        >
          {template.blessingText || '॥ श्री गणेशाय नमः ॥'}
        </p>

        {/* Heirloom Cover Artwork */}
        {coverArtwork ? (
          <div className="max-w-[260px] sm:max-w-[300px] mx-auto">
            <div
              className="rounded-[22px] overflow-hidden border-2 p-1.5 shadow-xl"
              style={{
                borderColor: secondary,
                backgroundColor: isDark ? 'rgba(0,0,0,0.35)' : '#FFFFFF',
              }}
            >
              <img
                src={coverArtwork}
                alt={template.name}
                referrerPolicy="no-referrer"
                className="w-full aspect-[3/4] object-cover rounded-[16px]"
              />
            </div>
          </div>
        ) : (
          <TraditionalMotifArtwork motif={motif} accent={primary} secondary={secondary} size="lg" />
        )}

        {/* Personalized Guest Address Plaque ("श्रीमान ____ जी एवं परिवार") */}
        <div
          className="max-w-md mx-auto rounded-2xl border px-4 py-3 space-y-1"
          style={{
            borderColor: `${secondary}80`,
            backgroundColor: isDark ? 'rgba(212,168,75,0.12)' : 'rgba(123,17,32,0.05)',
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.22em] font-bold" style={{ color: secondary }}>
            {isHindiLocale ? 'सादर आमंत्रित अतिथि' : 'Cordially Addressed To'}
          </p>
          <p
            className="text-sm sm:text-base font-bold"
            style={{ color: isDark ? '#FCE9B8' : primary }}
          >
            {guestAddressDisplay}
          </p>
          {greetingText ? (
            <p className="text-xs italic" style={{ color: mutedText }}>
              {greetingText}
            </p>
          ) : null}
        </div>

        {/* Couple Names */}
        <div className="space-y-1.5 pt-1">
          <p className="text-xs uppercase tracking-[0.22em] font-semibold" style={{ color: mutedText }}>
            {invitation.weddingTitle || (isHindiLocale ? 'शुभ विवाह पत्रिका' : 'Shubh Vivah Patrika')}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-bold leading-tight"
            style={{ fontFamily: displayFont, color: textCol }}
          >
            {invitation.groomName}
          </h1>
          <p
            className="text-lg sm:text-2xl italic font-semibold"
            style={{ fontFamily: displayFont, color: secondary }}
          >
            {isHindiLocale ? '॥ संग ॥' : '&'}
          </p>
          <h1
            className="text-3xl sm:text-5xl font-bold leading-tight"
            style={{ fontFamily: displayFont, color: textCol }}
          >
            {invitation.brideName}
          </h1>
        </div>

        <WeddingSectionDivider color={secondary} />

        {/* Date & City Pill */}
        <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold"
          style={{ borderColor: `${secondary}65`, backgroundColor: cardBg }}
        >
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4" style={{ color: secondary }} />
            {formatIndianDate(invitation.weddingDate, isHindiLocale)}
          </span>
          {invitation.venueCity ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4" style={{ color: secondary }} />
              {invitation.venueCity}
            </span>
          ) : null}
        </div>

        {/* Countdown */}
        {showCountdown ? (
          <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto pt-2">
            {[
              { v: countdown.days, l: isHindiLocale ? 'दिन' : 'Days' },
              { v: countdown.hours, l: isHindiLocale ? 'घंटे' : 'Hrs' },
              { v: countdown.minutes, l: isHindiLocale ? 'मिनट' : 'Min' },
              { v: countdown.seconds, l: isHindiLocale ? 'सेकंड' : 'Sec' },
            ].map((item) => (
              <div
                key={item.l}
                className="rounded-xl border py-2 px-1"
                style={{ borderColor: cardBorder, backgroundColor: cardBg }}
              >
                <p
                  className="text-lg sm:text-xl font-bold tabular-nums"
                  style={{ color: isDark ? secondary : primary }}
                >
                  {String(item.v).padStart(2, '0')}
                </p>
                <p className="text-[10px] uppercase tracking-wider" style={{ color: mutedText }}>
                  {item.l}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    ),

    // 2. GANESH VANDANA / गणेश वंदना
    renderPageShell(
      2,
      'गणेश वंदना',
      'Ganesh Vandana',
      <div className="text-center space-y-6 py-2">
        <TraditionalMotifArtwork motif={motif} accent={primary} secondary={secondary} size="lg" />

        <div className="space-y-3 max-w-lg mx-auto">
          <h2
            className="text-2xl sm:text-3xl font-bold"
            style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
          >
            {isHindiLocale ? '॥ श्री गणेशाय नमः ॥' : 'Shree Ganeshaya Namah'}
          </h2>

          <div
            className="rounded-2xl border px-5 py-6 space-y-3"
            style={{
              borderColor: `${secondary}70`,
              backgroundColor: isDark ? 'rgba(212,168,75,0.08)' : 'rgba(123,17,32,0.04)',
            }}
          >
            <p className="text-base sm:text-lg leading-relaxed whitespace-pre-line font-semibold">
              {ganeshShloka}
            </p>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: mutedText }}>
            {isHindiLocale
              ? 'विघ्नहर्ता श्री गणेश जी एवं कुलदेवी-देवताओं के पावन आशीर्वाद से हमारे परिवार में मांगलिक परिणयोत्सव का शुभारंभ हो रहा है।'
              : 'With the sacred blessings of Lord Ganesha and our elders, our families joyfully begin these auspicious wedding festivities.'}
          </p>
        </div>

        {/* Ornamental toran divider */}
        <TraditionalMotifArtwork motif="floral_toran" accent={primary} secondary={secondary} />
      </div>
    ),

    // 3. BRIDE & GROOM INTRODUCTION / वर-वधू परिचय
    renderPageShell(
      3,
      'वर-वधू परिचय',
      'Bride & Groom Introduction',
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2
            className="text-2xl sm:text-3xl font-bold"
            style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
          >
            {isHindiLocale ? 'वर एवं वधू परिचय' : 'Meet the Groom & Bride'}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: mutedText }}>
            {isHindiLocale
              ? 'दो हृदय, दो संस्कार और दो परिवारों का पावन मिलन'
              : 'A sacred union of two souls and two loving families'}
          </p>
        </div>

        {/* Traditional Rajasthani/Malwi Mandap Miniature Illustration */}
        <div className="max-w-sm mx-auto rounded-2xl overflow-hidden border-2 p-1.5" style={{ borderColor: secondary }}>
          <img
            src={coupleIllustration}
            alt="Traditional Indian Bride & Groom Illustration"
            referrerPolicy="no-referrer"
            className="w-full h-56 sm:h-64 object-cover rounded-xl"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Groom Card */}
          <div
            className="rounded-2xl border p-5 text-center space-y-2.5"
            style={{ borderColor: cardBorder, backgroundColor: cardBg }}
          >
            {invitation.groomPhoto ? (
              <img
                src={invitation.groomPhoto}
                alt={invitation.groomName}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover mx-auto border-2"
                style={{ borderColor: secondary }}
              />
            ) : null}
            <p className="text-[11px] uppercase tracking-[0.22em] font-bold" style={{ color: secondary }}>
              {isHindiLocale ? 'सुपुत्र · वर (Groom)' : 'The Groom'}
            </p>
            <h3 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: displayFont }}>
              {invitation.groomName}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
              <span className="font-semibold" style={{ color: textCol }}>
                {isHindiLocale ? 'माता-पिता: ' : 'Son of: '}
              </span>
              {fam.groomParents || invitation.groomParents}
            </p>
            {fam.groomGrandparents ? (
              <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                <span className="font-semibold" style={{ color: textCol }}>
                  {isHindiLocale ? 'पौत्र (दादा-दादी): ' : 'Grandson of: '}
                </span>
                {fam.groomGrandparents}
              </p>
            ) : null}
          </div>

          {/* Bride Card */}
          <div
            className="rounded-2xl border p-5 text-center space-y-2.5"
            style={{ borderColor: cardBorder, backgroundColor: cardBg }}
          >
            {invitation.bridePhoto ? (
              <img
                src={invitation.bridePhoto}
                alt={invitation.brideName}
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover mx-auto border-2"
                style={{ borderColor: secondary }}
              />
            ) : null}
            <p className="text-[11px] uppercase tracking-[0.22em] font-bold" style={{ color: secondary }}>
              {isHindiLocale ? 'सुपुत्री · वधू (Bride)' : 'The Bride'}
            </p>
            <h3 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: displayFont }}>
              {invitation.brideName}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
              <span className="font-semibold" style={{ color: textCol }}>
                {isHindiLocale ? 'माता-पिता: ' : 'Daughter of: '}
              </span>
              {fam.brideParents || invitation.brideParents}
            </p>
            {fam.brideGrandparents ? (
              <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                <span className="font-semibold" style={{ color: textCol }}>
                  {isHindiLocale ? 'पौत्री (दादा-दादी): ' : 'Granddaughter of: '}
                </span>
                {fam.brideGrandparents}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    ),

    // 4. MAIN WEDDING INVITATION / विवाह निमंत्रण
    renderPageShell(
      4,
      'विवाह निमंत्रण',
      'Main Wedding Invitation',
      <div className="text-center space-y-5 max-w-xl mx-auto py-2">
        <TraditionalMotifArtwork motif="shehnai" accent={primary} secondary={secondary} size="sm" />

        <div
          className="rounded-2xl border px-5 py-4"
          style={{
            borderColor: `${secondary}80`,
            backgroundColor: isDark ? 'rgba(212,168,75,0.12)' : 'rgba(123,17,32,0.06)',
          }}
        >
          <p className="text-sm sm:text-base font-bold" style={{ color: isDark ? '#FCE9B8' : primary }}>
            {guestAddressDisplay}
          </p>
          <p className="text-xs sm:text-sm mt-1.5 font-medium">
            {fam.familyInviteLine || 'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।'}
          </p>
        </div>

        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">
          {invitation.invitationMessageHi || invitation.familyMessage}
        </p>

        {invitation.invitationMessageEn ? (
          <div className="pt-3 border-t" style={{ borderColor: cardBorder }}>
            <p className="text-xs sm:text-sm italic leading-relaxed" style={{ color: mutedText }}>
              {invitation.invitationMessageEn}
            </p>
          </div>
        ) : null}

        {/* Auspicious Muhurat Highlight Box */}
        <div
          className="rounded-2xl border p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left"
          style={{ borderColor: cardBorder, backgroundColor: cardBg }}
        >
          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 shrink-0 mt-0.5" style={{ color: secondary }} />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: mutedText }}>
                {isHindiLocale ? 'शुभ विवाह दिनांक व मुहूर्त' : 'Auspicious Date & Time'}
              </p>
              <p className="text-sm font-bold">{formatIndianDate(invitation.weddingDate, isHindiLocale)}</p>
              {invitation.weddingTime ? (
                <p className="text-xs" style={{ color: mutedText }}>{invitation.weddingTime}</p>
              ) : null}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: secondary }} />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: mutedText }}>
                {isHindiLocale ? 'मांगलिक स्थल' : 'Ceremony Venue'}
              </p>
              <p className="text-sm font-bold">{invitation.weddingVenue}</p>
              {invitation.venueCity ? (
                <p className="text-xs" style={{ color: mutedText }}>{invitation.venueCity}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    ),

    // 5. WEDDING FUNCTION TIMELINE / मांगलिक कार्यक्रम
    renderPageShell(
      5,
      'मांगलिक कार्यक्रम',
      'Wedding Function Timeline',
      <div className="space-y-5">
        <div className="text-center space-y-1">
          <h2
            className="text-2xl sm:text-3xl font-bold"
            style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
          >
            {isHindiLocale ? 'मांगलिक कार्यक्रम सारणी' : 'Wedding Function Timeline'}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: mutedText }}>
            {isHindiLocale
              ? 'मंडप स्थापना से पाणिग्रहण संस्कार एवं विदाई तक समस्त शुभ कार्यक्रम'
              : 'Complete schedule of traditional wedding ceremonies & celebrations'}
          </p>
        </div>

        <div className="relative pl-6 sm:pl-8 space-y-4">
          {/* Vertical golden timeline line */}
          <div
            className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-0.5"
            style={{ backgroundColor: `${secondary}65` }}
            aria-hidden="true"
          />

          {visibleEvents
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((evt, idx) => (
              <div
                key={evt.id}
                className="relative rounded-2xl border p-4 sm:p-5 transition-all"
                style={{ borderColor: cardBorder, backgroundColor: cardBg }}
              >
                {/* Timeline node */}
                <span
                  className="absolute -left-[22px] sm:-left-[26px] top-5 w-4 h-4 rounded-full border-2 flex items-center justify-center text-[9px] font-bold"
                  style={{
                    backgroundColor: primary,
                    borderColor: secondary,
                    color: '#FAF7F2',
                  }}
                >
                  {idx + 1}
                </span>

                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3
                      className="text-base sm:text-lg font-bold"
                      style={{ color: isDark ? secondary : primary }}
                    >
                      {evt.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" style={{ color: secondary }} />
                        {formatIndianDate(evt.date, isHindiLocale)}
                      </span>
                      {evt.time ? (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" style={{ color: secondary }} />
                          {evt.time}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {evt.dressCode ? (
                    <span
                      className="px-2.5 py-1 rounded-full text-[10px] font-semibold border"
                      style={{ borderColor: `${secondary}70`, color: isDark ? secondary : primary }}
                    >
                      {evt.dressCode}
                    </span>
                  ) : null}
                </div>

                {evt.venue ? (
                  <p className="text-xs mt-2 inline-flex items-center gap-1.5" style={{ color: mutedText }}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: secondary }} />
                    <span>{evt.venue}</span>
                  </p>
                ) : null}
                {evt.description ? (
                  <p className="text-xs sm:text-sm mt-2 leading-relaxed" style={{ color: mutedText }}>
                    {evt.description}
                  </p>
                ) : null}
              </div>
            ))}
        </div>
      </div>
    ),

    // 6. FAMILY INVITATION PAGE / परिवार परिचय एवं दर्शनाभिलाषी
    renderPageShell(
      6,
      'परिवार परिचय एवं दर्शनाभिलाषी',
      'Family Invitation Page',
      <div className="space-y-5">
        <div className="text-center space-y-1">
          <Users className="w-6 h-6 mx-auto" style={{ color: secondary }} />
          <h2
            className="text-2xl sm:text-3xl font-bold"
            style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
          >
            {isHindiLocale ? 'परिवार सहित स्नेह निमंत्रण' : 'With Love From Our Families'}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: mutedText }}>
            {fam.familyInviteLine || 'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Groom's Family */}
          <div className="rounded-2xl border p-4 sm:p-5 space-y-2.5" style={{ borderColor: cardBorder, backgroundColor: cardBg }}>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: isDark ? secondary : primary }}>
              {isHindiLocale ? 'वर पक्ष (Groom’s Family)' : 'Groom’s Family'}
            </p>
            {fam.groomGrandparents ? (
              <p className="text-xs leading-relaxed">
                <span className="font-bold">{isHindiLocale ? 'दादा-दादी: ' : 'Grandparents: '}</span>
                <span style={{ color: mutedText }}>{fam.groomGrandparents}</span>
              </p>
            ) : null}
            <p className="text-xs leading-relaxed">
              <span className="font-bold">{isHindiLocale ? 'माता-पिता: ' : 'Parents: '}</span>
              <span style={{ color: mutedText }}>{fam.groomParents || invitation.groomParents}</span>
            </p>
            {fam.groomSiblings ? (
              <p className="text-xs leading-relaxed">
                <span className="font-bold">{isHindiLocale ? 'भाई-बहन: ' : 'Siblings: '}</span>
                <span style={{ color: mutedText }}>{fam.groomSiblings}</span>
              </p>
            ) : null}
          </div>

          {/* Bride's Family */}
          <div className="rounded-2xl border p-4 sm:p-5 space-y-2.5" style={{ borderColor: cardBorder, backgroundColor: cardBg }}>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: isDark ? secondary : primary }}>
              {isHindiLocale ? 'वधू पक्ष (Bride’s Family)' : 'Bride’s Family'}
            </p>
            {fam.brideGrandparents ? (
              <p className="text-xs leading-relaxed">
                <span className="font-bold">{isHindiLocale ? 'दादा-दादी / नाना-नानी: ' : 'Grandparents: '}</span>
                <span style={{ color: mutedText }}>{fam.brideGrandparents}</span>
              </p>
            ) : null}
            <p className="text-xs leading-relaxed">
              <span className="font-bold">{isHindiLocale ? 'माता-पिता: ' : 'Parents: '}</span>
              <span style={{ color: mutedText }}>{fam.brideParents || invitation.brideParents}</span>
            </p>
            {fam.brideSiblings ? (
              <p className="text-xs leading-relaxed">
                <span className="font-bold">{isHindiLocale ? 'भाई-बहन: ' : 'Siblings: '}</span>
                <span style={{ color: mutedText }}>{fam.brideSiblings}</span>
              </p>
            ) : null}
          </div>
        </div>

        {/* Darshanabhilashi & Vineet */}
        {(fam.darshanabhilashi || fam.relativesVineet) ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fam.darshanabhilashi ? (
              <div className="rounded-2xl border p-4 space-y-1.5" style={{ borderColor: cardBorder, backgroundColor: cardBg }}>
                <p className="text-xs font-bold" style={{ color: isDark ? secondary : primary }}>
                  {isHindiLocale ? 'दर्शनाभिलाषी (Relatives & Elders)' : 'With Warm Regards'}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                  {fam.darshanabhilashi}
                </p>
              </div>
            ) : null}
            {fam.relativesVineet ? (
              <div className="rounded-2xl border p-4 space-y-1.5" style={{ borderColor: cardBorder, backgroundColor: cardBg }}>
                <p className="text-xs font-bold" style={{ color: isDark ? secondary : primary }}>
                  {isHindiLocale ? 'विनीत (Host Family)' : 'Hosted By'}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                  {fam.relativesVineet}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Bal Aagrah (Kids' Cute Traditional Invitation Note) */}
        {fam.balAagrah ? (
          <div
            className="rounded-2xl border-2 border-dashed p-4 text-center space-y-1"
            style={{
              borderColor: `${secondary}90`,
              backgroundColor: isDark ? 'rgba(212,168,75,0.1)' : 'rgba(201,138,44,0.08)',
            }}
          >
            <p className="text-xs font-bold inline-flex items-center gap-1.5" style={{ color: isDark ? secondary : primary }}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isHindiLocale ? 'बाल आग्रह (बच्चों का प्यारा निमंत्रण)' : 'Special Note from the Little Ones'}</span>
            </p>
            <p className="text-sm italic font-medium">&ldquo;{fam.balAagrah}&rdquo;</p>
          </div>
        ) : null}
      </div>
    ),

    // 7. VENUE & MAPS / विवाह स्थल एवं मार्ग
    renderPageShell(
      7,
      'विवाह स्थल एवं मार्ग',
      'Venue & Directions',
      <div className="space-y-5 text-center">
        <MapPin className="w-7 h-7 mx-auto" style={{ color: secondary }} />
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: displayFont }}>
            {invitation.weddingVenue}
          </h2>
          {invitation.venueCity ? (
            <p className="text-sm font-medium" style={{ color: mutedText }}>
              {invitation.venueCity}
            </p>
          ) : null}
          {invitation.venueDirections ? (
            <p className="text-xs max-w-md mx-auto leading-relaxed pt-1" style={{ color: mutedText }}>
              {invitation.venueDirections}
            </p>
          ) : null}
        </div>

        {showMaps && invitation.googleMapsLink ? (
          <a
            href={sanitizeHref(invitation.googleMapsLink)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white shadow-md min-h-[44px]"
            style={{ backgroundColor: primary }}
          >
            <MapPin className="w-4 h-4" />
            <span>{isHindiLocale ? 'Google Maps पर मार्ग देखें' : 'Open Venue in Google Maps'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : null}

        {showGallery && invitation.galleryPhotos.length > 0 ? (
          <div className="pt-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: secondary }}>
              {isHindiLocale ? 'स्नेह झलकियाँ (Gallery)' : 'Celebration Moments'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {invitation.galleryPhotos.slice(0, 8).map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => onLightbox?.({ url: ph.url, caption: ph.caption })}
                  className="group rounded-xl overflow-hidden border aspect-square cursor-pointer"
                  style={{ borderColor: cardBorder }}
                >
                  <img
                    src={ph.url}
                    alt={ph.caption || 'Wedding memory'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    ),

    // 8. RSVP & CONTACT / RSVP एवं संपर्क
    renderPageShell(
      8,
      'RSVP एवं संपर्क',
      'RSVP & Family Contact',
      <div className="space-y-6">
        {(fam.contactPersons || invitation.whatsappNumber) ? (
          <div
            className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: cardBorder, backgroundColor: cardBg }}
          >
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 mt-0.5 shrink-0" style={{ color: secondary }} />
              <div>
                <p className="text-xs font-bold" style={{ color: isDark ? secondary : primary }}>
                  {isHindiLocale ? 'स्वागत एवं संपर्क सूत्र' : 'Family Contact Numbers'}
                </p>
                <p className="text-xs mt-0.5" style={{ color: mutedText }}>
                  {fam.contactPersons || invitation.whatsappNumber}
                </p>
              </div>
            </div>
            {invitation.whatsappNumber ? (
              <a
                href={`https://wa.me/${invitation.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-[#16A34A] text-white"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            ) : null}
          </div>
        ) : null}

        {showRsvp ? (
          <form
            onSubmit={rsvpState.onSubmit}
            className="rounded-2xl border p-4 sm:p-5 space-y-3"
            style={{ borderColor: cardBorder, backgroundColor: cardBg }}
          >
            <h3 className="text-base font-bold" style={{ fontFamily: displayFont }}>
              {isHindiLocale ? 'अपनी उपस्थिति की पुष्टि करें (RSVP)' : 'Confirm Your Attendance (RSVP)'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={rsvpState.name}
                onChange={(e) => rsvpState.setName(e.target.value)}
                placeholder={isHindiLocale ? 'आपका शुभ नाम *' : 'Your Full Name *'}
                className="rounded-xl border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
              />
              <input
                type="tel"
                value={rsvpState.phone}
                onChange={(e) => rsvpState.setPhone(e.target.value)}
                placeholder={isHindiLocale ? 'मोबाइल / WhatsApp नंबर' : 'Mobile / WhatsApp (Optional)'}
                className="rounded-xl border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={rsvpState.attendance}
                onChange={(e) =>
                  rsvpState.setAttendance(e.target.value as 'attending' | 'not_attending' | 'maybe')
                }
                className="rounded-xl border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
              >
                <option value="attending">
                  {isHindiLocale ? 'हाँ, हम सपरिवार पधारेंगे' : 'Joyfully Attending'}
                </option>
                <option value="maybe">
                  {isHindiLocale ? 'संभवतः पधारेंगे' : 'Might Attend'}
                </option>
                <option value="not_attending">
                  {isHindiLocale ? 'क्षमा करें, उपस्थित नहीं हो सकेंगे' : 'Regretfully Unable to Attend'}
                </option>
              </select>
              <input
                type="number"
                min={1}
                max={20}
                value={rsvpState.count}
                onChange={(e) => rsvpState.setCount(Math.max(1, Number(e.target.value) || 1))}
                placeholder={isHindiLocale ? 'अतिथियों की संख्या' : 'Number of Guests'}
                className="rounded-xl border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
              />
            </div>
            <input
              type="text"
              value={rsvpState.note}
              onChange={(e) => rsvpState.setNote(e.target.value)}
              placeholder={isHindiLocale ? 'वर-वधू के लिए शुभकामना संदेश...' : 'Blessings or note for the family...'}
              className="w-full rounded-xl border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
            />
            {rsvpState.feedback ? (
              <p className={`text-xs font-semibold ${rsvpState.feedback.ok ? 'text-emerald-600' : 'text-rose-500'}`}>
                {rsvpState.feedback.text}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={rsvpState.submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white cursor-pointer min-h-[44px]"
              style={{ backgroundColor: primary }}
            >
              <Send className="w-4 h-4" />
              <span>{rsvpState.submitting ? '...' : isHindiLocale ? 'RSVP भेजें' : 'Submit RSVP'}</span>
            </button>
          </form>
        ) : null}

        {showWishes ? (
          <div className="space-y-3">
            <form
              onSubmit={wishState.onSubmit}
              className="rounded-2xl border p-4 space-y-2.5"
              style={{ borderColor: cardBorder, backgroundColor: cardBg }}
            >
              <p className="text-xs font-bold inline-flex items-center gap-1.5">
                <MessageSquareHeart className="w-4 h-4" style={{ color: secondary }} />
                <span>{isHindiLocale ? 'शुभाशीष लिखें (Guest Blessings)' : 'Write Your Blessings'}</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={wishState.name}
                  onChange={(e) => wishState.setName(e.target.value)}
                  placeholder={isHindiLocale ? 'आपका नाम' : 'Your Name'}
                  className="rounded-lg border px-3 py-2 text-xs bg-white text-slate-900 border-slate-300 min-h-[40px]"
                />
                <input
                  type="text"
                  required
                  value={wishState.text}
                  onChange={(e) => wishState.setText(e.target.value)}
                  placeholder={isHindiLocale ? 'आपका आशीर्वाद संदेश...' : 'Your blessing message...'}
                  className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white text-slate-900 border-slate-300 min-h-[40px]"
                />
              </div>
              {wishState.feedback ? (
                <p className={`text-xs font-semibold ${wishState.feedback.ok ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {wishState.feedback.text}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={wishState.submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer"
                style={{ backgroundColor: primary }}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>{isHindiLocale ? 'आशीर्वाद भेजें' : 'Post Blessing'}</span>
              </button>
            </form>

            {wishState.wishes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {wishState.wishes.slice(0, 4).map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border p-3.5 space-y-1"
                    style={{ borderColor: cardBorder, backgroundColor: cardBg }}
                  >
                    <p className="text-xs italic">&ldquo;{w.message}&rdquo;</p>
                    <p className="text-[11px] font-bold" style={{ color: isDark ? secondary : primary }}>
                      — {w.guestName}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    ),

    // 9. CLOSING BLESSING & DIGITAL-PRINT HYBRID EXPORT / समापन आशीर्वाद
    renderPageShell(
      9,
      'समापन आशीर्वाद एवं प्रिंट/शेयर',
      'Closing Blessing & Hybrid Print',
      <div className="text-center space-y-5">
        <TraditionalMotifArtwork motif={motif} accent={primary} secondary={secondary} size="sm" />

        <h2
          className="text-2xl sm:text-3xl font-bold"
          style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
        >
          {isHindiLocale ? '॥ स्नेहभरा आभार एवं आशीर्वाद ॥' : 'With Heartfelt Gratitude'}
        </h2>

        <p className="text-sm sm:text-base italic leading-relaxed max-w-lg mx-auto">
          &ldquo;{closingText}&rdquo;
        </p>

        {/* Digital + Print Hybrid Export Bar */}
        <div
          className="rounded-2xl border p-4 sm:p-5 space-y-3"
          style={{ borderColor: `${secondary}70`, backgroundColor: cardBg }}
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: secondary }}>
            {isHindiLocale ? 'डिजिटल + प्रिंट हाइब्रिड डाउनलोड' : 'Digital + Print Hybrid Downloads'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer min-h-[44px] disabled:opacity-60"
              style={{ backgroundColor: primary }}
            >
              <FileText className="w-4 h-4" />
              <span>
                {exportingPdf
                  ? isHindiLocale
                    ? 'PDF बन रही है...'
                    : 'Generating PDF...'
                  : isHindiLocale
                    ? 'प्रिंट PDF पुस्तिका डाउनलोड करें'
                    : 'Download Printable PDF Booklet'}
              </span>
            </button>

            <button
              type="button"
              disabled={exportingPng}
              onClick={handleExportPng}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer min-h-[44px] disabled:opacity-60"
              style={{ borderColor: secondary, color: isDark ? '#FCE9B8' : primary }}
            >
              <ImageIcon className="w-4 h-4" />
              <span>
                {exportingPng
                  ? isHindiLocale
                    ? 'कार्ड बन रहा है...'
                    : 'Rendering PNG...'
                  : isHindiLocale
                    ? 'शेयर करने योग्य कार्ड इमेज (PNG)'
                    : 'Download Card Image (PNG)'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <a
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#16A34A] text-white hover:bg-[#15803D] min-h-[42px]"
            >
              <Share2 className="w-4 h-4" />
              <span>{isHindiLocale ? 'WhatsApp पर शेयर करें' : 'Share on WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer min-h-[42px]"
              style={{ borderColor: cardBorder }}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (isHindiLocale ? 'लिंक कॉपी हुआ' : 'Link Copied') : (isHindiLocale ? 'लिंक कॉपी करें' : 'Copy Link')}</span>
            </button>
          </div>
        </div>

        {showQr && qrDataUrl ? (
          <div
            className="inline-flex flex-col sm:flex-row items-center gap-4 rounded-2xl border p-4 mx-auto"
            style={{ borderColor: cardBorder, backgroundColor: cardBg }}
          >
            <img
              src={qrDataUrl}
              alt="Digital Invitation QR Code"
              className="w-24 h-24 rounded-lg bg-white p-1 border border-slate-200"
            />
            <div className="text-center sm:text-left space-y-1">
              <p className="text-xs font-bold inline-flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5" style={{ color: secondary }} />
                <span>{isHindiLocale ? 'प्रिंट कार्ड हेतु QR कोड' : 'QR Code for Printed Cards'}</span>
              </p>
              <p className="text-[11px] max-w-[210px]" style={{ color: mutedText }}>
                {isHindiLocale
                  ? 'प्रिंट विवाह पत्रिका पर चिपकाएँ — स्कैन करते ही पूरी डिजिटल पत्रिका खुल जाएगी।'
                  : 'Place on printed cards so guests can open maps, timeline & RSVP instantly.'}
              </p>
              <button
                type="button"
                onClick={onDownloadQr}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white cursor-pointer"
                style={{ backgroundColor: primary }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isHindiLocale ? 'QR डाउनलोड करें' : 'Download QR'}</span>
              </button>
            </div>
          </div>
        ) : null}

        <p className="text-[11px] pt-2" style={{ color: mutedText }}>
          HK COMPUTERS Digital Wedding Studio · {template.hindiName || template.name}
        </p>
      </div>
    ),
  ];

  return (
    <div
      className={compact ? 'px-3 py-4 space-y-4' : 'px-3 sm:px-6 py-6 sm:py-8 max-w-3xl mx-auto space-y-5'}
      style={{ backgroundColor: canvas, color: textCol }}
    >
      {/* Top Booklet / Scroll Mode Switcher + Quick Hybrid Export */}
      <div
        className="rounded-2xl border px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
        style={{ borderColor: `${secondary}65`, backgroundColor: cardBg }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode('booklet')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all"
            style={
              viewMode === 'booklet'
                ? { backgroundColor: primary, color: '#FAF7F2' }
                : { color: textCol, opacity: 0.72 }
            }
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isHindiLocale ? 'पुस्तिका मोड (9 पृष्ठ)' : 'Booklet Mode (9 Pages)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('scroll')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all"
            style={
              viewMode === 'scroll'
                ? { backgroundColor: primary, color: '#FAF7F2' }
                : { color: textCol, opacity: 0.72 }
            }
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isHindiLocale ? 'स्क्रॉल मोड' : 'Scroll Mode'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={exportingPdf}
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer"
            style={{ borderColor: `${secondary}80`, color: isDark ? secondary : primary }}
            title="Download Printable PDF Booklet"
          >
            <FileText className="w-3 h-3" />
            <span>{exportingPdf ? '...' : 'PDF'}</span>
          </button>
          <button
            type="button"
            disabled={exportingPng}
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer"
            style={{ borderColor: `${secondary}80`, color: isDark ? secondary : primary }}
            title="Download Shareable Card PNG"
          >
            <ImageIcon className="w-3 h-3" />
            <span>{exportingPng ? '...' : 'PNG'}</span>
          </button>
        </div>
      </div>

      {/* Chapter Navigation Bar in Booklet Mode */}
      {viewMode === 'booklet' ? (
        <>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 ws-scrollbar-hide">
            {BOOKLET_CHAPTERS.map((chap, idx) => {
              const isAct = activePage === idx;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActivePage(idx)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-all"
                  style={
                    isAct
                      ? { backgroundColor: primary, borderColor: secondary, color: '#FAF7F2' }
                      : { backgroundColor: cardBg, borderColor: cardBorder, color: textCol }
                  }
                >
                  {chap.stepNumber}. {isHindiLocale ? chap.shortHi : chap.shortEn}
                </button>
              );
            })}
          </div>

          {/* Active Booklet Page */}
          <div className="min-h-[420px]">{pages[activePage]}</div>

          {/* Previous / Next Booklet Page Controls */}
          <div
            className="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3"
            style={{ borderColor: `${secondary}65`, backgroundColor: cardBg }}
          >
            <button
              type="button"
              disabled={activePage === 0}
              onClick={() => setActivePage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border cursor-pointer disabled:opacity-35 min-h-[40px]"
              style={{ borderColor: secondary }}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{isHindiLocale ? 'पिछला पृष्ठ' : 'Prev Page'}</span>
            </button>

            <span className="text-xs font-bold tabular-nums" style={{ color: isDark ? secondary : primary }}>
              {activePage + 1} / {pages.length}
            </span>

            <button
              type="button"
              disabled={activePage === pages.length - 1}
              onClick={() => setActivePage((p) => Math.min(pages.length - 1, p + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white cursor-pointer disabled:opacity-35 min-h-[40px]"
              style={{ backgroundColor: primary }}
            >
              <span>{isHindiLocale ? 'अगला पृष्ठ' : 'Next Page'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      ) : (
        /* Continuous Scroll Mode — All 9 Heirloom Printed Card Sections */
        <div className="space-y-6">{pages}</div>
      )}
    </div>
  );
}
