import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Calendar,
  MapPin,
  ExternalLink,
  Heart,
  Share2,
  Copy,
  Check,
  Download,
  QrCode,
  Send,
  Sparkles,
  Users,
  MessageSquareHeart,
  Music,
  Phone,
  X,
  FileText,
  Film,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  PublicPersonalizedGuest,
  WeddingGuestMessage,
  WeddingInvitation,
  WeddingPackage,
  WeddingTemplate,
} from '../../types/wedding.ts';
import { sanitizeHref } from '../../utils/safeUrl.ts';
import {
  formatPersonalizedGreeting,
  getInvitationStrings,
  resolveInvitationLocale,
} from '../../data/weddingI18n.ts';
import { isIndianHeritageTemplate } from '../../data/indianCardPresets.ts';
import { isInteractiveWebsiteTemplate } from '../../data/interactiveTemplatesData.ts';
import { isIndianLocalCardTemplate } from '../../data/indianLocalCardTemplates.ts';
import { WeddingSectionDivider, WeddingTopOrnament } from './WeddingOrnaments.tsx';
import { WeddingOpeningExperience } from './WeddingOpeningExperience.tsx';
import { IndianPatrikaBooklet } from './IndianPatrikaBooklet.tsx';
import { InteractiveWeddingTemplates } from './InteractiveWeddingTemplates.tsx';
import { AuthenticIndian3DCardStage } from './AuthenticIndian3DCardStage.tsx';
import { CustomCodeTemplateRenderer } from './CustomCodeTemplateRenderer.tsx';
import { WeddingAudioPlayer } from './WeddingAudioPlayer.tsx';
import { Reveal, RevealGroup, RevealItem } from './Reveal.tsx';
import { Wedding3DText } from './Wedding3DText.tsx';
import {
  WeddingExportStudioModal,
  type ExportStudioTab,
} from './WeddingExportStudioModal.tsx';

