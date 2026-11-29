import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  PublicPersonalizedGuest,
  WeddingEvent,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingTemplate,
} from '../../types/wedding.ts';
import {
  DEFAULT_STORY_MILESTONES,
  INTERACTIVE_WEBSITE_MEDIA,
} from '../../data/interactiveTemplatesData.ts';
import { getInvitationStrings } from '../../data/weddingI18n.ts';
import { sanitizeHref } from '../../utils/safeUrl.ts';
import {
  CinematicStory3DFilmOpening,
  FloralIvory3DBifoldOpening,
  ModernMinimal3DCardOpening,
  RoyalMaroon3DEnvelopeOpening,
  RoyalPalace3DGateOpening,
  type CinemaOpeningCommonProps,
} from './Wedding3DCinemaEngine.tsx';
import { RoyalMaroonWebsite } from './templates/RoyalMaroonWebsite.tsx';
import { FloralIvoryWebsite } from './templates/FloralIvoryWebsite.tsx';
import { RoyalPalaceWebsite } from './templates/RoyalPalaceWebsite.tsx';
import { ModernMinimalWebsite } from './templates/ModernMinimalWebsite.tsx';
import { CinematicStoryWebsite } from './templates/CinematicStoryWebsite.tsx';
import {
  formatCinemaDate,
  type WeddingCinemaWebsiteProps,
} from './templates/templateShared.tsx';
import { WeddingAudioPlayer } from './WeddingAudioPlayer.tsx';
import {
  WeddingExportStudioModal,
  type ExportStudioTab,
} from './WeddingExportStudioModal.tsx';

export interface InteractiveWeddingTemplatesProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  visibleEvents: WeddingEvent[];
  personalizedGuest?: PublicPersonalizedGuest | null;
  greetingPrimary?: string | null;
  greetingSecondary?: string | null;
  locale: 'en' | 'hi' | 'bilingual';
  onChangeLocale?: (next: 'en' | 'hi' | 'bilingual') => void;
  previewMode?: boolean;
  showOpeningInPreview?: boolean;
  compact?: boolean;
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
  onLightbox: (img: { url: string; caption: string } | null) => void;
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

function formatShortDateParts(iso: string) {
  const d = new Date(`${iso || '2027-02-20'}T12:00:00`);
  if (Number.isNaN(d.getTime())) {
    return { day: '20', month: 'FEBRUARY', year: '2027' };
  }
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString('en-IN', { month: 'long' }).toUpperCase(),
    year: String(d.getFullYear()),
  };
}