interface WeddingInvitationRendererProps {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  pkg?: WeddingPackage | null;
  guestMessages?: WeddingGuestMessage[];
  /** Personalized guest data resolved from opaque ?guest= token (never contains phone/address/notes) */
  personalizedGuest?: PublicPersonalizedGuest | null;
  /** Optional display language override (en | hi | bilingual) */
  displayLocale?: 'en' | 'hi' | 'bilingual';
  /** Optional callback to change display language */
  onChangeDisplayLocale?: (next: 'en' | 'hi' | 'bilingual') => void;
  /** When true, skips the full-screen opening curtain so customers editing see instant updates */
  previewMode?: boolean;
  /** When true, plays the interactive opening experience even if previewMode is true (used in Demos & Preview Modal) */
  showOpeningInPreview?: boolean;
  /** Compact mode for builder live preview frame */
  compact?: boolean;
  /** Optional public URL override for QR & WhatsApp sharing */
  shareUrl?: string;
  /** Live RSVP submit callback (persisted on public invite page; simulated cleanly in preview mode) */
  onSubmitRsvp?: (payload: {
    guestName: string;
    guestPhone?: string;
    guestCount: number;
    attendance: 'attending' | 'not_attending' | 'maybe';
    selectedEvents?: string[];
    customAnswers?: Record<string, string>;
    message: string;
    websiteTrap?: string;
    guestToken?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  /** Live Guest Wish submit callback */
  onSubmitWish?: (payload: {
    guestName: string;
    message: string;
    websiteTrap?: string;
  }) => Promise<{ ok: boolean; error?: string; item?: WeddingGuestMessage }>;
}

const DARK_TEMPLATES = new Set([
  'rajwada-royal-wedding',
  'mayur-shehnai-booklet',
  'royal-palace-wedding',
  'cinematic-story-wedding',
  'emerald-nikah',
  'crescent-gold',
  'midnight-elegance',
]);

function formatLongDate(iso: string): string {
  if (!iso) return 'Date to be announced';
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getCountdownParts(isoDate: string) {
  const target = new Date(`${isoDate || '2027-02-14'}T18:00:00`).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, passed: diff === 0 };
}

const EMPTY_GUEST_MESSAGES: WeddingGuestMessage[] = [];

export function WeddingInvitationRenderer({
  invitation,
  template,
  pkg,
  guestMessages = EMPTY_GUEST_MESSAGES,
  personalizedGuest = null,
  displayLocale,
  onChangeDisplayLocale,
  previewMode = false,
  showOpeningInPreview = false,
  compact = false,
  shareUrl,
  onSubmitRsvp,
  onSubmitWish,
}: WeddingInvitationRendererProps) {
  const shouldStartClosed = showOpeningInPreview ? true : !previewMode;
  const [curtainOpen, setCurtainOpen] = useState(!shouldStartClosed);
  const [musicOpenTrigger, setMusicOpenTrigger] = useState(0);
  const [countdown, setCountdown] = useState(() => getCountdownParts(invitation.weddingDate));
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<{ url: string; caption: string } | null>(null);
  const [exportStudioOpen, setExportStudioOpen] = useState(false);
  const [exportStudioTab, setExportStudioTab] = useState<ExportStudioTab>('png');

  const activeLocale = useMemo(
    () =>
      displayLocale ||
      resolveInvitationLocale(
        personalizedGuest?.language ||
          (invitation.bilingualEnabled ? 'Hinglish' : invitation.language)
      ),
    [displayLocale, personalizedGuest?.language, invitation.bilingualEnabled, invitation.language]
  );
  const invStrings = useMemo(() => getInvitationStrings(activeLocale), [activeLocale]);
  const isHindiLocale = activeLocale === 'hi' || activeLocale === 'bilingual';

  // Filter ceremonies if guest is invited to specific events (fallback to all events if none match)
  const visibleEvents = useMemo(() => {
    const all = invitation.events || [];
    const allowedIds = personalizedGuest?.selectedEventIds;
    if (Array.isArray(allowedIds) && allowedIds.length > 0) {
      const subset = all.filter((e) => allowedIds.includes(e.id));
      if (subset.length > 0) return subset;
    }
    return all;
  }, [invitation.events, personalizedGuest?.selectedEventIds]);

  const greetingText = useMemo(() => {
    if (!personalizedGuest) return null;
    return formatPersonalizedGreeting(
      personalizedGuest.displayName,
      personalizedGuest.greetingStyle || invitation.greetingStyle || 'royal_hindi',
      activeLocale === 'en' ? 'en' : activeLocale === 'hi' ? 'hi' : 'bilingual',
      personalizedGuest.familyName
    );
  }, [personalizedGuest, invitation.greetingStyle, activeLocale]);

  // RSVP state (pre-filled with personalized guest displayName when available)
  const [rsvpName, setRsvpName] = useState(personalizedGuest?.displayName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpAttendance, setRsvpAttendance] = useState<'attending' | 'not_attending' | 'maybe'>('attending');
  const [rsvpSelectedEvents, setRsvpSelectedEvents] = useState<string[]>([]);
  const [rsvpCustomAnswers, setRsvpCustomAnswers] = useState<Record<string, string>>({});
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpTrap, setRsvpTrap] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (personalizedGuest?.displayName) {
      setRsvpName((prev) => (prev.trim() ? prev : personalizedGuest.displayName));
    }
  }, [personalizedGuest?.displayName]);

  // Guest Wishes state
  const [localWishes, setLocalWishes] = useState<WeddingGuestMessage[]>(guestMessages);
  const [wishName, setWishName] = useState(personalizedGuest?.displayName || '');
  const [wishText, setWishText] = useState('');
  const [wishTrap, setWishTrap] = useState('');
  const [wishSubmitting, setWishSubmitting] = useState(false);
  const [wishFeedback, setWishFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setLocalWishes((prev) => {
      if (
        prev.length === guestMessages.length &&
        prev.every((item, idx) => item.id === guestMessages[idx]?.id)
      ) {
        return prev;
      }
      return guestMessages;
    });
  }, [guestMessages]);

  useEffect(() => {
    setCurtainOpen(showOpeningInPreview ? false : previewMode);
    setMusicOpenTrigger(0);
  }, [previewMode, showOpeningInPreview, template.slug, invitation.openingStyle]);

  useEffect(() => {
    setCountdown(getCountdownParts(invitation.weddingDate));
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts(invitation.weddingDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [invitation.weddingDate]);

  const canonicalUrl = useMemo(() => {
    if (shareUrl) return shareUrl;
    if (typeof window !== 'undefined') {
      const slug = invitation.slug || 'preview-invitation';
      return `${window.location.origin}/w/${slug}`;
    }
    return `https://hkcomputers.in/w/${invitation.slug || 'preview'}`;
  }, [shareUrl, invitation.slug]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(canonicalUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#0B1F4D', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [canonicalUrl]);

  const isDark = DARK_TEMPLATES.has(template.slug);
  const primary = invitation.themeColor || template.primaryColor;
  const secondary = template.secondaryColor;
  const canvas = template.canvasColor;
  const textCol = template.textColor;
  const instantReveal = previewMode && compact;

  // Feature gating by package (if pkg provided) + invitation settings
  const showCountdown = (pkg ? pkg.allowCountdown : true) && template.sections.countdown;
  const showMaps = (pkg ? pkg.allowMaps : true) && template.sections.venueMap && Boolean(invitation.googleMapsLink);
  const showGallery =
    (pkg ? pkg.allowGallery : true) &&
    template.sections.gallery &&
    invitation.galleryPhotos.length > 0;
  const showQr = (pkg ? pkg.allowQr : true) && template.sections.qrCode;
  const showRsvp =
    (pkg ? pkg.allowRsvp : true) && template.sections.rsvp && invitation.rsvpEnabled;
  const showWishes =
    (pkg ? pkg.allowGuestWishes : true) &&
    template.sections.guestWishes &&
    invitation.guestWishesEnabled;

  const coupleTitle = `${invitation.groomName || 'Groom'} & ${invitation.brideName || 'Bride'}`;
  const monogram = `${(invitation.groomName || 'G').trim().charAt(0).toUpperCase()} & ${(invitation.brideName || 'B').trim().charAt(0).toUpperCase()}`;

  const safeMapHref = sanitizeHref(invitation.googleMapsLink);
  const waShareText = encodeURIComponent(
    `You are warmly invited to the wedding celebration of ${coupleTitle} on ${formatLongDate(
      invitation.weddingDate
    )} at ${invitation.weddingVenue}. View full digital invitation, events & venue directions here: ${canonicalUrl}`
  );
  const waShareHref = `https://wa.me/?text=${waShareText}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${invitation.slug || 'wedding-invitation'}-qr.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const useCustomCodeTemplate = Boolean(
    template.codeStudioEnabled && template.publishedCode?.files
  );

  const useIndianLocalCard =
    !useCustomCodeTemplate &&
    (isIndianLocalCardTemplate(template.slug) ||
      template.collection === 'indian_local_print');

  const useInteractiveWebsite =
    !useCustomCodeTemplate &&
    !useIndianLocalCard &&
    (isInteractiveWebsiteTemplate(template.slug) ||
      template.collection === 'interactive_website');

  const useIndianPatrikaBooklet =
    !useCustomCodeTemplate &&
    !useIndianLocalCard &&
    !useInteractiveWebsite &&
    (isIndianHeritageTemplate(template.slug) ||
      template.collection === 'indian_heritage' ||
      invitation.bookletMode === true);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpFeedback({ ok: false, text: 'Please enter your name.' });
      return;
    }
    setRsvpSubmitting(true);
    setRsvpFeedback(null);
    try {
      if (onSubmitRsvp) {
        const res = await onSubmitRsvp({
          guestName: rsvpName.trim(),
          guestPhone: rsvpPhone.trim() || undefined,
          guestCount: Math.max(1, Math.min(20, Number(rsvpCount) || 1)),
          attendance: rsvpAttendance,
          selectedEvents: rsvpSelectedEvents.length > 0 ? rsvpSelectedEvents : undefined,
          customAnswers: Object.keys(rsvpCustomAnswers).length > 0 ? rsvpCustomAnswers : undefined,
          message: rsvpNote.trim(),
          websiteTrap: rsvpTrap,
          guestToken: personalizedGuest?.token || undefined,
        });
        if (res.ok) {
          setRsvpFeedback({ ok: true, text: invStrings.rsvpSuccess });
          if (!personalizedGuest) setRsvpName('');
          setRsvpPhone('');
          setRsvpSelectedEvents([]);
          setRsvpCustomAnswers({});
          setRsvpNote('');
        } else {
          setRsvpFeedback({ ok: false, text: res.error || 'Could not submit RSVP.' });
        }
      } else {
        setRsvpFeedback({
          ok: true,
          text: 'Preview Mode: RSVP form verified! Guests can confirm attendance once published.',
        });
      }
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishText.trim()) {
      setWishFeedback({ ok: false, text: 'Please enter your name and blessing message.' });
      return;
    }
    setWishSubmitting(true);
    setWishFeedback(null);
    try {
      if (onSubmitWish) {
        const res = await onSubmitWish({
          guestName: wishName.trim(),
          message: wishText.trim(),
          websiteTrap: wishTrap,
        });
        if (res.ok) {
          if (res.item) {
            setLocalWishes((prev) => [res.item!, ...prev]);
          }
          setWishFeedback({ ok: true, text: 'Your warm wishes have been added!' });
          setWishName('');
          setWishText('');
        } else {
          setWishFeedback({ ok: false, text: res.error || 'Could not post wishes.' });
        }
      } else {
        setLocalWishes((prev) => [
          {
            id: `preview-wish-${Date.now()}`,
            invitationId: invitation.id,
            guestName: wishName.trim(),
            message: wishText.trim(),
            approved: true,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        setWishFeedback({ ok: true, text: 'Preview Mode: Blessing added to the preview wall.' });
        setWishName('');
        setWishText('');
      }
    } finally {
      setWishSubmitting(false);
    }
  };

  // Surface token helper tuned for dark vs light templates
  const cardBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.88)';
  const cardBorder = isDark ? `${secondary}44` : `${primary}28`;
  const mutedText = isDark ? 'rgba(248,244,232,0.75)' : 'rgba(41,37,36,0.72)';

  // Distinct template-specific frame styling
  const outerFrameClass =
    template.slug === 'royal-red-gold' || template.slug === 'rajwada-royal-wedding'
      ? 'border-[3px] p-2 sm:p-3'
      : template.slug === 'arabesque-elegance' || template.slug === 'emerald-nikah'
        ? 'border-2 p-2'
        : template.slug === 'minimal-modern' || template.slug === 'modern-vows'
          ? 'border p-0'
          : 'border p-1.5 sm:p-2';

  const displayFont =
    invitation.typographyStyle === 'royal'
      ? '"Cinzel", "Cormorant Garamond", Georgia, serif'
      : invitation.typographyStyle === 'modern'
        ? '"DM Sans", "Manrope", sans-serif'
        : invitation.typographyStyle === 'script'
          ? '"Cormorant Garamond", "Playfair Display", Georgia, serif'
          : invitation.typographyStyle === 'editorial'
            ? '"Playfair Display", "Cormorant Garamond", Georgia, serif'
            : template.slug === 'royal-red-gold' ||
                template.slug === 'rajwada-royal-wedding' ||
                template.slug === 'midnight-elegance' ||
                template.slug === 'crescent-gold' ||
                template.slug === 'emerald-nikah'
              ? '"Cinzel", "Cormorant Garamond", Georgia, serif'
              : template.slug === 'minimal-modern' ||
                  template.slug === 'modern-vows' ||
                  template.slug === 'floral-elegance' ||
                  template.slug === 'floral-nikah' ||
                  template.slug === 'ivory-garden' ||
                  template.slug === 'white-roses' ||
                  template.slug === 'noor'
                ? '"Cormorant Garamond", "Playfair Display", Georgia, serif'
                : '"Playfair Display", "Cormorant Garamond", "Noto Sans Devanagari", Georgia, serif';

  const activeOpeningStyle = invitation.openingStyle || template.defaultOpening || 'envelope';
  const canvasBackdrop =
    invitation.backgroundStyle === 'silk'
      ? isDark
        ? `radial-gradient(circle at 20% 10%, ${primary}44 0%, ${canvas} 72%)`
        : `radial-gradient(circle at 18% 12%, ${secondary}28 0%, ${canvas} 70%)`
      : invitation.backgroundStyle === 'starlight'
        ? `radial-gradient(circle at 50% 0%, ${secondary}33 0%, ${canvas} 68%)`
        : invitation.backgroundStyle === 'botanical'
          ? `linear-gradient(180deg, ${canvas} 0%, ${secondary}14 50%, ${canvas} 100%)`
          : undefined;

  const eventLayoutStyle: 'timeline' | 'editorial' | 'tiles' | 'botanical' =
    template.slug === 'royal-red-gold' ||
    template.slug === 'rajwada-royal-wedding' ||
    template.slug === 'traditional-ganesh-blessings' ||
    template.slug === 'emerald-nikah'
      ? 'timeline'
      : template.slug === 'minimal-modern' ||
          template.slug === 'modern-vows' ||
          template.slug === 'noor'
        ? 'editorial'
        : template.slug === 'arabesque-elegance' ||
            template.slug === 'crescent-gold' ||
            template.slug === 'midnight-elegance'
          ? 'tiles'
          : 'botanical';

  const galleryLayoutStyle: 'arched' | 'masonry' | 'postcard' | 'nocturne' =
    template.slug === 'royal-red-gold' ||
    template.slug === 'rajwada-royal-wedding' ||
    template.slug === 'emerald-nikah' ||
    template.slug === 'noor' ||
    template.slug === 'white-roses'
      ? 'arched'
      : template.slug === 'modern-vows' ||
          template.slug === 'minimal-modern' ||
          template.slug === 'ivory-garden'
        ? 'masonry'
        : template.slug === 'beach-wedding' ||
            template.slug === 'floral-elegance' ||
            template.slug === 'floral-nikah'
          ? 'postcard'
          : 'nocturne';

  // Render hero layout tailored specifically to each template archetype
  const renderHeroSection = () => {
    // 1. Magazine Cover Full-Bleed Hero (Modern Vows)
    if (template.slug === 'modern-vows') {
      return (
        <section className="relative overflow-hidden">
          <div className="relative min-h-[420px] sm:min-h-[500px] flex flex-col justify-end p-6 sm:p-10">
            {invitation.couplePhoto ? (
              <img
                src={invitation.couplePhoto}
                alt={coupleTitle}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: primary }} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
            <Reveal
              variant="fade-in-up"
              threshold={0}
              rootMargin="0px"
              disabled={instantReveal}
              className="relative z-10 text-white space-y-3"
            >
              <p className="text-[11px] tracking-[0.28em] uppercase text-white/80">
                {template.blessingText}
              </p>
              <h1
                className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08]"
                style={{ fontFamily: displayFont }}
              >
                {invitation.groomName} <span className="italic font-normal">&amp;</span> {invitation.brideName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-white/85 pt-2 border-t border-white/25">
                <span>{formatLongDate(invitation.weddingDate)}</span>
                <span aria-hidden="true">·</span>
                <span>{invitation.venueCity || invitation.weddingVenue}</span>
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    // 2. Asymmetric Botanical Split Hero (Floral Elegance & Minimal Modern)
    if (template.slug === 'floral-elegance' || template.slug === 'minimal-modern') {
      return (
        <section className="px-5 sm:px-9 pt-8 pb-6">
          <div className={`grid grid-cols-1 ${compact ? '' : 'md:grid-cols-12'} gap-6 items-center`}>
            <Reveal
              variant="slide-in-left"
              threshold={0}
              rootMargin="0px"
              disabled={instantReveal}
              className={`${compact ? '' : 'md:col-span-6'} order-2 md:order-1 text-center md:text-left space-y-3`}
            >
              <p
                className="text-xs font-semibold tracking-[0.18em] uppercase"
                style={{ color: primary }}
              >
                {template.blessingText}
              </p>
              <h1
                className="text-3xl sm:text-5xl font-semibold leading-[1.12]"
                style={{ fontFamily: displayFont, color: textCol }}
              >
                {invitation.groomName}
                <span className="block italic text-2xl sm:text-3xl my-1" style={{ color: secondary }}>
                  &amp;
                </span>
                {invitation.brideName}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: mutedText }}>
                {formatLongDate(invitation.weddingDate)} · {invitation.weddingTime}
              </p>
              <p className="text-xs font-medium" style={{ color: primary }}>
                {invitation.weddingVenue}
              </p>
            </Reveal>
            <Reveal
              variant="scale-reveal"
              delayMs={110}
              threshold={0}
              rootMargin="0px"
              disabled={instantReveal}
              className={`${compact ? '' : 'md:col-span-6'} order-1 md:order-2`}
            >
              <div
                className={`overflow-hidden border ${
                  template.slug === 'floral-elegance' ? 'rounded-[36px]' : 'rounded-none'
                }`}
                style={{ borderColor: cardBorder }}
              >
                {invitation.couplePhoto ? (
                  <img
                    src={invitation.couplePhoto}
                    alt={coupleTitle}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover"
                  />
                ) : (
                  <div
                    className="w-full aspect-[4/3] flex items-center justify-center text-3xl font-serif"
                    style={{ backgroundColor: `${primary}18`, color: primary, fontFamily: displayFont }}
                  >
                    {monogram}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      );
    }

    // 3. Coastal Wave Header Hero (Beach Wedding)
    if (template.slug === 'beach-wedding') {
      return (
        <section className="relative">
          <div
            className="px-6 pt-9 pb-14 text-center text-white relative"
            style={{
              backgroundImage: `linear-gradient(155deg, ${primary} 0%, #0EA5E9 100%)`,
            }}
          >
            <Reveal
              variant="fade-in-up"
              threshold={0}
              rootMargin="0px"
              disabled={instantReveal}
            >
              <p className="text-[11px] tracking-[0.24em] uppercase text-white/85 mb-2">
                {template.blessingText}
              </p>
              <h1
                className="text-3xl sm:text-5xl font-semibold tracking-tight"
                style={{ fontFamily: displayFont }}
              >
                {invitation.groomName} &amp; {invitation.brideName}
              </h1>
              <p className="text-xs sm:text-sm text-white/90 mt-2">
                {formatLongDate(invitation.weddingDate)} · {invitation.venueCity || invitation.weddingVenue}
              </p>
            </Reveal>
            <svg
              viewBox="0 0 1440 100"
              className="w-full h-10 absolute bottom-0 left-0 right-0"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0,45 C320,100 680,0 1060,55 C1240,80 1360,50 1440,35 L1440,100 L0,100 Z"
                fill={canvas}
              />
            </svg>
          </div>
          {invitation.couplePhoto ? (
            <Reveal
              variant="scale-reveal"
              delayMs={120}
              threshold={0}
              rootMargin="0px"
              disabled={instantReveal}
              className="px-6 -mt-8 relative z-10"
            >
              <div className="max-w-md mx-auto rounded-2xl overflow-hidden shadow-lg border-4 border-white">
                <img
                  src={invitation.couplePhoto}
                  alt={coupleTitle}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </Reveal>
          ) : null}
        </section>
      );
    }

    // 4. Pointed Islamic Arch / Palace Arch / Cathedral Arch / Heritage Centered Archetypes
    const isArchPortrait =
      template.slug === 'royal-red-gold' ||
      template.slug === 'emerald-nikah' ||
      template.slug === 'rajwada-royal-wedding' ||
      template.slug === 'white-roses' ||
      template.slug === 'noor';

    return (
      <section className="px-5 sm:px-10 pt-8 pb-6 text-center space-y-4">
        <Reveal
          variant="curtain-unveil"
          threshold={0}
          rootMargin="0px"
          disabled={instantReveal}
          className="space-y-4"
        >
          <WeddingTopOrnament slug={template.slug} accent={primary} secondary={secondary} />

          <p
            className="text-xs sm:text-sm font-semibold tracking-[0.14em]"
            style={{ color: isDark ? secondary : primary }}
          >
            {template.blessingText}
          </p>

          {template.slug === 'midnight-elegance' ? (
            <div
              className="w-16 h-16 mx-auto rounded-full border flex items-center justify-center text-lg font-semibold tracking-wider"
              style={{ borderColor: secondary, color: secondary, fontFamily: displayFont }}
            >
              {monogram}
            </div>
          ) : null}
        </Reveal>

        <Reveal
          variant="fade-in-up"
          delayMs={80}
          threshold={0}
          rootMargin="0px"
          disabled={instantReveal}
          className="space-y-1"
        >
          <p className="text-[11px] uppercase tracking-[0.26em]" style={{ color: mutedText }}>
            {template.category === 'muslim'
              ? invStrings.nikahTitle
              : template.category === 'christian'
                ? invStrings.christianTitle
                : invStrings.hinduTitle}
          </p>
          {invitation.textStyle ? (
            <Wedding3DText
              as="h1"
              text={`${invitation.groomName} & ${invitation.brideName}`}
              config={invitation.textStyle}
              templateSlug={template.slug}
              baseFontSizePx={44}
              className="font-bold leading-[1.15] text-balance"
            />
          ) : (
            <h1
              className="text-3xl sm:text-5xl font-bold leading-[1.15] text-balance"
              style={{ fontFamily: displayFont, color: isDark ? secondary : textCol }}
            >
              {invitation.groomName}
              <span
                className="mx-2 sm:mx-3 italic font-normal"
                style={{ color: isDark ? '#FFF' : secondary }}
              >
                &amp;
              </span>
              {invitation.brideName}
            </h1>
          )}
        </Reveal>

        {invitation.couplePhoto ? (
          <Reveal
            variant="scale-reveal"
            delayMs={150}
            threshold={0}
            rootMargin="0px"
            disabled={instantReveal}
            className="pt-2"
          >
            <div
              className={`mx-auto max-w-sm overflow-hidden border-2 shadow-md ${
                isArchPortrait
                  ? 'rounded-t-[160px] rounded-b-2xl'
                  : template.slug === 'floral-nikah' || template.slug === 'ivory-garden'
                    ? 'rounded-full aspect-square max-w-[260px]'
                    : 'rounded-2xl'
              }`}
              style={{ borderColor: secondary }}
            >
              <img
                src={invitation.couplePhoto}
                alt={coupleTitle}
                referrerPolicy="no-referrer"
                className="w-full h-full aspect-[4/3] object-cover"
              />
            </div>
          </Reveal>
        ) : null}

        <Reveal
          variant="fade-in-up"
          delayMs={200}
          threshold={0}
          rootMargin="0px"
          disabled={instantReveal}
        >
          <div
            className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-xs sm:text-sm font-medium border-y"
            style={{ borderColor: cardBorder, color: isDark ? '#FFF' : primary }}
          >
            <span>{formatLongDate(invitation.weddingDate)}</span>
            <span aria-hidden="true">·</span>
            <span>{invitation.weddingTime}</span>
          </div>
        </Reveal>
      </section>
    );
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl shadow-lg"
      style={{
        backgroundColor: canvas,
        backgroundImage: canvasBackdrop,
        color: textCol,
      }}
    >
      {/* ADMIN CODE STUDIO CUSTOM TEMPLATES (Sandboxed HTML/CSS/JS Runtime) */}
      {useCustomCodeTemplate ? (
        <CustomCodeTemplateRenderer
          invitation={invitation}
          template={template}
          personalizedGuest={personalizedGuest}
          previewMode={previewMode}
          compact={compact}
          canonicalUrl={canonicalUrl}
          qrDataUrl={qrDataUrl}
          waShareHref={waShareHref}
          copied={copied}
          onCopyLink={handleCopyLink}
          onOpenExportStudio={(t) => {
            setExportStudioTab(t);
            setExportStudioOpen(true);
          }}
          showRsvp={showRsvp}
          showWishes={showWishes}
          rsvpState={{
            name: rsvpName,
            setName: setRsvpName,
            phone: rsvpPhone,
            setPhone: setRsvpPhone,
            count: rsvpCount,
            setCount: setRsvpCount,
            attendance: rsvpAttendance,
            setAttendance: setRsvpAttendance,
            note: rsvpNote,
            setNote: setRsvpNote,
            submitting: rsvpSubmitting,
            feedback: rsvpFeedback,
            onSubmit: handleRsvpSubmit,
          }}
          wishState={{
            wishes: localWishes,
            name: wishName,
            setName: setWishName,
            text: wishText,
            setText: setWishText,
            submitting: wishSubmitting,
            feedback: wishFeedback,
            onSubmit: handleWishSubmit,
          }}
        />
      ) : useInteractiveWebsite ? (
        <InteractiveWeddingTemplates
          invitation={invitation}
          template={template}
          visibleEvents={visibleEvents}
          personalizedGuest={personalizedGuest}
          greetingPrimary={greetingText ? greetingText.primary : null}
          greetingSecondary={greetingText ? greetingText.secondary : null}
          locale={activeLocale}
          onChangeLocale={onChangeDisplayLocale}
          previewMode={previewMode}
          showOpeningInPreview={showOpeningInPreview}
          compact={compact}
          displayFont={displayFont}
          countdown={countdown}
          canonicalUrl={canonicalUrl}
          qrDataUrl={qrDataUrl}
          waShareHref={waShareHref}
          copied={copied}
          onCopyLink={handleCopyLink}
          onDownloadQr={handleDownloadQr}
          showCountdown={showCountdown}
          showMaps={showMaps}
          showGallery={showGallery}
          showRsvp={showRsvp}
          showWishes={showWishes}
          showQr={showQr}
          onLightbox={setLightboxImg}
          rsvpState={{
            name: rsvpName,
            setName: setRsvpName,
            phone: rsvpPhone,
            setPhone: setRsvpPhone,
            count: rsvpCount,
            setCount: setRsvpCount,
            attendance: rsvpAttendance,
            setAttendance: setRsvpAttendance,
            note: rsvpNote,
            setNote: setRsvpNote,
            submitting: rsvpSubmitting,
            feedback: rsvpFeedback,
            onSubmit: handleRsvpSubmit,
          }}
          wishState={{
            wishes: localWishes,
            name: wishName,
            setName: setWishName,
            text: wishText,
            setText: setWishText,
            submitting: wishSubmitting,
            feedback: wishFeedback,
            onSubmit: handleWishSubmit,
          }}
        />
      ) : useIndianLocalCard ? (
        <AuthenticIndian3DCardStage
          invitation={invitation}
          template={template}
          visibleEvents={visibleEvents}
          personalizedGuest={personalizedGuest}
          greetingText={greetingText ? greetingText.primary : null}
          countdown={countdown}
          canonicalUrl={canonicalUrl}
          qrDataUrl={qrDataUrl}
          waShareHref={waShareHref}
          copied={copied}
          onCopyLink={handleCopyLink}
          onDownloadQr={handleDownloadQr}
          showCountdown={showCountdown}
          showMaps={showMaps}
          showGallery={showGallery}
          showRsvp={showRsvp}
          showWishes={showWishes}
          showQr={showQr}
          compact={compact}
          previewMode={previewMode}
          showOpeningInPreview={showOpeningInPreview}
          onLightbox={setLightboxImg}
          onOpenExportStudio={(tab) => {
            setExportStudioTab(tab);
            setExportStudioOpen(true);
          }}
          rsvpState={{
            name: rsvpName,
            setName: setRsvpName,
            phone: rsvpPhone,
            setPhone: setRsvpPhone,
            count: rsvpCount,
            setCount: setRsvpCount,
            attendance: rsvpAttendance,
            setAttendance: setRsvpAttendance,
            note: rsvpNote,
            setNote: setRsvpNote,
            submitting: rsvpSubmitting,
            feedback: rsvpFeedback,
            onSubmit: handleRsvpSubmit,
          }}
          wishState={{
            wishes: localWishes,
            name: wishName,
            setName: setWishName,
            text: wishText,
            setText: setWishText,
            submitting: wishSubmitting,
            feedback: wishFeedback,
            onSubmit: handleWishSubmit,
          }}
        />
      ) : !curtainOpen && template.sections.openingScreen ? (
        <WeddingOpeningExperience
          style={activeOpeningStyle}
          groomName={invitation.groomName}
          brideName={invitation.brideName}
          blessingText={invitation.weddingTitle || template.blessingText}
          weddingDate={formatLongDate(invitation.weddingDate)}
          primaryColor={primary}
          accentColor={secondary}
          personalizedGuest={personalizedGuest}
          locale={activeLocale}
          onOpened={() => {
            setCurtainOpen(true);
            setMusicOpenTrigger((n) => n + 1);
          }}
        />
      ) : useIndianPatrikaBooklet ? (
        <div key="wedding-patrika-booklet" className={isHindiLocale ? 'ws-font-hi' : ''}>
          <IndianPatrikaBooklet
            invitation={invitation}
            template={template}
            visibleEvents={visibleEvents}
            personalizedGuest={personalizedGuest}
            greetingText={greetingText ? greetingText.primary : null}
            isDark={isDark}
            isHindiLocale={isHindiLocale}
            primary={primary}
            secondary={secondary}
            canvas={canvas}
            textCol={textCol}
            mutedText={mutedText}
            cardBg={cardBg}
            cardBorder={cardBorder}
            displayFont={displayFont}
            countdown={countdown}
            canonicalUrl={canonicalUrl}
            qrDataUrl={qrDataUrl}
            waShareHref={waShareHref}
            copied={copied}
            onCopyLink={handleCopyLink}
            onDownloadQr={handleDownloadQr}
            showCountdown={showCountdown}
            showMaps={showMaps}
            showGallery={showGallery}
            showRsvp={showRsvp}
            showWishes={showWishes}
            showQr={showQr}
            compact={compact}
            onLightbox={setLightboxImg}
            rsvpState={{
              name: rsvpName,
              setName: setRsvpName,
              phone: rsvpPhone,
              setPhone: setRsvpPhone,
              count: rsvpCount,
              setCount: setRsvpCount,
              attendance: rsvpAttendance,
              setAttendance: setRsvpAttendance,
              note: rsvpNote,
              setNote: setRsvpNote,
              submitting: rsvpSubmitting,
              feedback: rsvpFeedback,
              onSubmit: handleRsvpSubmit,
            }}
            wishState={{
              wishes: localWishes,
              name: wishName,
              setName: setWishName,
              text: wishText,
              setText: setWishText,
              submitting: wishSubmitting,
              feedback: wishFeedback,
              onSubmit: handleWishSubmit,
            }}
          />
        </div>
      ) : (
        <div key="wedding-open-frame" className={`${outerFrameClass} ${isHindiLocale ? 'ws-font-hi' : ''}`} style={{ borderColor: secondary }}>
          <div
            key="wedding-open-inner"
            className="rounded-xl overflow-hidden"
            style={
              template.slug === 'royal-red-gold' ||
              template.slug === 'traditional-ganesh-blessings' ||
              template.slug === 'rajwada-royal-wedding'
                ? {
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: `${secondary}80`,
                  }
                : undefined
            }
          >
            {/* PERSONALIZED GUEST WELCOME PLAQUE (Displayed when opened via ?guest=<token> or previewed per guest) */}
            {personalizedGuest && greetingText ? (
              <div className="px-4 sm:px-8 pt-6 pb-1">
                <div
                  className="max-w-xl mx-auto rounded-2xl border px-5 py-4 text-center space-y-1.5 shadow-sm ws-guest-welcome-shimmer"
                  style={{
                    backgroundColor: isDark ? 'rgba(198,161,91,0.10)' : 'rgba(198,161,91,0.12)',
                    borderColor: secondary,
                  }}
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.26em]"
                    style={{ color: isDark ? secondary : primary }}
                  >
                    {invStrings.guestWelcomeEyebrow}
                  </p>
                  <p
                    className="text-xl sm:text-2xl font-semibold leading-snug"
                    style={{
                      fontFamily: isHindiLocale
                        ? '"Noto Sans Devanagari", "Playfair Display", serif'
                        : displayFont,
                      color: isDark ? '#FAF7F2' : textCol,
                    }}
                  >
                    {greetingText.primary}
                  </p>
                  {greetingText.secondary ? (
                    <p className="text-xs font-medium opacity-85" style={{ color: isDark ? secondary : primary }}>
                      {greetingText.secondary}
                    </p>
                  ) : null}
                  {personalizedGuest.familyName ? (
                    <p className="text-xs italic opacity-85" style={{ color: mutedText }}>
                      {personalizedGuest.familyName}
                    </p>
                  ) : null}
                  {personalizedGuest.rsvpStatus && personalizedGuest.rsvpStatus !== 'pending' ? (
                    <p
                      className="text-[11px] font-semibold pt-1.5 mt-1 border-t inline-flex items-center gap-1"
                      style={{ borderColor: cardBorder, color: isDark ? secondary : primary }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{invStrings.alreadyRsvpedNote}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* 1. HERO & COUPLE NAMES */}
            {renderHeroSection()}

            {/* 2. FAMILY INVITATION MESSAGE */}
            <section className="px-5 sm:px-10 py-6 text-center max-w-2xl mx-auto space-y-4">
              {invitation.weddingTitle ? (
                <p
                  className="text-xs font-semibold uppercase tracking-[0.24em]"
                  style={{ color: isDark ? secondary : primary }}
                >
                  {invitation.weddingTitle}
                </p>
              ) : null}
              <Reveal variant="curtain-unveil" disabled={instantReveal}>
                <WeddingSectionDivider color={secondary} />
              </Reveal>
              <Reveal variant="fade-in-up" delayMs={60} disabled={instantReveal} className="space-y-2.5">
                {activeLocale === 'hi' ? (
                  <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: textCol }}>
                    {invitation.invitationMessageHi?.trim() ||
                      invStrings.cordiallyInviteDefault}
                  </p>
                ) : activeLocale === 'bilingual' ? (
                  <>
                    <p className="text-sm sm:text-[15px] leading-relaxed font-medium" style={{ color: textCol }}>
                      {invitation.invitationMessageHi?.trim() ||
                        'आपको हमारे विवाह समारोह में सादर आमंत्रित करते हैं।'}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed opacity-85" style={{ color: mutedText }}>
                      {invitation.invitationMessageEn?.trim() ||
                        invitation.familyMessage ||
                        'We cordially invite you to celebrate our wedding.'}
                    </p>
                  </>
                ) : (
                  <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: textCol }}>
                    {invitation.invitationMessageEn?.trim() ||
                      invitation.familyMessage ||
                      invStrings.cordiallyInviteDefault}
                  </p>
                )}
                {activeLocale === 'hi' && invitation.familyMessage && invitation.familyMessage !== invitation.invitationMessageHi ? (
                  <p className="text-xs leading-relaxed opacity-80" style={{ color: mutedText }}>
                    {invitation.familyMessage}
                  </p>
                ) : null}
              </Reveal>
              {(invitation.groomParents || invitation.brideParents) ? (
                <RevealGroup
                  variant="scale-reveal"
                  staggerMs={95}
                  disabled={instantReveal}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
                >
                  {invitation.groomParents ? (
                    <RevealItem index={0}>
                      <div
                        className="rounded-xl p-4 border text-center h-full"
                        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                      >
                        <p
                          className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-1"
                          style={{ color: isDark ? secondary : primary }}
                        >
                          {invStrings.groomFamily}
                        </p>
                        <p className="text-xs sm:text-sm font-medium">{invitation.groomParents}</p>
                      </div>
                    </RevealItem>
                  ) : null}
                  {invitation.brideParents ? (
                    <RevealItem index={1}>
                      <div
                        className="rounded-xl p-4 border text-center h-full"
                        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                      >
                        <p
                          className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-1"
                          style={{ color: isDark ? secondary : primary }}
                        >
                          {invStrings.brideFamily}
                        </p>
                        <p className="text-xs sm:text-sm font-medium">{invitation.brideParents}</p>
                      </div>
                    </RevealItem>
                  ) : null}
                </RevealGroup>
              ) : null}

              {/* Optional individual Groom & Bride portraits */}
              {(invitation.groomPhoto && invitation.groomPhoto !== invitation.couplePhoto) ||
              (invitation.bridePhoto && invitation.bridePhoto !== invitation.couplePhoto) ? (
                <RevealGroup
                  variant="scale-reveal"
                  staggerMs={100}
                  disabled={instantReveal}
                  className="grid grid-cols-2 gap-4 pt-3 max-w-md mx-auto"
                >
                  {invitation.groomPhoto ? (
                    <RevealItem index={0} className="space-y-1.5">
                      <img
                        src={invitation.groomPhoto}
                        alt={invitation.groomName}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-square object-cover rounded-xl border"
                        style={{ borderColor: secondary }}
                      />
                      <p className="text-xs font-semibold">{invitation.groomName}</p>
                    </RevealItem>
                  ) : null}
                  {invitation.bridePhoto ? (
                    <RevealItem index={1} className="space-y-1.5">
                      <img
                        src={invitation.bridePhoto}
                        alt={invitation.brideName}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-square object-cover rounded-xl border"
                        style={{ borderColor: secondary }}
                      />
                      <p className="text-xs font-semibold">{invitation.brideName}</p>
                    </RevealItem>
                  ) : null}
                </RevealGroup>
              ) : null}
            </section>

            {/* 3. LIVE COUNTDOWN */}
            {showCountdown ? (
              <section className="px-5 sm:px-10 py-6">
                <Reveal
                  variant="float-entrance"
                  disabled={instantReveal}
                  className="max-w-xl mx-auto rounded-2xl border p-5 sm:p-6 text-center"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.22em] mb-3"
                    style={{ color: isDark ? secondary : primary }}
                  >
                    {countdown.passed ? invStrings.countdownArrived : invStrings.countdownHeading}
                  </p>
                  <RevealGroup
                    variant="scale-reveal"
                    staggerMs={70}
                    baseDelayMs={60}
                    disabled={instantReveal}
                    className="grid grid-cols-4 gap-2 sm:gap-4"
                  >
                    {[
                      { label: invStrings.days, val: countdown.days },
                      { label: invStrings.hours, val: countdown.hours },
                      { label: invStrings.mins, val: countdown.minutes },
                      { label: invStrings.secs, val: countdown.seconds },
                    ].map((unit, idx) => (
                      <RevealItem
                        key={unit.label}
                        index={idx}
                        className="rounded-xl py-3 px-2 border"
                        style={{
                          borderColor: cardBorder,
                          backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : `${primary}08`,
                        }}
                      >
                        <div
                          className="text-2xl sm:text-3xl font-bold font-mono tabular-nums"
                          style={{ color: isDark ? secondary : primary }}
                        >
                          {String(unit.val).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider mt-0.5" style={{ color: mutedText }}>
                          {unit.label}
                        </div>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                </Reveal>
              </section>
            ) : null}

            {/* 4. WEDDING EVENTS SCHEDULE — 4 Distinct Architectural Layouts */}
            {template.sections.events && visibleEvents.length > 0 ? (
              <section className="px-5 sm:px-10 py-6 max-w-3xl mx-auto">
                <Reveal variant="fade-in-up" disabled={instantReveal} className="text-center mb-6">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: isDark ? secondary : primary }}
                  >
                    {invStrings.eventsEyebrow}
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-semibold mt-1"
                    style={{ fontFamily: displayFont }}
                  >
                    {invStrings.eventsHeading}
                  </h2>
                </Reveal>

                {/* LAYOUT A: Royal Ceremonial Timeline Spine */}
                {eventLayoutStyle === 'timeline' ? (
                  <div className="relative pl-6 sm:pl-8 space-y-5">
                    <span
                      className="absolute left-2 sm:left-3 top-2 bottom-2 w-px"
                      style={{ backgroundColor: `${secondary}70` }}
                      aria-hidden="true"
                    />
                    {visibleEvents.map((evt, idx) => (
                      <Reveal
                        key={evt.id}
                        variant="fade-in-up"
                        delayMs={(idx % 4) * 75}
                        disabled={instantReveal}
                        className="relative"
                      >
                        <span
                          className="absolute -left-[22px] sm:-left-[26px] top-5 w-3 h-3 rotate-45"
                          style={{
                            backgroundColor: secondary,
                            borderWidth: '2px',
                            borderStyle: 'solid',
                            borderColor: canvas,
                          }}
                          aria-hidden="true"
                        />
                        <div
                          className="rounded-2xl border overflow-hidden"
                          style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                        >
                          <div className={`grid grid-cols-1 ${evt.imageUrl && !compact ? 'sm:grid-cols-12' : ''}`}>
                            {evt.imageUrl ? (
                              <div className={compact ? 'h-36' : 'sm:col-span-4 h-40 sm:h-auto'}>
                                <img
                                  src={evt.imageUrl}
                                  alt={evt.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : null}
                            <div className={`${evt.imageUrl && !compact ? 'sm:col-span-8' : ''} p-4 sm:p-5 space-y-2`}>
                              <div className="flex items-baseline justify-between gap-2">
                                <h3
                                  className="text-lg font-semibold"
                                  style={{ fontFamily: displayFont, color: isDark ? secondary : primary }}
                                >
                                  <span className="font-mono text-xs opacity-70 mr-2">
                                    0{idx + 1}
                                  </span>
                                  {evt.name}
                                </h3>
                                <span className="text-xs font-mono tabular-nums" style={{ color: mutedText }}>
                                  {evt.time}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: mutedText }}>
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5" style={{ color: secondary }} />
                                  <span>{formatLongDate(evt.date)}</span>
                                </span>
                              </div>
                              {evt.venue ? (
                                <p className="text-xs font-medium inline-flex items-start gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: secondary }} />
                                  <span>{evt.venue}</span>
                                </p>
                              ) : null}
                              {evt.description ? (
                                <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                                  {evt.description}
                                </p>
                              ) : null}
                              {evt.dressCode ? (
                                <p className="text-[11px] font-medium" style={{ color: isDark ? secondary : primary }}>
                                  Dress Code: {evt.dressCode}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                ) : eventLayoutStyle === 'editorial' ? (
                  /* LAYOUT B: Hairline Magazine / Minimal Editorial Schedule Strip */
                  <RevealGroup
                    variant="fade-in-up"
                    staggerMs={80}
                    disabled={instantReveal}
                    className="divide-y border-y"
                    style={{ borderColor: cardBorder }}
                  >
                    {visibleEvents.map((evt, idx) => (
                      <RevealItem
                        key={evt.id}
                        index={idx}
                        className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-5 items-start"
                        style={{ borderColor: cardBorder }}
                      >
                        <div className="sm:col-span-3 space-y-0.5">
                          <span
                            className="font-mono text-2xl font-light block leading-none"
                            style={{ color: secondary }}
                          >
                            0{idx + 1}
                          </span>
                          <p className="text-[11px] font-medium pt-1" style={{ color: mutedText }}>
                            {formatLongDate(evt.date)}
                          </p>
                          <p className="text-xs font-mono font-semibold" style={{ color: primary }}>
                            {evt.time}
                          </p>
                        </div>
                        <div className="sm:col-span-9 space-y-1.5">
                          <h3
                            className="text-xl sm:text-2xl font-semibold leading-tight"
                            style={{ fontFamily: displayFont, color: textCol }}
                          >
                            {evt.name}
                          </h3>
                          {evt.venue ? (
                            <p className="text-xs font-medium inline-flex items-center gap-1.5" style={{ color: primary }}>
                              <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: secondary }} />
                              <span>{evt.venue}</span>
                            </p>
                          ) : null}
                          {evt.description ? (
                            <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                              {evt.description}
                            </p>
                          ) : null}
                          {evt.dressCode ? (
                            <p className="text-[11px] font-medium" style={{ color: primary }}>
                              {invStrings.dressCode}: {evt.dressCode}
                            </p>
                          ) : null}
                        </div>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                ) : eventLayoutStyle === 'tiles' ? (
                  /* LAYOUT C: Symmetrical Dual-Column Architectural Tiles (Nocturne / Arabesque) */
                  <RevealGroup
                    variant="float-entrance"
                    staggerMs={85}
                    disabled={instantReveal}
                    className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}
                  >
                    {visibleEvents.map((evt, idx) => (
                      <RevealItem
                        key={evt.id}
                        index={idx}
                        className="rounded-2xl border p-5 text-center space-y-2.5 flex flex-col justify-between"
                        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                      >
                        <div className="space-y-2">
                          <p
                            className="text-[10px] font-mono uppercase tracking-[0.22em]"
                            style={{ color: secondary }}
                          >
                            {evt.time}
                          </p>
                          <h3
                            className="text-xl font-semibold"
                            style={{ fontFamily: displayFont, color: isDark ? '#FAF7F2' : primary }}
                          >
                            {evt.name}
                          </h3>
                          <p className="text-xs" style={{ color: mutedText }}>
                            {formatLongDate(evt.date)}
                          </p>
                          {evt.description ? (
                            <p className="text-xs leading-relaxed pt-1" style={{ color: mutedText }}>
                              {evt.description}
                            </p>
                          ) : null}
                          {evt.dressCode ? (
                            <p className="text-[11px] font-medium pt-0.5" style={{ color: secondary }}>
                              {invStrings.dressCode}: {evt.dressCode}
                            </p>
                          ) : null}
                        </div>
                        {evt.venue ? (
                          <p
                            className="text-[11px] font-medium pt-3 border-t inline-flex items-center justify-center gap-1"
                            style={{ borderColor: cardBorder, color: isDark ? secondary : primary }}
                          >
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span>{evt.venue}</span>
                          </p>
                        ) : null}
                      </RevealItem>
                    ))}
                  </RevealGroup>
                ) : (
                  /* LAYOUT D: Botanical / Coastal Romantic Photo Cards */
                  <RevealGroup
                    variant="scale-reveal"
                    staggerMs={85}
                    disabled={instantReveal}
                    className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}
                  >
                    {visibleEvents.map((evt, idx) => (
                      <RevealItem
                        key={evt.id}
                        index={idx}
                        className="rounded-[24px] border overflow-hidden flex flex-col"
                        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                      >
                        {evt.imageUrl ? (
                          <div className="h-36 overflow-hidden">
                            <img
                              src={evt.imageUrl}
                              alt={evt.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : null}
                        <div className="p-4 sm:p-5 space-y-2 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3
                              className="text-xl italic font-semibold"
                              style={{ fontFamily: displayFont, color: primary }}
                            >
                              {evt.name}
                            </h3>
                            <span className="text-[11px] font-mono" style={{ color: mutedText }}>
                              {evt.time}
                            </span>
                          </div>
                          <p className="text-xs inline-flex items-center gap-1.5" style={{ color: mutedText }}>
                            <Calendar className="w-3.5 h-3.5" style={{ color: secondary }} />
                            <span>{formatLongDate(evt.date)}</span>
                          </p>
                          {evt.venue ? (
                            <p className="text-xs font-medium inline-flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: secondary }} />
                              <span>{evt.venue}</span>
                            </p>
                          ) : null}
                          {evt.description ? (
                            <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                              {evt.description}
                            </p>
                          ) : null}
                          {evt.dressCode ? (
                            <p className="text-[11px] font-medium" style={{ color: primary }}>
                              Dress Code: {evt.dressCode}
                            </p>
                          ) : null}
                        </div>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                )}
              </section>
            ) : null}

            {/* 5. VENUE & GOOGLE MAPS */}
            <section className="px-5 sm:px-10 py-6 max-w-2xl mx-auto">
              <Reveal
                variant="scale-reveal"
                disabled={instantReveal}
                className="rounded-2xl border p-6 text-center space-y-3"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}
              >
                <MapPin className="w-6 h-6 mx-auto" style={{ color: isDark ? secondary : primary }} />
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: isDark ? secondary : primary }}
                >
                  {invStrings.venueEyebrow}
                </p>
                <h3 className="text-xl sm:text-2xl font-semibold" style={{ fontFamily: displayFont }}>
                  {invitation.weddingVenue}
                </h3>
                {invitation.venueCity ? (
                  <p className="text-xs sm:text-sm" style={{ color: mutedText }}>
                    {invitation.venueCity}
                  </p>
                ) : null}
                {invitation.venueDirections ? (
                  <p className="text-xs leading-relaxed max-w-md mx-auto" style={{ color: mutedText }}>
                    {invitation.venueDirections}
                  </p>
                ) : null}
                {showMaps && safeMapHref ? (
                  <div className="pt-2">
                    <a
                      href={safeMapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white transition-opacity hover:opacity-90 min-h-[44px]"
                      style={{ backgroundColor: primary }}
                    >
                      <MapPin className="w-4 h-4" />
                      <span>{invStrings.openMaps}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ) : null}
              </Reveal>
            </section>

            {/* 6. PHOTO GALLERY — 4 Template-Specific Framing Styles */}
            {showGallery ? (
              <section className="px-5 sm:px-10 py-6 max-w-3xl mx-auto">
                <Reveal variant="fade-in-up" disabled={instantReveal} className="text-center mb-5">
                  <p
                    className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                    style={{ color: isDark ? secondary : primary }}
                  >
                    {invStrings.galleryEyebrow}
                  </p>
                  <h2 className="text-2xl font-semibold mt-1" style={{ fontFamily: displayFont }}>
                    {invStrings.galleryHeading}
                  </h2>
                </Reveal>

                {galleryLayoutStyle === 'postcard' ? (
                  <RevealGroup
                    variant="float-entrance"
                    staggerMs={80}
                    disabled={instantReveal}
                    className={`grid grid-cols-2 ${compact ? '' : 'sm:grid-cols-3'} gap-4`}
                  >
                    {invitation.galleryPhotos.map((ph, idx) => (
                      <RevealItem key={ph.id} index={idx}>
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ url: ph.url, caption: ph.caption })}
                          className="w-full group bg-white p-2 pb-5 rounded-xl shadow-md border text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                          style={{
                            borderColor: cardBorder,
                            transform: idx % 2 === 0 ? 'rotate(-1deg)' : 'rotate(1deg)',
                          }}
                        >
                          <div className="aspect-[4/3] overflow-hidden rounded-lg">
                            <img
                              src={ph.url}
                              alt={ph.caption || coupleTitle}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                          {ph.caption ? (
                            <p
                              className="mt-2.5 text-xs italic text-[#241B19] truncate px-1"
                              style={{ fontFamily: displayFont }}
                            >
                              {ph.caption}
                            </p>
                          ) : null}
                        </button>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                ) : galleryLayoutStyle === 'masonry' ? (
                  <RevealGroup
                    variant="scale-reveal"
                    staggerMs={80}
                    disabled={instantReveal}
                    className={`grid grid-cols-2 ${compact ? '' : 'sm:grid-cols-3'} gap-3`}
                  >
                    {invitation.galleryPhotos.map((ph, idx) => (
                      <RevealItem
                        key={ph.id}
                        index={idx}
                        className={idx === 0 && !compact ? 'col-span-2' : ''}
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ url: ph.url, caption: ph.caption })}
                          className={`w-full group relative overflow-hidden border cursor-pointer text-left block ${
                            idx === 0 && !compact ? 'aspect-[16/9]' : 'aspect-[4/3]'
                          }`}
                          style={{ borderColor: cardBorder }}
                        >
                          <img
                            src={ph.url}
                            alt={ph.caption || coupleTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {ph.caption ? (
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 py-2 text-[11px] text-white truncate">
                              {ph.caption}
                            </span>
                          ) : null}
                        </button>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                ) : (
                  <RevealGroup
                    variant="scale-reveal"
                    staggerMs={80}
                    disabled={instantReveal}
                    className={`grid grid-cols-2 ${compact ? '' : 'sm:grid-cols-3'} gap-3.5`}
                  >
                    {invitation.galleryPhotos.map((ph, idx) => (
                      <RevealItem key={ph.id} index={idx}>
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ url: ph.url, caption: ph.caption })}
                          className={`w-full group relative overflow-hidden border cursor-pointer text-left block ${
                            galleryLayoutStyle === 'arched'
                              ? 'rounded-t-[110px] rounded-b-xl aspect-[3/4]'
                              : 'rounded-xl aspect-[4/3]'
                          }`}
                          style={{ borderColor: secondary }}
                        >
                          <img
                            src={ph.url}
                            alt={ph.caption || coupleTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {ph.caption ? (
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 py-2 text-[11px] text-white truncate text-center">
                              {ph.caption}
                            </span>
                          ) : null}
                        </button>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                )}
              </section>
            ) : null}

            {/* 7. RSVP FORM */}
            {showRsvp ? (
              <section className="px-5 sm:px-10 py-6 max-w-xl mx-auto">
                <Reveal
                  variant="fade-in-up"
                  disabled={instantReveal}
                  className="rounded-2xl border p-5 sm:p-6 space-y-4"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                >
                  <div className="text-center">
                    <Users className="w-5 h-5 mx-auto mb-1" style={{ color: isDark ? secondary : primary }} />
                    <h2 className="text-2xl font-semibold" style={{ fontFamily: displayFont }}>
                      {invStrings.rsvpHeading}
                    </h2>
                    <p className="text-xs mt-1" style={{ color: mutedText }}>
                      {invStrings.rsvpSubtitle}
                    </p>
                  </div>
                  <form onSubmit={handleRsvpSubmit} className="space-y-3 text-left">
                    {/* Hidden anti-spam honeypot */}
                    <input
                      type="text"
                      name="website_url"
                      value={rsvpTrap}
                      onChange={(e) => setRsvpTrap(e.target.value)}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">{invStrings.rsvpNameLabel}</label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder={invStrings.rsvpNamePlaceholder}
                          className="w-full rounded-lg border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[44px]"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className="block text-[11px] font-semibold mb-1">
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {invStrings.rsvpPhoneLabel}
                            </span>
                          </label>
                          <input
                            type="tel"
                            maxLength={24}
                            value={rsvpPhone}
                            onChange={(e) => setRsvpPhone(e.target.value)}
                            placeholder="Optional"
                            className="w-full rounded-lg border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[44px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">{invStrings.rsvpGuestsLabel}</label>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={rsvpCount}
                            onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                            className="w-full rounded-lg border px-2.5 py-2.5 text-xs bg-white text-slate-900 border-slate-300 font-mono tabular-nums min-h-[44px]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          ['attending', invStrings.rsvpAttending],
                          ['maybe', invStrings.rsvpMaybe],
                          ['not_attending', invStrings.rsvpNotAttending],
                        ] as const
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setRsvpAttendance(val)}
                          className="px-2 py-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer min-h-[44px]"
                          style={{
                            backgroundColor: rsvpAttendance === val ? primary : 'transparent',
                            color: rsvpAttendance === val ? '#FFF' : textCol,
                            borderColor: rsvpAttendance === val ? primary : cardBorder,
                          }}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    {/* Optional Ceremony Selection */}
                    {visibleEvents.length > 0 && rsvpAttendance !== 'not_attending' ? (
                      <div>
                        <label className="block text-[11px] font-semibold mb-1.5">
                          {invStrings.rsvpEventsPrompt}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {visibleEvents.map((evt) => {
                            const selected = rsvpSelectedEvents.includes(evt.name);
                            return (
                              <button
                                key={evt.id}
                                type="button"
                                onClick={() =>
                                  setRsvpSelectedEvents((prev) =>
                                    prev.includes(evt.name)
                                      ? prev.filter((item) => item !== evt.name)
                                      : [...prev, evt.name]
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer"
                                style={{
                                  backgroundColor: selected ? primary : 'transparent',
                                  color: selected ? '#FFF' : textCol,
                                  borderColor: selected ? primary : cardBorder,
                                }}
                              >
                                {evt.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {/* Optional Custom RSVP Questions configured by couple */}
                    {(invitation.rsvpQuestions || []).map((q, qIdx) => (
                      <div key={`rsvp-q-${qIdx}`}>
                        <label className="block text-[11px] font-semibold mb-1">{q}</label>
                        <input
                          type="text"
                          maxLength={180}
                          value={rsvpCustomAnswers[q] || ''}
                          onChange={(e) =>
                            setRsvpCustomAnswers((prev) => ({ ...prev, [q]: e.target.value }))
                          }
                          placeholder="Your response..."
                          className="w-full rounded-lg border px-3 py-2 text-xs bg-white text-slate-900 border-slate-300 min-h-[42px]"
                        />
                      </div>
                    ))}

                    <div>
                      <label className="block text-[11px] font-semibold mb-1">{invStrings.rsvpNoteLabel}</label>
                      <input
                        type="text"
                        maxLength={240}
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder={invStrings.rsvpNotePlaceholder}
                        className="w-full rounded-lg border px-3 py-2.5 text-xs bg-white text-slate-900 border-slate-300 min-h-[44px]"
                      />
                    </div>
                    {rsvpFeedback ? (
                      <p
                        className={`text-xs font-medium ${
                          rsvpFeedback.ok ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {rsvpFeedback.text}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[44px] disabled:opacity-60"
                      style={{ backgroundColor: primary }}
                    >
                      <Send className="w-4 h-4" />
                      <span>{rsvpSubmitting ? invStrings.rsvpSubmitting : invStrings.rsvpSubmit}</span>
                    </button>
                  </form>
                </Reveal>
              </section>
            ) : null}

            {/* 8. GUEST WISHES WALL */}
            {showWishes ? (
              <section className="px-5 sm:px-10 py-6 max-w-2xl mx-auto space-y-4">
                <Reveal variant="fade-in-up" disabled={instantReveal} className="text-center">
                  <MessageSquareHeart
                    className="w-5 h-5 mx-auto mb-1"
                    style={{ color: isDark ? secondary : primary }}
                  />
                  <h2 className="text-2xl font-semibold" style={{ fontFamily: displayFont }}>
                    {invStrings.wishesHeading}
                  </h2>
                </Reveal>

                <Reveal variant="fade-in-up" delayMs={60} disabled={instantReveal}>
                  <form
                    onSubmit={handleWishSubmit}
                    className="rounded-2xl border p-4 sm:p-5 space-y-3"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                  <input
                    type="text"
                    name="company_site"
                    value={wishTrap}
                    onChange={(e) => setWishTrap(e.target.value)}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={wishName}
                      onChange={(e) => setWishName(e.target.value)}
                      placeholder={invStrings.wishNamePlaceholder}
                      className="rounded-lg border px-3 py-2 text-xs bg-white text-slate-900 border-slate-300 min-h-[44px]"
                    />
                    <input
                      type="text"
                      required
                      maxLength={320}
                      value={wishText}
                      onChange={(e) => setWishText(e.target.value)}
                      placeholder={invStrings.wishMessagePlaceholder}
                      className="sm:col-span-2 rounded-lg border px-3 py-2 text-xs bg-white text-slate-900 border-slate-300 min-h-[44px]"
                    />
                  </div>
                  {wishFeedback ? (
                    <p className={`text-xs font-medium ${wishFeedback.ok ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {wishFeedback.text}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={wishSubmitting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer min-h-[44px]"
                    style={{ backgroundColor: primary }}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>{wishSubmitting ? invStrings.wishPosting : invStrings.wishSubmit}</span>
                  </button>
                </form>
                </Reveal>

                {localWishes.length > 0 ? (
                  <RevealGroup
                    variant="float-entrance"
                    staggerMs={70}
                    disabled={instantReveal}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {localWishes.slice(0, 8).map((w, idx) => (
                      <RevealItem
                        key={w.id}
                        index={idx}
                        className="rounded-xl border p-4 space-y-1.5"
                        style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                      >
                        <p className="text-xs leading-relaxed italic">&ldquo;{w.message}&rdquo;</p>
                        <p className="text-[11px] font-semibold" style={{ color: isDark ? secondary : primary }}>
                          — {w.guestName}
                        </p>
                      </RevealItem>
                    ))}
                  </RevealGroup>
                ) : null}
              </section>
            ) : null}

            {/* 9. CUSTOM CLOSING MESSAGE + WHATSAPP SHARING + QR CODE */}
            <section className="px-5 sm:px-10 pt-4 pb-8 max-w-2xl mx-auto text-center space-y-5">
              <Reveal variant="fade-in-up" disabled={instantReveal} className="space-y-5">
                {invitation.customMessage ? (
                  <p className="text-sm italic leading-relaxed" style={{ color: mutedText }}>
                    &ldquo;{invitation.customMessage}&rdquo;
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={waShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#16A34A] text-white hover:bg-[#15803D] transition-colors min-h-[44px]"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{invStrings.shareWhatsApp}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[44px]"
                    style={{ borderColor: cardBorder, color: textCol, backgroundColor: cardBg }}
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? invStrings.linkCopied : invStrings.copyLink}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportStudioTab('pdf');
                      setExportStudioOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer min-h-[44px]"
                    style={{ backgroundColor: primary }}
                  >
                    <FileText className="w-4 h-4" />
                    <span>
                      {isHindiLocale ? 'प्रिंट PDF पत्रिका' : 'Printable PDF Booklet'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportStudioTab('png');
                      setExportStudioOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[44px]"
                    style={{ borderColor: secondary, color: isDark ? secondary : primary, backgroundColor: cardBg }}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>
                      {isHindiLocale ? '3D कार्ड इमेज (PNG)' : '3D Card Image (PNG)'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportStudioTab('video');
                      setExportStudioOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[44px]"
                    style={{ borderColor: cardBorder, color: textCol, backgroundColor: cardBg }}
                  >
                    <Film className="w-4 h-4" />
                    <span>{isHindiLocale ? 'एनिमेटेड वीडियो' : 'Animated Video'}</span>
                  </button>
                </div>
              </Reveal>

              {showQr && qrDataUrl ? (
                <Reveal variant="scale-reveal" delayMs={80} disabled={instantReveal}>
                  <div
                    className="inline-flex flex-col sm:flex-row items-center gap-4 rounded-2xl border p-4 mx-auto"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}
                  >
                    <img
                      src={qrDataUrl}
                      alt={`QR Code for ${coupleTitle} Wedding Invitation`}
                      className="w-28 h-28 rounded-lg bg-white p-1.5 border border-slate-200"
                    />
                    <div className="text-center sm:text-left space-y-1.5">
                      <p className="text-xs font-bold inline-flex items-center gap-1.5">
                        <QrCode className="w-3.5 h-3.5" style={{ color: secondary }} />
                        <span>{invStrings.scanQrHeading}</span>
                      </p>
                      <p className="text-[11px] max-w-[200px]" style={{ color: mutedText }}>
                        {invStrings.scanQrDesc}
                      </p>
                      <button
                        type="button"
                        onClick={handleDownloadQr}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-white cursor-pointer"
                        style={{ backgroundColor: primary }}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{invStrings.downloadQr}</span>
                      </button>
                    </div>
                  </div>
                </Reveal>
              ) : null}

              <div className="pt-4 border-t text-[11px]" style={{ borderColor: cardBorder, color: mutedText }}>
                {invStrings.craftedBy}{' '}
                <span className="font-semibold" style={{ color: isDark ? secondary : primary }}>
                  HK COMPUTERS Digital Wedding Invitations
                </span>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Gallery Lightbox */}
      {lightboxImg ? (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-[#07152F] rounded-2xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImg(null)}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImg.url}
              alt={lightboxImg.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            {lightboxImg.caption ? (
              <p className="p-3 text-center text-xs text-white/90">{lightboxImg.caption}</p>
            ) : null}
          </div>
        </div>
      ) : null}
      {/* Persistent 3D Floating Wedding Music Dock (Seamless across Opening -> Full Invitation) */}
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
              autoStartTrigger={musicOpenTrigger}
              autoStartOnMount={!previewMode && !template.sections.openingScreen}
              fadeInDurationMs={3000}
              startMode={invitation.musicStartMode || 'on_envelope_open'}
              durationSec={invitation.musicDurationSec || 0}
              accentColor={secondary}
              darkSurface={isDark}
              variant={useIndianPatrikaBooklet ? 'royal_crest' : 'pill'}
            />
          </div>
        </div>
      ) : null}

      {/* Unified 3D Print-Ready Export Studio Modal (for classic/heritage templates) */}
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