export function InteractiveWeddingTemplates({
  invitation,
  template,
  visibleEvents,
  personalizedGuest = null,
  greetingPrimary = null,
  greetingSecondary = null,
  locale: externalLocale,
  onChangeLocale,
  previewMode = false,
  showOpeningInPreview = false,
  compact = false,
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
  onLightbox,
  rsvpState,
  wishState,
}: InteractiveWeddingTemplatesProps) {
  const slug = template.slug;
  const shouldStartClosed = showOpeningInPreview ? true : !previewMode;
  const [isOpen, setIsOpen] = useState(!shouldStartClosed);
  const [openingStage, setOpeningStage] = useState<0 | 1 | 2 | 3>(0);
  const [musicStartTrigger, setMusicStartTrigger] = useState(0);
  const [localLocale, setLocalLocale] = useState<'en' | 'hi' | 'bilingual'>(externalLocale);
  const [exportStudioOpen, setExportStudioOpen] = useState(false);
  const [exportStudioTab, setExportStudioTab] = useState<ExportStudioTab>('png');
  const timersRef = useRef<number[]>([]);

  const clearOpeningTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearOpeningTimers();
  }, []);

  useEffect(() => {
    setLocalLocale(externalLocale);
  }, [externalLocale]);

  useEffect(() => {
    clearOpeningTimers();
    setIsOpen(showOpeningInPreview ? false : previewMode);
    setOpeningStage(0);
  }, [previewMode, showOpeningInPreview, slug, invitation.openingStyle]);

  const activeLocale = onChangeLocale ? externalLocale : localLocale;
  const setLocale = (next: 'en' | 'hi' | 'bilingual') => {
    setLocalLocale(next);
    onChangeLocale?.(next);
  };

  const isHi = activeLocale === 'hi';
  const isBilingual = activeLocale === 'bilingual';
  const strings = useMemo(() => getInvitationStrings(activeLocale), [activeLocale]);

  const isDarkOpening =
    slug === 'royal-maroon-envelope' ||
    slug === 'royal-palace-wedding' ||
    slug === 'cinematic-story-wedding';
  const primary = invitation.themeColor || template.primaryColor;
  const secondary = template.secondaryColor;
  const safeMapHref = sanitizeHref(invitation.googleMapsLink);
  const instantReveal = previewMode && compact;

  const groom = invitation.groomName || 'Aarav';
  const bride = invitation.brideName || 'Meera';
  const monogram = `${groom.trim().charAt(0).toUpperCase()} & ${bride.trim().charAt(0).toUpperCase()}`;
  const dateParts = formatShortDateParts(invitation.weddingDate);
  const longDate = formatCinemaDate(invitation.weddingDate, isHi);

  const storyMilestones =
    invitation.storyMilestones && invitation.storyMilestones.length > 0
      ? invitation.storyMilestones
      : DEFAULT_STORY_MILESTONES;

  const invitationCopy = useMemo(() => {
    if (isHi) {
      return (
        invitation.invitationMessageHi?.trim() ||
        'परिवार सहित हम आपको हमारे पावन विवाह उत्सव में सपरिवार सादर आमंत्रित करते हैं।'
      );
    }
    return (
      invitation.invitationMessageEn?.trim() ||
      invitation.familyMessage ||
      'Together with our families, we joyfully invite you to celebrate our wedding.'
    );
  }, [
    isHi,
    invitation.invitationMessageHi,
    invitation.invitationMessageEn,
    invitation.familyMessage,
  ]);

  /**
   * Choreographed 3-stage 3D opening sequence:
   * Stage 1 (0ms): Camera zoom / wax seal break / ribbon untie
   * Stage 2 (320ms): 3D flap swing / bi-fold unfold / palace doors swing / film curtain part
   * Stage 3 (960ms): Card/camera push-through transition
   * Open (1420ms): Full luxury wedding website revealed
   */
  const triggerOpen = () => {
    if (openingStage > 0 || isOpen) return;
    if (invitation.musicEnabled !== false) {
      setMusicStartTrigger((n) => n + 1);
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setIsOpen(true);
      setOpeningStage(0);
      return;
    }

    clearOpeningTimers();
    setOpeningStage(1);
    timersRef.current.push(window.setTimeout(() => setOpeningStage(2), 300));
    timersRef.current.push(window.setTimeout(() => setOpeningStage(3), 980));
    timersRef.current.push(
      window.setTimeout(() => {
        setIsOpen(true);
        setOpeningStage(0);
      }, 1420)
    );
  };

  const handleReplayOpening = () => {
    clearOpeningTimers();
    setOpeningStage(0);
    setIsOpen(false);
  };

  const handleExportPng = () => {
    setExportStudioTab('png');
    setExportStudioOpen(true);
  };

  const handleExportPdf = () => {
    setExportStudioTab('pdf');
    setExportStudioOpen(true);
  };

  const handleExportVideo = () => {
    setExportStudioTab('video');
    setExportStudioOpen(true);
  };

  const playerVariant =
    slug === 'royal-maroon-envelope' || slug === 'cinematic-story-wedding'
      ? 'vinyl'
      : slug === 'royal-palace-wedding'
        ? 'royal_crest'
        : slug === 'modern-minimal-wedding'
          ? 'minimal'
          : 'pill';
  const playerAccent =
    slug === 'modern-minimal-wedding'
      ? '#171717'
      : slug === 'floral-ivory-luxury'
        ? '#8B4A58'
        : '#D4AF37';
  const playerDark =
    slug === 'royal-maroon-envelope' ||
    slug === 'royal-palace-wedding' ||
    slug === 'cinematic-story-wedding';

  const isOpeningActive = !isOpen && template.sections.openingScreen;

  const guestPlaque =
    personalizedGuest && greetingPrimary ? (
      <div
        className="mb-3 max-w-sm mx-auto rounded-2xl px-4 py-2.5 text-center border backdrop-blur-md shadow-lg"
        style={{
          backgroundColor: isDarkOpening ? 'rgba(18,12,16,0.82)' : 'rgba(255,255,255,0.92)',
          borderColor: `${secondary}88`,
          color: isDarkOpening ? '#FAF4EA' : '#241B19',
        }}
      >
        <p className="text-[10px] uppercase tracking-[0.24em] font-semibold" style={{ color: secondary }}>
          {strings.guestWelcomeEyebrow}
        </p>
        <p className="text-base sm:text-lg font-semibold mt-0.5 ws-font-hi">{greetingPrimary}</p>
      </div>
    ) : null;

  const openingProps: CinemaOpeningCommonProps = {
    groom,
    bride,
    monogram,
    longDate,
    dateParts,
    venueCity: invitation.venueCity || invitation.weddingVenue || 'Udaipur, India',
    couplePhoto:
      invitation.couplePhoto ||
      (slug === 'royal-palace-wedding'
        ? INTERACTIVE_WEBSITE_MEDIA.luxuryPalaceArchway
        : slug === 'modern-minimal-wedding'
          ? INTERACTIVE_WEBSITE_MEDIA.luxuryMinimalCouple
          : INTERACTIVE_WEBSITE_MEDIA.luxuryMaroonCouple),
    galleryPhotos: invitation.galleryPhotos,
    displayFont,
    primary,
    secondary,
    isHi,
    showGaneshVandana: invitation.showGaneshVandana !== false,
    textStyle: invitation.textStyle,
    templateSlug: template.slug,
    guestPlaque,
    stage: openingStage,
    onTriggerOpen: triggerOpen,
  };

  const websiteProps: WeddingCinemaWebsiteProps = {
    invitation,
    template,
    visibleEvents,
    storyMilestones,
    personalizedGuest,
    greetingPrimary,
    greetingSecondary,
    locale: activeLocale,
    setLocale,
    isHi,
    isBilingual,
    strings,
    displayFont,
    groom,
    bride,
    monogram,
    longDate,
    dateParts,
    invitationCopy,
    safeMapHref,
    primary,
    secondary,
    instantReveal,
    compact,
    musicStartTrigger,
    onReplayOpening: handleReplayOpening,
    countdown,
    qrDataUrl,
    waShareHref,
    copied,
    onCopyLink,
    onDownloadQr,
    onExportPng: handleExportPng,
    onExportPdf: handleExportPdf,
    onExportVideo: handleExportVideo,
    exportingPng: false,
    exportingPdf: false,
    showCountdown,
    showMaps,
    showGallery,
    showRsvp,
    showWishes,
    showQr,
    onLightbox,
    rsvpState,
    wishState,
  };

  return (
    <div className="relative w-full">
      {isOpeningActive ? (
        <div className="relative w-full overflow-hidden rounded-2xl shadow-2xl">
          {slug === 'royal-maroon-envelope' ? (
            <RoyalMaroon3DEnvelopeOpening {...openingProps} />
          ) : slug === 'floral-ivory-luxury' ? (
            <FloralIvory3DBifoldOpening {...openingProps} />
          ) : slug === 'royal-palace-wedding' ? (
            <RoyalPalace3DGateOpening {...openingProps} />
          ) : slug === 'modern-minimal-wedding' ? (
            <ModernMinimal3DCardOpening {...openingProps} />
          ) : (
            <CinematicStory3DFilmOpening {...openingProps} />
          )}
        </div>
      ) : slug === 'royal-maroon-envelope' ? (
        <RoyalMaroonWebsite {...websiteProps} />
      ) : slug === 'floral-ivory-luxury' ? (
        <FloralIvoryWebsite {...websiteProps} />
      ) : slug === 'royal-palace-wedding' ? (
        <RoyalPalaceWebsite {...websiteProps} />
      ) : slug === 'modern-minimal-wedding' ? (
        <ModernMinimalWebsite {...websiteProps} />
      ) : (
        <CinematicStoryWebsite {...websiteProps} />
      )}

      {/* Persistent Continuous Wedding Music Dock — stays mounted seamlessly across 3D opening -> full website */}
      {invitation.musicEnabled !== false ? (
        <div className="sticky bottom-3 sm:bottom-5 z-40 px-3 sm:px-5 pb-1 flex justify-end pointer-events-none -mt-14">
          <div className="pointer-events-auto">
            <WeddingAudioPlayer
              enabled={true}
              trackId={invitation.musicTrack}
              templateSlug={template.slug}
              customMusicUrl={invitation.musicUrl}
              customTitle={invitation.musicCustomTitle}
              initialVolume={invitation.musicVolume ?? 0.65}
              startAtSec={invitation.musicStartSec ?? 0}
              autoStartTrigger={musicStartTrigger}
              autoStartOnMount={!previewMode && !template.sections.openingScreen}
              fadeInDurationMs={3000}
              startMode={invitation.musicStartMode || 'on_envelope_open'}
              durationSec={invitation.musicDurationSec || 0}
              variant={playerVariant}
              accentColor={playerAccent}
              darkSurface={playerDark}
            />
          </div>
        </div>
      ) : null}

      {/* Unified 3D Print-Ready PNG / PDF / Animated Video Export Studio */}
      <WeddingExportStudioModal
        open={exportStudioOpen}
        onClose={() => setExportStudioOpen(false)}
        invitation={invitation}
        template={template}
        shareUrl={canonicalUrl}
        qrDataUrl={qrDataUrl}
        personalizedGuest={personalizedGuest}
        initialTab={exportStudioTab}
      />
    </div>
  );
}
