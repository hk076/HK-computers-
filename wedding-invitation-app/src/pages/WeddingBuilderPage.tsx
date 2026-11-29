import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  Heart,
  ImagePlus,
  Loader2,
  MapPin,
  Maximize2,
  Monitor,
  Music,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { useWeddingAuth } from '../context/WeddingAuthContext.tsx';
import type {
  PublicWeddingCatalogPayload,
  WeddingBackgroundStyle,
  WeddingCategorySlug,
  WeddingEvent,
  WeddingFamilyDetails,
  WeddingGreetingStyle,
  WeddingHindiWritingStyle,
  WeddingInvitation,
  WeddingLanguage,
  WeddingMusicStartMode,
  WeddingOpeningStyle,
  WeddingOrder,
  WeddingPackage,
  WeddingTemplate,
  WeddingTraditionalMotif,
  WeddingTypographyStyle,
} from '../types/wedding.ts';
import {
  createBlankDraftInvitation,
  createDemoInvitations,
  INITIAL_WEDDING_ADDONS,
  INITIAL_WEDDING_CATEGORIES,
  INITIAL_WEDDING_PACKAGES,
  INITIAL_WEDDING_SETTINGS,
  INITIAL_WEDDING_TEMPLATES,
  PRESET_EVENT_NAMES,
  WEDDING_OPENING_EXPERIENCES,
} from '../data/weddingSeed.ts';
import {
  CURATED_CLOSING_BLESSINGS,
  CURATED_GANESH_VANDANA_SHLOKAS,
  HINDI_WRITING_STYLES,
  TRADITIONAL_HINDI_FUNCTION_CHIPS,
  TRADITIONAL_MOTIF_OPTIONS,
  createTraditionalHindiTimeline,
  isIndianHeritageTemplate,
} from '../data/indianCardPresets.ts';
import {
  DEFAULT_STORY_MILESTONES,
  getDefaultMusicTrackForTemplate,
  isInteractiveWebsiteTemplate,
} from '../data/interactiveTemplatesData.ts';
import {
  formatPersonalizedGreeting,
  wt,
} from '../data/weddingI18n.ts';
import { WeddingInvitationRenderer } from '../components/wedding/WeddingInvitationRenderer.tsx';
import { WeddingPreviewModal } from '../components/wedding/WeddingPreviewModal.tsx';
import { WeddingMusicStudioPanel } from '../components/wedding/WeddingMusicStudioPanel.tsx';
import { WeddingTextStyleStudio } from '../components/wedding/WeddingTextStyleStudio.tsx';
import { WeddingMultiPageEditor } from '../components/wedding/WeddingMultiPageEditor.tsx';
import {
  HINDI_EVENT_ICON_OPTIONS,
  createDefaultPagesForLocalTemplate,
  getIndianLocalCardDesign,
  isIndianLocalCardTemplate,
} from '../data/indianLocalCardTemplates.ts';
import {
  WeddingExportStudioModal,
  type ExportStudioTab,
} from '../components/wedding/WeddingExportStudioModal.tsx';
import {
  WeddingBackBar,
  WeddingLanguageSwitcher,
} from '../components/wedding/WeddingNavigationControls.tsx';

type BuilderStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

const STUDIO_STEPS: { num: BuilderStep; short: string; title: string }[] = [
  { num: 1, short: 'Template', title: 'Choose Template' },
  { num: 2, short: 'Couple', title: 'Couple Details' },
  { num: 3, short: 'Family', title: 'Family Details' },
  { num: 4, short: 'Events', title: 'Wedding Events' },
  { num: 5, short: 'Venue', title: 'Venue & Maps' },
  { num: 6, short: 'Photos', title: 'Photos & Gallery' },
  { num: 7, short: 'Style', title: 'Personalization & Opening' },
  { num: 8, short: 'RSVP', title: 'RSVP & Guest Controls' },
  { num: 9, short: 'Preview', title: 'Live Preview' },
  { num: 10, short: 'Checkout', title: 'Package, Add-ons & Payment' },
];

const THEME_SWATCHES = [
  '#7F1D1D',
  '#9A3412',
  '#9D174D',
  '#3D0F24',
  '#153B34',
  '#134652',
  '#111D38',
  '#3B5228',
  '#0E5B7D',
  '#241B19',
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

const BUILDER_DRAFT_STORAGE_KEY = 'hk_wedding_builder_draft_v1';

export function WeddingBuilderPage() {
  const { path, navigate, lang } = useSite();
  const uiLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';
  const { customer, setSession, customerFetch } = useWeddingAuth();

  const [catalog, setCatalog] = useState<PublicWeddingCatalogPayload>(() => ({
    categories: INITIAL_WEDDING_CATEGORIES,
    templates: INITIAL_WEDDING_TEMPLATES,
    packages: INITIAL_WEDDING_PACKAGES,
    addons: INITIAL_WEDDING_ADDONS,
    demoInvitations: createDemoInvitations(),
    settings: {
      brandTitle: INITIAL_WEDDING_SETTINGS.brandTitle,
      whatsappNumber: INITIAL_WEDDING_SETTINGS.whatsappNumber,
      supportEmail: INITIAL_WEDDING_SETTINGS.supportEmail,
      upiId: INITIAL_WEDDING_SETTINGS.upiId,
      upiPayeeName: INITIAL_WEDDING_SETTINGS.upiPayeeName,
      razorpayEnabled: INITIAL_WEDDING_SETTINGS.razorpayEnabled,
      razorpayKeyId: INITIAL_WEDDING_SETTINGS.razorpayKeyId,
      manualUpiEnabled: INITIAL_WEDDING_SETTINGS.manualUpiEnabled,
      currencySymbol: INITIAL_WEDDING_SETTINGS.currencySymbol,
      landing: INITIAL_WEDDING_SETTINGS.landing,
    },
  }));

  const [step, setStep] = useState<BuilderStep>(1);
  const [designCatFilter, setDesignCatFilter] = useState<
    'all' | 'indian_local_print' | 'interactive_website' | 'indian_heritage' | WeddingCategorySlug
  >('all');
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);
  const [fullPreviewViewport, setFullPreviewViewport] = useState<'mobile' | 'desktop' | 'fullscreen'>('mobile');
  const [exportStudioOpen, setExportStudioOpen] = useState(false);
  const [exportStudioTab, setExportStudioTab] = useState<ExportStudioTab>('png');
  const [builderQrDataUrl, setBuilderQrDataUrl] = useState('');
  const [previewOpeningReplay, setPreviewOpeningReplay] = useState(0);
  const [showLiveOpening, setShowLiveOpening] = useState(false);

  const [draft, setDraft] = useState<WeddingInvitation>(() =>
    createBlankDraftInvitation(INITIAL_WEDDING_TEMPLATES[0], INITIAL_WEDDING_PACKAGES[1].id)
  );
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [newRsvpQuestion, setNewRsvpQuestion] = useState('');
  const [aiHindiStyle, setAiHindiStyle] = useState<WeddingHindiWritingStyle>('paramparik');
  const [aiGeneratingHindi, setAiGeneratingHindi] = useState(false);

  // Add-ons & Coupon Code state for Step 10
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
    description: string;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Inline Customer Auth inside Step 10 when not signed in
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [authBusy, setAuthBusy] = useState(false);

  // Order & Payment state
  const [placedOrder, setPlacedOrder] = useState<WeddingOrder | null>(null);
  const [paymentGateway, setPaymentGateway] = useState<'manual_upi' | 'razorpay'>('manual_upi');
  const [upiQrDataUrl, setUpiQrDataUrl] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [utrNotes, setUtrNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentDone, setPaymentDone] = useState(false);
  const initializedFromQueryRef = useRef(false);

  // Load live catalog
  useEffect(() => {
    let active = true;
    fetch('/api/wedding/catalog')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: PublicWeddingCatalogPayload | null) => {
        if (!active || !data || !Array.isArray(data.templates)) return;
        setCatalog({
          ...data,
          addons: Array.isArray(data.addons) && data.addons.length > 0 ? data.addons : INITIAL_WEDDING_ADDONS,
        });
        if (data.settings.razorpayEnabled) {
          setPaymentGateway('razorpay');
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Hydrate initial template / package / edit invitation / ?step= from URL query + sessionStorage draft retention
  useEffect(() => {
    if (initializedFromQueryRef.current) return;
    const queryStr = path.includes('?') ? path.split('?')[1] : window.location.search.replace(/^\?/, '');
    const params = new URLSearchParams(queryStr);
    const tplSlug = params.get('template');
    const pkgId = params.get('package');
    const editId = params.get('edit');
    const queryStep = Number(params.get('step') || '0');

    if (editId && customer) {
      initializedFromQueryRef.current = true;
      customerFetch('/api/wedding/auth/me')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const found = (data?.invitations || []).find((i: WeddingInvitation) => i.id === editId);
          if (found) setDraft(found);
          if (queryStep >= 1 && queryStep <= 10) setStep(queryStep as BuilderStep);
        })
        .catch(() => {});
      return;
    }

    const chosenTpl =
      catalog.templates.find((t) => t.slug === tplSlug) || catalog.templates[0];
    const chosenPkg =
      catalog.packages.find((p) => p.id === pkgId || p.slug === pkgId) ||
      catalog.packages[1] ||
      catalog.packages[0];

    if (chosenTpl && chosenPkg) {
      initializedFromQueryRef.current = true;
      // Restore unsaved customer form draft from sessionStorage when returning via Back (never stores auth tokens)
      let restored: WeddingInvitation | null = null;
      if (!editId) {
        try {
          const raw = window.sessionStorage.getItem(BUILDER_DRAFT_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as WeddingInvitation;
            if (parsed && typeof parsed.groomName === 'string' && typeof parsed.brideName === 'string') {
              restored = parsed;
            }
          }
        } catch {
          restored = null;
        }
      }

      if (restored) {
        setDraft({
          ...restored,
          ...(tplSlug
            ? {
                templateId: chosenTpl.id,
                templateSlug: chosenTpl.slug,
                category: chosenTpl.category,
                themeColor: chosenTpl.primaryColor,
              }
            : {}),
          ...(pkgId ? { packageId: chosenPkg.id } : {}),
        });
      } else {
        setDraft(createBlankDraftInvitation(chosenTpl, chosenPkg.id));
      }

      if (queryStep >= 1 && queryStep <= 10) {
        setStep(queryStep as BuilderStep);
      } else if (tplSlug) {
        setStep(2);
      }
    }
  }, [path, catalog, customer, customerFetch]);

  // Persist in-progress form draft in sessionStorage so Back navigation never loses customer data
  useEffect(() => {
    if (!initializedFromQueryRef.current) return;
    try {
      window.sessionStorage.setItem(BUILDER_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      /* ignore quota errors */
    }
  }, [draft]);

  const previewShareUrl = useMemo(() => {
    const slug = draft.slug || 'wedding-invitation';
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/w/${slug}`;
    }
    return `https://hkcomputers.in/w/${slug}`;
  }, [draft.slug]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(previewShareUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#0B1F4D', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setBuilderQrDataUrl(url);
      })
      .catch(() => {
        if (active) setBuilderQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [previewShareUrl]);

  // Sync step changes with browser Back/Forward history without resetting form state
  const goToStep = (nextStep: BuilderStep) => {
    setStep(nextStep);
    setMobilePane('edit');
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('step', String(nextStep));
      window.history.pushState({ weddingBuilderStep: nextStep }, '', url.pathname + url.search);
    } catch {
      /* ignore history errors */
    }
  };

  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      const s = Number(params.get('step') || '0');
      if (s >= 1 && s <= 10) {
        setStep(s as BuilderStep);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleLogicalBack = () => {
    if (fullPreviewOpen) {
      setFullPreviewOpen(false);
      return;
    }
    if (placedOrder && !paymentDone) {
      setPlacedOrder(null);
      return;
    }
    if (step > 1) {
      goToStep((step - 1) as BuilderStep);
      return;
    }
    navigate('/wedding-invitations');
  };

  const activeTemplate: WeddingTemplate = useMemo(
    () =>
      catalog.templates.find((t) => t.id === draft.templateId || t.slug === draft.templateSlug) ||
      catalog.templates[0],
    [catalog.templates, draft.templateId, draft.templateSlug]
  );

  const activePackage: WeddingPackage = useMemo(
    () =>
      catalog.packages.find((p) => p.id === draft.packageId) ||
      catalog.packages[1] ||
      catalog.packages[0],
    [catalog.packages, draft.packageId]
  );

  const filteredTemplates = useMemo(
    () =>
      designCatFilter === 'all'
        ? catalog.templates
        : designCatFilter === 'indian_local_print'
          ? catalog.templates.filter(
              (t) => isIndianLocalCardTemplate(t.slug) || t.collection === 'indian_local_print'
            )
          : designCatFilter === 'interactive_website'
            ? catalog.templates.filter(
                (t) => isInteractiveWebsiteTemplate(t.slug) || t.collection === 'interactive_website'
              )
            : designCatFilter === 'indian_heritage'
              ? catalog.templates.filter(
                  (t) => isIndianHeritageTemplate(t.slug) || t.collection === 'indian_heritage'
                )
              : catalog.templates.filter((t) => t.category === designCatFilter),
    [catalog.templates, designCatFilter]
  );

  // Generate dynamic UPI QR when order is created
  useEffect(() => {
    if (!placedOrder) return;
    const upiId = catalog.settings.upiId || 'hkcomputers@upi';
    const payee = encodeURIComponent(catalog.settings.upiPayeeName || 'HK COMPUTERS');
    const note = encodeURIComponent(`Wedding Invite ${placedOrder.orderNumber}`);
    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${payee}&am=${placedOrder.amountInr}&cu=INR&tn=${note}`;
    QRCode.toDataURL(upiUri, {
      width: 260,
      margin: 2,
      color: { dark: '#21131B', light: '#FFFFFF' },
    })
      .then(setUpiQrDataUrl)
      .catch(() => setUpiQrDataUrl(''));
  }, [placedOrder, catalog.settings.upiId, catalog.settings.upiPayeeName]);

  const handleSelectTemplate = (tpl: WeddingTemplate) => {
    const isLocalPrint =
      isIndianLocalCardTemplate(tpl.slug) || tpl.collection === 'indian_local_print';
    const isHeritage =
      isIndianHeritageTemplate(tpl.slug) || tpl.collection === 'indian_heritage' || isLocalPrint;
    const isInteractive =
      isInteractiveWebsiteTemplate(tpl.slug) || tpl.collection === 'interactive_website';
    const localSpec = isLocalPrint ? getIndianLocalCardDesign(tpl.slug) : null;
    setDraft((prev) => {
      // Preserve outgoing template's independent music configuration
      const currentSlug = prev.templateSlug;
      const nextMap = { ...(prev.templateMusicMap || {}) };
      if (currentSlug) {
        nextMap[currentSlug] = {
          enabled: prev.musicEnabled !== false,
          trackId: prev.musicTrack || getDefaultMusicTrackForTemplate(currentSlug),
          customMusicUrl: prev.musicUrl || '',
          customMusicTitle: prev.musicCustomTitle || '',
          volume: typeof prev.musicVolume === 'number' ? prev.musicVolume : 0.65,
          startAtSec: typeof prev.musicStartSec === 'number' ? prev.musicStartSec : 0,
          startMode: prev.musicStartMode || 'on_envelope_open',
          durationSec: prev.musicDurationSec ?? 0,
        };
      }

      // Restore target template's own saved music setting OR assign its theme-matched default MP3 track
      const savedForTarget = nextMap[tpl.slug];
      const targetDefaultTrack = getDefaultMusicTrackForTemplate(tpl.slug);
      const nextMusic = savedForTarget || {
        enabled: true,
        trackId: targetDefaultTrack,
        customMusicUrl: '',
        customMusicTitle: '',
        volume: 0.65,
        startAtSec: 0,
        startMode: 'on_envelope_open' as WeddingMusicStartMode,
        durationSec: 0,
      };
      nextMap[tpl.slug] = nextMusic;

      const nextCustomPages = isLocalPrint
        ? tpl.slug === 'local-multipage-royal-booklet' &&
          (!prev.customPages || prev.customPages.length < 12)
          ? createDefaultPagesForLocalTemplate(tpl.slug, prev)
          : !prev.customPages || prev.customPages.length === 0
            ? createDefaultPagesForLocalTemplate(tpl.slug, prev)
            : prev.customPages
        : prev.customPages;

      return {
        ...prev,
        templateId: tpl.id,
        templateSlug: tpl.slug,
        category: tpl.category,
        themeColor: tpl.primaryColor,
        openingStyle: tpl.defaultOpening || prev.openingStyle || 'envelope',
        bookletMode: isInteractive ? false : isHeritage ? true : prev.bookletMode,
        customPages: nextCustomPages,
        cardBorderStyle: localSpec ? localSpec.borderStyle : prev.cardBorderStyle,
        cardPaperTexture: localSpec ? localSpec.paperTexture : prev.cardPaperTexture,
        hindiHeadingPreset: localSpec
          ? prev.hindiHeadingPreset || localSpec.defaultHeadingPreset
          : prev.hindiHeadingPreset,
        traditionalMotif: tpl.defaultMotif || prev.traditionalMotif,
        musicEnabled: nextMusic.enabled,
        musicTrack: nextMusic.trackId,
        musicUrl: nextMusic.customMusicUrl || '',
        musicCustomTitle: nextMusic.customMusicTitle || '',
        musicVolume: typeof nextMusic.volume === 'number' ? nextMusic.volume : 0.65,
        musicStartSec: typeof nextMusic.startAtSec === 'number' ? nextMusic.startAtSec : 0,
        musicStartMode: nextMusic.startMode || 'on_envelope_open',
        musicDurationSec: nextMusic.durationSec ?? 0,
        templateMusicMap: nextMap,
        storyMilestones:
          isInteractive && (!prev.storyMilestones || prev.storyMilestones.length === 0)
            ? DEFAULT_STORY_MILESTONES.map((m) => ({ ...m }))
            : prev.storyMilestones,
        showGaneshVandana:
          isLocalPrint || tpl.slug === 'royal-palace-wedding'
            ? prev.showGaneshVandana ?? true
            : prev.showGaneshVandana,
      };
    });
  };

  const handleUpdateMusic = (patch: Partial<WeddingInvitation>) => {
    setDraft((prev) => {
      const merged = { ...prev, ...patch };
      const slug = merged.templateSlug;
      const nextMap = { ...(prev.templateMusicMap || {}) };
      if (slug) {
        nextMap[slug] = {
          enabled: merged.musicEnabled !== false,
          trackId: merged.musicTrack || getDefaultMusicTrackForTemplate(slug),
          customMusicUrl: merged.musicUrl || '',
          customMusicTitle: merged.musicCustomTitle || '',
          volume: typeof merged.musicVolume === 'number' ? merged.musicVolume : 0.65,
          startAtSec: typeof merged.musicStartSec === 'number' ? merged.musicStartSec : 0,
          startMode: merged.musicStartMode || 'on_envelope_open',
          durationSec: merged.musicDurationSec ?? 0,
        };
      }
      return {
        ...merged,
        templateMusicMap: nextMap,
      };
    });
  };

  const handleRestoreDefaultMusic = () => {
    const slug = activeTemplate.slug;
    const defaultTrack = getDefaultMusicTrackForTemplate(slug);
    handleUpdateMusic({
      musicEnabled: true,
      musicTrack: defaultTrack,
      musicUrl: '',
      musicCustomTitle: '',
      musicVolume: 0.65,
      musicStartSec: 0,
      musicStartMode: 'on_envelope_open',
      musicDurationSec: 0,
    });
    setStatusBanner({
      ok: true,
      text: `Restored default wedding music for ${activeTemplate.name}.`,
    });
  };

  const handleAddStoryMilestone = () => {
    const current = draft.storyMilestones || [];
    setDraft((prev) => ({
      ...prev,
      storyMilestones: [
        ...current,
        {
          id: `story-${Date.now()}`,
          year: '2026',
          title: 'Our Special Moment',
          titleHi: 'हमारा खास पल',
          description: 'Describe this cherished milestone in your couple story.',
          descriptionHi: 'अपनी कहानी का यह सुंदर अध्याय यहाँ लिखें।',
        },
      ],
    }));
  };

  const handleUpdateStoryMilestone = (
    id: string,
    patch: Partial<NonNullable<WeddingInvitation['storyMilestones']>[number]>
  ) => {
    setDraft((prev) => ({
      ...prev,
      storyMilestones: (prev.storyMilestones || []).map((m) =>
        m.id === id ? { ...m, ...patch } : m
      ),
    }));
  };

  const handleDeleteStoryMilestone = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      storyMilestones: (prev.storyMilestones || []).filter((m) => m.id !== id),
    }));
  };

  const handleUploadMusic = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatusBanner({ ok: false, text: 'Please select an audio file smaller than 5 MB (MP3/OGG/M4A/WAV).' });
      return;
    }
    setUploadingMusic(true);
    setStatusBanner(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch('/api/wedding/upload-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, filename: file.name }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        setStatusBanner({ ok: false, text: json.error || 'Could not upload audio file.' });
        return;
      }
      const cleanTitle = file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Custom Wedding Audio';
      handleUpdateMusic({
        musicEnabled: true,
        musicUrl: json.url,
        musicCustomTitle: cleanTitle,
      });
      setStatusBanner({ ok: true, text: `Custom wedding music "${cleanTitle}" uploaded and enabled!` });
    } catch {
      setStatusBanner({ ok: false, text: 'Audio upload failed. Please try an MP3/M4A/OGG file under 5 MB.' });
    } finally {
      setUploadingMusic(false);
    }
  };

  const updateFamilyDetails = (patch: Partial<WeddingFamilyDetails>) => {
    setDraft((prev) => ({
      ...prev,
      familyDetails: {
        ...(prev.familyDetails || {}),
        ...patch,
      },
    }));
  };

  const handleGenerateTraditionalHindi = async () => {
    setAiGeneratingHindi(true);
    setStatusBanner(null);
    try {
      const res = await fetch('/api/wedding/ai/hindi-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          style: aiHindiStyle,
          category: draft.category,
          groomName: draft.groomName,
          brideName: draft.brideName,
          groomParents: draft.groomParents,
          brideParents: draft.brideParents,
          weddingDate: draft.weddingDate,
          weddingVenue: draft.weddingVenue,
          venueCity: draft.venueCity,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.content) {
        setStatusBanner({
          ok: false,
          text:
            json.error ||
            'Unable to generate Hindi wording right now. You can still write or edit every field directly below.',
        });
        return;
      }
      const c = json.content as Record<string, string>;
      setDraft((prev) => ({
        ...prev,
        hindiWritingStyle: aiHindiStyle,
        weddingTitle: c.weddingTitle || prev.weddingTitle,
        ganeshVandana: c.ganeshVandana || prev.ganeshVandana,
        guestAddressLine: c.guestAddressLine || prev.guestAddressLine,
        invitationMessageHi: c.invitationMessageHi || prev.invitationMessageHi,
        invitationMessageEn: c.invitationMessageEn || prev.invitationMessageEn,
        familyMessage: c.familyMessage || prev.familyMessage,
        closingBlessing: c.closingBlessing || prev.closingBlessing,
        language: prev.language === 'English' ? 'Hinglish' : prev.language,
        bilingualEnabled: true,
        familyDetails: {
          ...(prev.familyDetails || {}),
          balAagrah: c.balAagrah || prev.familyDetails?.balAagrah,
        },
      }));
      setStatusBanner({
        ok: true,
        text:
          uiLang === 'hi'
            ? 'पारंपरिक हिंदी निमंत्रण शब्दावली तैयार हो गई है! आप नीचे हर पंक्ति को अपनी इच्छानुसार संपादित कर सकते हैं।'
            : 'Traditional Hindi invitation wording generated! Review and edit any line freely below.',
      });
    } catch {
      setStatusBanner({
        ok: false,
        text: 'Network error while generating Hindi wording. Please try again.',
      });
    } finally {
      setAiGeneratingHindi(false);
    }
  };

  const handleLoadTraditionalHindiTimeline = () => {
    const timeline = createTraditionalHindiTimeline(
      draft.weddingDate,
      draft.weddingVenue || 'श्री मंगलम पैलेस गार्डन'
    );
    setDraft((prev) => ({ ...prev, events: timeline }));
    setStatusBanner({
      ok: true,
      text:
        uiLang === 'hi'
          ? 'सभी 8 पारंपरिक हिंदी मांगलिक कार्यक्रम (मंडप स्थापना से विदाई तक) जोड़ दिए गए हैं!'
          : 'Loaded all 8 traditional Hindi ceremonies (Mandap Sthapana to Vidai)! Edit, reorder, or customize any event.',
    });
  };

  const activeAddons = useMemo(
    () => (catalog.addons || []).filter((a) => a.active !== false).sort((a, b) => a.sortOrder - b.sortOrder),
    [catalog.addons]
  );

  const selectedAddons = useMemo(
    () => activeAddons.filter((a) => selectedAddonIds.includes(a.id)),
    [activeAddons, selectedAddonIds]
  );

  const addonsTotalInr = useMemo(
    () => selectedAddons.reduce((sum, a) => sum + a.priceInr, 0),
    [selectedAddons]
  );

  const subtotalInr = activePackage.priceInr + addonsTotalInr;
  const discountInr = appliedCoupon ? Math.min(subtotalInr, appliedCoupon.discountInr) : 0;
  const finalTotalInr = Math.max(0, subtotalInr - discountInr);

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setAppliedCoupon(null);
    setCouponMessage(null);
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    setCouponMessage(null);
    try {
      const res = await fetch('/api/wedding/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotalInr }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.valid) {
        setAppliedCoupon(null);
        setCouponMessage({ ok: false, text: json.error || 'Invalid coupon code.' });
        return;
      }
      setAppliedCoupon({
        code: json.code,
        discountInr: Number(json.discountInr || 0),
        description: json.description || 'Coupon applied',
      });
      setCouponMessage({
        ok: true,
        text: `Applied ${json.code} — saved ${catalog.settings.currencySymbol || '₹'}${json.discountInr}!`,
      });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const uploadImage = async (file: File | undefined, slotKey: string, onSuccess: (url: string) => void) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatusBanner({ ok: false, text: 'Image must be under 5 MB.' });
      return;
    }
    setUploadingSlot(slotKey);
    setStatusBanner(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await fetch('/api/wedding/upload-photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        setStatusBanner({ ok: false, text: json.error || 'Could not upload photo.' });
        return;
      }
      onSuccess(json.url);
      setStatusBanner({ ok: true, text: 'Photo uploaded and applied to live preview!' });
    } catch {
      setStatusBanner({ ok: false, text: 'Photo upload failed. Please try a JPEG/PNG/WebP file.' });
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleAddEvent = (presetName = 'Custom Event') => {
    const newEvt: WeddingEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: presetName,
      date: draft.weddingDate || new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
      time: '07:00 PM',
      venue: draft.weddingVenue || '',
      description: '',
      dressCode: '',
      imageUrl: '',
      sortOrder: draft.events.length + 1,
    };
    setDraft((prev) => ({ ...prev, events: [...prev.events, newEvt] }));
  };

  const handleUpdateEvent = (id: string, patch: Partial<WeddingEvent>) => {
    setDraft((prev) => ({
      ...prev,
      events: prev.events.map((ev) => (ev.id === id ? { ...ev, ...patch } : ev)),
    }));
  };

  const handleDeleteEvent = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      events: prev.events.filter((ev) => ev.id !== id).map((ev, idx) => ({ ...ev, sortOrder: idx + 1 })),
    }));
  };

  const handleMoveEvent = (index: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const next = [...prev.events];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return {
        ...prev,
        events: next.map((ev, i) => ({ ...ev, sortOrder: i + 1 })),
      };
    });
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const next = [...prev.galleryPhotos];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return {
        ...prev,
        galleryPhotos: next.map((ph, i) => ({ ...ph, sortOrder: i + 1 })),
      };
    });
  };

  const handleAddRsvpQuestion = () => {
    const q = newRsvpQuestion.trim();
    if (!q) return;
    setDraft((prev) => ({
      ...prev,
      rsvpQuestions: [...(prev.rsvpQuestions || []), q].slice(0, 5),
    }));
    setNewRsvpQuestion('');
  };

  const handleInlineAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setStatusBanner(null);
    try {
      const endpoint =
        authMode === 'register' ? '/api/wedding/auth/register' : '/api/wedding/auth/login';
      const payload =
        authMode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.token || !json.user) {
        setStatusBanner({ ok: false, text: json.error || 'Authentication failed.' });
        return;
      }
      setSession(json.token, json.user);
      setStatusBanner({
        ok: true,
        text: `Signed in as ${json.user.fullName}. You can now save drafts and place your order.`,
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const persistInvitationDraft = async (): Promise<WeddingInvitation | null> => {
    if (!customer) {
      setStatusBanner({ ok: false, text: 'Please sign in or create an account in Step 10 first.' });
      setStep(10);
      return null;
    }
    if (!draft.groomName.trim() || !draft.brideName.trim()) {
      setStatusBanner({ ok: false, text: 'Please enter both Groom Name and Bride Name in Step 2.' });
      setStep(2);
      return null;
    }
    setSavingDraft(true);
    setStatusBanner(null);
    try {
      const isExisting = Boolean(draft.id && !draft.id.startsWith('preview-'));
      const url = isExisting ? `/api/wedding/invitations/${draft.id}` : '/api/wedding/invitations';
      const method = isExisting ? 'PUT' : 'POST';
      const res = await customerFetch(url, {
        method,
        body: JSON.stringify(draft),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.invitation) {
        setStatusBanner({ ok: false, text: json.error || 'Could not save invitation draft.' });
        return null;
      }
      setDraft(json.invitation);
      setStatusBanner({ ok: true, text: 'Invitation draft saved to your Customer Portal!' });
      return json.invitation as WeddingInvitation;
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePlaceOrder = async () => {
    setSubmittingOrder(true);
    setStatusBanner(null);
    try {
      const saved = await persistInvitationDraft();
      if (!saved) return;
      const res = await customerFetch('/api/wedding/orders', {
        method: 'POST',
        body: JSON.stringify({
          invitationId: saved.id,
          packageId: activePackage.id,
          addonIds: selectedAddonIds,
          couponCode: appliedCoupon?.code || undefined,
          paymentGateway,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.order) {
        setStatusBanner({ ok: false, text: json.error || 'Could not create order.' });
        return;
      }
      setPlacedOrder(json.order);
      setStatusBanner({
        ok: true,
        text: `Order ${json.order.orderNumber} created! Complete payment below to submit for review & publishing.`,
      });
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleSubmitManualUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placedOrder) return;
    if (utrNumber.trim().length < 6) {
      setStatusBanner({ ok: false, text: 'Enter your 12-digit UPI UTR / Transaction Reference.' });
      return;
    }
    setSubmittingPayment(true);
    setStatusBanner(null);
    try {
      const res = await customerFetch(`/api/wedding/orders/${placedOrder.id}/manual-upi`, {
        method: 'POST',
        body: JSON.stringify({ utrNumber: utrNumber.trim(), notes: utrNotes.trim() }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusBanner({ ok: false, text: json.error || 'Could not record UPI payment.' });
        return;
      }
      setPlacedOrder(json.order);
      setPaymentDone(true);
      setStatusBanner({
        ok: true,
        text: 'UPI payment reference submitted! HK COMPUTERS Admin will verify and publish your invitation shortly.',
      });
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleLaunchRazorpay = async () => {
    if (!placedOrder) return;
    setSubmittingPayment(true);
    setStatusBanner(null);
    try {
      const initRes = await customerFetch(`/api/wedding/orders/${placedOrder.id}/razorpay-initiate`, {
        method: 'POST',
      });
      const initJson = await initRes.json().catch(() => ({}));
      if (!initRes.ok || !initJson.razorpayOrderId) {
        setStatusBanner({
          ok: false,
          text: initJson.error || 'Razorpay unavailable. Please switch to Manual UPI QR below.',
        });
        setPaymentGateway('manual_upi');
        return;
      }

      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Unable to load Razorpay Checkout script.'));
        document.body.appendChild(script);
      });

      const RazorpayCtor = (window as unknown as {
        Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
      }).Razorpay;

      const rzp = new RazorpayCtor({
        key: initJson.keyId,
        amount: initJson.amountPaise,
        currency: initJson.currency,
        name: 'HK COMPUTERS',
        description: `Digital Wedding Invitation (${placedOrder.packageName})`,
        order_id: initJson.razorpayOrderId,
        prefill: {
          name: customer?.fullName || '',
          email: customer?.email || '',
          contact: customer?.phone || '',
        },
        theme: { color: '#21131B' },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verRes = await customerFetch(
            `/api/wedding/orders/${placedOrder.id}/razorpay-verify`,
            {
              method: 'POST',
              body: JSON.stringify(resp),
            }
          );
          const verJson = await verRes.json().catch(() => ({}));
          if (verRes.ok && verJson.order) {
            setPlacedOrder(verJson.order);
            setPaymentDone(true);
            setStatusBanner({
              ok: true,
              text: 'Razorpay payment verified securely on the server! Your order is confirmed.',
            });
          } else {
            setStatusBanner({
              ok: false,
              text: verJson.error || 'Payment signature verification failed.',
            });
          }
        },
      });
      rzp.open();
    } catch (err) {
      setStatusBanner({
        ok: false,
        text: err instanceof Error ? err.message : 'Could not open Razorpay checkout.',
      });
    } finally {
      setSubmittingPayment(false);
    }
  };

  const currency = catalog.settings.currencySymbol || '₹';
  const currentStepMeta = STUDIO_STEPS[step - 1];
  const progressPct = Math.round((step / 10) * 100);

  return (
    <div className={`ws-studio-root bg-[#FAF7F2] dark:bg-[#170E13] text-[#241B19] dark:text-[#FAF7F2] min-h-screen pb-24 lg:pb-16 ${uiLang === 'hi' ? 'ws-font-hi' : ''}`}>
      {/* Consistent Back Bar + Breadcrumb Navigation + Language Switcher */}
      <WeddingBackBar
        onBack={handleLogicalBack}
        backLabel={
          placedOrder && !paymentDone
            ? uiLang === 'hi'
              ? 'पैकेज पर वापस'
              : 'Back to Package'
            : step > 1
              ? `${wt('back', uiLang)}: ${STUDIO_STEPS[step - 2].short}`
              : wt('backToStudio', uiLang)
        }
        breadcrumbs={[
          { label: wt('navStudio', uiLang), onClick: () => navigate('/wedding-invitations') },
          { label: wt('stepTemplate', uiLang), onClick: () => goToStep(1) },
          { label: wt('stepCustomize', uiLang), onClick: () => goToStep(step >= 2 && step <= 8 ? step : 2) },
          ...(step >= 9 ? [{ label: wt('stepPreview', uiLang), onClick: () => goToStep(9) }] : []),
          ...(step === 10 ? [{ label: wt('stepCheckout', uiLang) }] : []),
        ]}
        dark={true}
      />

      {/* Studio Top Bar */}
      <div className="bg-[#21131B] text-[#FAF7F2] border-b border-[#C6A15B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#C6A15B]">
                Step {String(step).padStart(2, '0')} / 10 · {currentStepMeta.title}
              </p>
              <h1 className="ws-font-editorial text-xl sm:text-2xl font-semibold truncate">
                {activeTemplate.name} · {activePackage.name} ({currency}
                {activePackage.priceInr})
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mobile Dedicated Edit / Preview Toggle */}
            <div className="flex lg:hidden items-center p-1 rounded-full border border-[#C6A15B]/35 bg-white/5">
              <button
                type="button"
                onClick={() => setMobilePane('edit')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  mobilePane === 'edit' ? 'bg-[#C6A15B] text-[#21131B]' : 'text-[#E9D9B8]'
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMobilePane('preview')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  mobilePane === 'preview' ? 'bg-[#C6A15B] text-[#21131B]' : 'text-[#E9D9B8]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{wt('preview', uiLang)}</span>
              </button>
            </div>

            {customer ? (
              <button
                type="button"
                disabled={savingDraft}
                onClick={() => persistInvitationDraft()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C6A15B]/45 hover:bg-white/10 text-xs font-semibold cursor-pointer min-h-[40px]"
              >
                <Save className="w-3.5 h-3.5 text-[#C6A15B]" />
                <span>{savingDraft ? wt('saving', uiLang) : wt('saveDraft', uiLang)}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => navigate('/wedding-invitations/dashboard')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF7F2] text-[#21131B] text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#9A6B2F]" />
              <span>{customer ? customer.fullName.split(' ')[0] : wt('navDashboard', uiLang)}</span>
            </button>
          </div>
        </div>

        {/* Hairline Gold Progress Indicator */}
        <div className="h-1 w-full bg-white/10">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundImage: 'linear-gradient(90deg, #C6A15B 0%, #E9D9B8 100%)',
            }}
          />
        </div>
      </div>

      {/* 10-Step Horizontal Guided Stepper */}
      <div className="bg-[#F4EEE4] dark:bg-[#1E1219] border-b border-[#C6A15B]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 overflow-x-auto ws-scrollbar-hide">
          {STUDIO_STEPS.map((st) => {
            const active = step === st.num;
            const completed = st.num < step;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => goToStep(st.num)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[38px] ${
                  active
                    ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                    : completed
                      ? 'bg-[#C6A15B]/20 text-[#241B19] dark:text-[#E9D9B8]'
                      : 'text-[#241B19]/65 dark:text-[#E9D9B8]/65 hover:bg-white/60 dark:hover:bg-white/5'
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">
                  {String(st.num).padStart(2, '0')}
                </span>
                <span>{st.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace: 10-Step Guided Form (Left) + Live Preview (Right) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {statusBanner ? (
          <div
            className={`mb-5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium border flex items-center justify-between gap-3 ${
              statusBanner.ok
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/30'
                : 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-500/15 dark:text-rose-200 dark:border-rose-500/30'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-xs underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT: 10-STEP GUIDED EDITOR */}
          <div className={`lg:col-span-6 space-y-5 ${mobilePane === 'preview' ? 'hidden lg:block' : ''}`}>
            <div className="rounded-[26px] bg-white dark:bg-[#21131B] border border-[#C6A15B]/30 p-5 sm:p-7 shadow-sm space-y-6">
              {/* STEP 1: CHOOSE DESIGN */}
              {step === 1 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 01 · Choose Design
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Palette className="w-5 h-5 text-[#C6A15B]" />
                      <span>Select Your Wedding Suite</span>
                    </h2>
                    <p className="text-xs text-[#241B19]/65 dark:text-[#E9D9B8]/70">
                      Switch between all {catalog.templates.length} designs—including our new Real Indian Printed Card Collection (विवाह पत्रिका)—without losing your entered details.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1 ws-scrollbar-hide">
                    {(
                      [
                        ['all', `All (${catalog.templates.length})`],
                        [
                          'indian_local_print',
                          `Local Printed Cards (${catalog.templates.filter((t) => isIndianLocalCardTemplate(t.slug) || t.collection === 'indian_local_print').length})`,
                        ],
                        [
                          'interactive_website',
                          `Interactive Websites (${catalog.templates.filter((t) => isInteractiveWebsiteTemplate(t.slug) || t.collection === 'interactive_website').length})`,
                        ],
                        [
                          'indian_heritage',
                          `Indian Patrika (${catalog.templates.filter((t) => isIndianHeritageTemplate(t.slug) || t.collection === 'indian_heritage').length})`,
                        ],
                        ['hindu', 'Hindu'],
                        ['muslim', 'Muslim'],
                        ['christian', 'Christian'],
                      ] as const
                    ).map(([cat, lbl]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setDesignCatFilter(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer min-h-[36px] whitespace-nowrap ${
                          designCatFilter === cat
                            ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B]'
                            : 'border border-[#C6A15B]/35 text-[#241B19] dark:text-[#E9D9B8]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[460px] overflow-y-auto pr-1">
                    {filteredTemplates.map((tpl) => {
                      const selected = activeTemplate.id === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleSelectTemplate(tpl)}
                          className={`group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                            selected
                              ? 'border-[#C6A15B] ring-2 ring-[#C6A15B]/45'
                              : 'border-[#C6A15B]/25 hover:border-[#C6A15B]'
                          }`}
                        >
                          <div className="aspect-[4/3] overflow-hidden relative">
                            <img
                              src={tpl.thumbnailUrl}
                              alt={tpl.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {selected ? (
                              <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#C6A15B] text-[#21131B] flex items-center justify-center shadow">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : null}
                          </div>
                          <div className="p-2.5 bg-[#FAF7F2] dark:bg-[#170E13]">
                            <p className="text-xs font-semibold truncate">{tpl.name}</p>
                            <p className="text-[10px] capitalize text-[#241B19]/60 dark:text-[#E9D9B8]/60">
                              {tpl.category} · {tpl.tier}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* STEP 2: COUPLE DETAILS */}
              {step === 2 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 02 · Couple Details
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Heart className="w-5 h-5 text-[#C6A15B]" />
                      <span>Bride, Groom &amp; Wedding Date</span>
                    </h2>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Wedding Title / Subtitle (Optional)
                    </label>
                    <input
                      type="text"
                      value={draft.weddingTitle || ''}
                      onChange={(e) => setDraft({ ...draft, weddingTitle: e.target.value })}
                      placeholder="e.g. Shubh Vivah · Nikah Ceremony · Holy Matrimony"
                      className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Groom Name *</label>
                      <input
                        type="text"
                        value={draft.groomName}
                        onChange={(e) => setDraft({ ...draft, groomName: e.target.value })}
                        placeholder="e.g. Aarav Sharma"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Bride Name *</label>
                      <input
                        type="text"
                        value={draft.brideName}
                        onChange={(e) => setDraft({ ...draft, brideName: e.target.value })}
                        placeholder="e.g. Ananya Verma"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Main Wedding Date *</label>
                      <input
                        type="date"
                        value={draft.weddingDate}
                        onChange={(e) => setDraft({ ...draft, weddingDate: e.target.value })}
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Ceremony Time</label>
                      <input
                        type="text"
                        value={draft.weddingTime}
                        onChange={(e) => setDraft({ ...draft, weddingTime: e.target.value })}
                        placeholder="07:30 PM"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Custom Invitation URL Slug
                    </label>
                    <div className="flex items-center rounded-xl border border-[#C6A15B]/35 bg-[#FAF7F2] dark:bg-[#170E13] overflow-hidden min-h-[44px]">
                      <span className="px-3 text-xs font-mono text-[#9A6B2F] dark:text-[#C6A15B] border-r border-[#C6A15B]/25 shrink-0">
                        /w/
                      </span>
                      <input
                        type="text"
                        value={draft.slug || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            slug: e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]+/g, '-')
                              .replace(/^-+/, ''),
                          })
                        }
                        placeholder="aarav-weds-ananya"
                        className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm font-mono outline-none"
                      />
                    </div>
                    <p className="text-[11px] opacity-65 mt-1">
                      Leave blank to auto-generate from couple names. Works on both /w/slug and /invite/slug.
                    </p>
                  </div>
                </div>
              ) : null}

              {/* STEP 3: FAMILY DETAILS + TRADITIONAL HINDI CONTENT GENERATOR */}
              {step === 3 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 03 · Family Invitation &amp; Hindi Wording
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#C6A15B]" />
                      <span>Family Tree, Relatives &amp; Traditional Wording</span>
                    </h2>
                  </div>

                  {/* AI Traditional Hindi Content Generator (7 Styles) */}
                  <div className="rounded-2xl border border-[#C6A15B]/45 bg-[#FAF7F2] dark:bg-[#170E13] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold flex items-center gap-1.5 text-[#7B1120] dark:text-[#E9D9B8]">
                          <Sparkles className="w-4 h-4 text-[#C6A15B]" />
                          <span>🇮🇳 Traditional Hindi Content Generator (विवाह पत्रिका लेखक)</span>
                        </p>
                        <p className="text-[11px] opacity-75 mt-0.5">
                          Pick a regional or traditional Hindi style to draft Ganesh Vandana, invitation message, family note &amp; Bal Aagrah—every generated field stays 100% editable.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {HINDI_WRITING_STYLES.map((st) => {
                        const active = aiHindiStyle === st.id;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setAiHindiStyle(st.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-all ${
                              active
                                ? 'bg-[#7B1120] text-[#FAF7F2] border-[#C6A15B]'
                                : 'bg-white dark:bg-[#21131B] border-[#C6A15B]/35 hover:border-[#C6A15B]'
                            }`}
                          >
                            {st.labelHi} · {st.labelEn}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <p className="text-[11px] italic opacity-75">
                        {HINDI_WRITING_STYLES.find((s) => s.id === aiHindiStyle)?.descriptionHi}
                      </p>
                      <button
                        type="button"
                        disabled={aiGeneratingHindi}
                        onClick={handleGenerateTraditionalHindi}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-bold cursor-pointer disabled:opacity-60 min-h-[38px]"
                      >
                        {aiGeneratingHindi ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {aiGeneratingHindi ? 'Generating Hindi Wording...' : 'Generate Editable Hindi Wording'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Guest Address Plaque & Family Invite Line */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Guest Address Plaque (अतिथि संबोधन)
                      </label>
                      <input
                        type="text"
                        value={draft.guestAddressLine || ''}
                        onChange={(e) => setDraft({ ...draft, guestAddressLine: e.target.value })}
                        placeholder="श्रीमान ________________ जी एवं परिवार"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px] ws-font-hi"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Family Invite Line (परिवार सहित आमंत्रण)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.familyInviteLine || ''}
                        onChange={(e) => updateFamilyDetails({ familyInviteLine: e.target.value })}
                        placeholder="आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px] ws-font-hi"
                      />
                    </div>
                  </div>

                  {/* Parents */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Groom&apos;s Parents (वर के माता-पिता)
                      </label>
                      <input
                        type="text"
                        value={draft.groomParents}
                        onChange={(e) => {
                          setDraft({ ...draft, groomParents: e.target.value });
                          updateFamilyDetails({ groomParents: e.target.value });
                        }}
                        placeholder="श्री राजेश शर्मा एवं श्रीमती सुनीता शर्मा"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Bride&apos;s Parents (वधू के माता-पिता)
                      </label>
                      <input
                        type="text"
                        value={draft.brideParents}
                        onChange={(e) => {
                          setDraft({ ...draft, brideParents: e.target.value });
                          updateFamilyDetails({ brideParents: e.target.value });
                        }}
                        placeholder="श्री महेश वर्मा एवं श्रीमती कविता वर्मा"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  {/* Grandparents */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Groom&apos;s Grandparents (दादा-दादी)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.groomGrandparents || ''}
                        onChange={(e) => updateFamilyDetails({ groomGrandparents: e.target.value })}
                        placeholder="श्री रामेश्वर लाल शर्मा एवं श्रीमती गायत्री देवी"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Bride&apos;s Grandparents (दादा-दादी / नाना-नानी)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.brideGrandparents || ''}
                        onChange={(e) => updateFamilyDetails({ brideGrandparents: e.target.value })}
                        placeholder="श्री हरिओम पाटीदार एवं श्रीमती कमला बाई"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  {/* Siblings */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Groom&apos;s Brothers &amp; Sisters (भाई-बहन)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.groomSiblings || ''}
                        onChange={(e) => updateFamilyDetails({ groomSiblings: e.target.value })}
                        placeholder="भ्राता: गौरव, सौरभ · भगिनी: नेहा"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        Bride&apos;s Brothers &amp; Sisters (भाई-बहन)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.brideSiblings || ''}
                        onChange={(e) => updateFamilyDetails({ brideSiblings: e.target.value })}
                        placeholder="भ्राता: अंकित · भगिनी: दीक्षा"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  {/* Relatives: Darshanabhilashi & Vineet */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        दर्शनाभिलाषी (Relatives &amp; Elders)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.familyDetails?.darshanabhilashi || ''}
                        onChange={(e) => updateFamilyDetails({ darshanabhilashi: e.target.value })}
                        placeholder="श्री कैलाश शर्मा (ताऊजी), श्री दिनेश शर्मा (चाचाजी) एवं समस्त स्नेहीजन"
                        className="hk-input px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        विनीत (Host Family &amp; Residence)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.familyDetails?.relativesVineet || ''}
                        onChange={(e) => updateFamilyDetails({ relativesVineet: e.target.value })}
                        placeholder="समस्त शर्मा परिवार, फ्रीगंज, उज्जैन (म.प्र.)"
                        className="hk-input px-3 py-2 text-xs sm:text-sm"
                      />
                    </div>
                  </div>

                  {/* Bal Aagrah & Contact Persons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        बाल आग्रह (Kids&apos; Cute Invitation Note)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.balAagrah || ''}
                        onChange={(e) => updateFamilyDetails({ balAagrah: e.target.value })}
                        placeholder="मेले भैया की सादी में जलूल-जलूल आना... — आरव, मिष्टी"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        संपर्क सूत्र (Family Contact Numbers)
                      </label>
                      <input
                        type="text"
                        value={draft.familyDetails?.contactPersons || ''}
                        onChange={(e) => updateFamilyDetails({ contactPersons: e.target.value })}
                        placeholder="श्री राजेश शर्मा: +91 98260 00001"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Family Invitation Message</label>
                    <textarea
                      rows={3}
                      value={draft.familyMessage}
                      onChange={(e) => setDraft({ ...draft, familyMessage: e.target.value })}
                      placeholder="With the blessings of our elders, we joyfully invite you..."
                      className="hk-input px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              ) : null}

              {/* STEP 4: WEDDING EVENTS */}
              {step === 4 ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                        Step 04 · Wedding Events
                      </p>
                      <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#C6A15B]" />
                        <span>Ceremony Timeline ({draft.events.length})</span>
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddEvent('Custom Event')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer min-h-[40px]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Event</span>
                    </button>
                  </div>

                  {/* 1-Click Traditional 8-Ceremony Hindi Timeline Loader */}
                  <div className="rounded-2xl border border-[#C6A15B]/40 bg-[#FAF7F2] dark:bg-[#170E13] p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div>
                      <p className="text-xs font-bold text-[#7B1120] dark:text-[#E9D9B8]">
                        🇮🇳 Traditional Hindi Function Timeline (मांगलिक कार्यक्रम)
                      </p>
                      <p className="text-[11px] opacity-70">
                        मंडप स्थापना · हल्दी · मेहंदी · महिला संगीत · बारात · वरमाला · पाणिग्रहण संस्कार · विदाई
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLoadTraditionalHindiTimeline}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#7B1120] text-[#FAF7F2] text-xs font-bold cursor-pointer hover:bg-[#5E0D18] min-h-[36px]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#E9D9B8]" />
                      <span>Load All 8 Hindi Ceremonies</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold opacity-70">Quick-Add Traditional Hindi Functions:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {TRADITIONAL_HINDI_FUNCTION_CHIPS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleAddEvent(preset)}
                          className="px-3 py-1.5 rounded-full border border-[#7B1120]/35 bg-[#7B1120]/5 dark:bg-[#C6A15B]/10 text-[11px] font-semibold hover:border-[#C6A15B] cursor-pointer ws-font-hi"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_EVENT_NAMES.filter(
                      (p) => !(TRADITIONAL_HINDI_FUNCTION_CHIPS as readonly string[]).includes(p)
                    ).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleAddEvent(preset)}
                        className="px-3 py-1.5 rounded-full border border-[#C6A15B]/35 text-[11px] font-semibold hover:border-[#C6A15B] hover:bg-[#C6A15B]/10 cursor-pointer"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {draft.events.map((ev, idx) => (
                      <div
                        key={ev.id}
                        className="rounded-2xl border border-[#C6A15B]/25 p-4 space-y-3 bg-[#FAF7F2] dark:bg-[#170E13]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B]">
                            Ceremony 0{idx + 1}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveEvent(idx, -1)}
                              className="p-1.5 rounded-lg border border-[#C6A15B]/30 disabled:opacity-30 cursor-pointer"
                              aria-label="Move ceremony up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === draft.events.length - 1}
                              onClick={() => handleMoveEvent(idx, 1)}
                              className="p-1.5 rounded-lg border border-[#C6A15B]/30 disabled:opacity-30 cursor-pointer"
                              aria-label="Move ceremony down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(ev.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer ml-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={ev.name}
                            onChange={(e) => handleUpdateEvent(ev.id, { name: e.target.value })}
                            placeholder="Event Name"
                            className="hk-input px-3 py-2 text-xs min-h-[42px]"
                          />
                          <input
                            type="date"
                            value={ev.date}
                            onChange={(e) => handleUpdateEvent(ev.id, { date: e.target.value })}
                            className="hk-input px-3 py-2 text-xs min-h-[42px]"
                          />
                          <input
                            type="text"
                            value={ev.time}
                            onChange={(e) => handleUpdateEvent(ev.id, { time: e.target.value })}
                            placeholder="Time (e.g. 07:00 PM)"
                            className="hk-input px-3 py-2 text-xs min-h-[42px]"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={ev.venue}
                            onChange={(e) => handleUpdateEvent(ev.id, { venue: e.target.value })}
                            placeholder="Event Venue / Hall"
                            className="hk-input px-3 py-2 text-xs min-h-[42px]"
                          />
                          <input
                            type="text"
                            value={ev.dressCode || ''}
                            onChange={(e) => handleUpdateEvent(ev.id, { dressCode: e.target.value })}
                            placeholder="Optional Dress Code (e.g. Festive Yellow)"
                            className="hk-input px-3 py-2 text-xs min-h-[42px]"
                          />
                          <select
                            value={ev.icon || ''}
                            onChange={(e) => handleUpdateEvent(ev.id, { icon: e.target.value })}
                            className="hk-input px-3 py-2 text-xs min-h-[42px] ws-font-hi"
                            aria-label="Decorative ceremony icon"
                          >
                            <option value="">Auto Ceremony Icon</option>
                            {HINDI_EVENT_ICON_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.symbol} {opt.labelHi} ({opt.labelEn})
                              </option>
                            ))}
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          value={ev.description}
                          onChange={(e) => handleUpdateEvent(ev.id, { description: e.target.value })}
                          placeholder="Short ceremony note or highlights..."
                          className="hk-input px-3 py-2 text-xs"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C6A15B]/40 text-[11px] font-semibold cursor-pointer">
                            <Upload className="w-3.5 h-3.5 text-[#C6A15B]" />
                            <span>
                              {uploadingSlot === ev.id
                                ? 'Uploading...'
                                : ev.imageUrl
                                  ? 'Change Event Photo'
                                  : 'Add Optional Event Photo'}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="hidden"
                              onChange={(e) =>
                                uploadImage(e.target.files?.[0], ev.id, (url) =>
                                  handleUpdateEvent(ev.id, { imageUrl: url })
                                )
                              }
                            />
                          </label>
                          {ev.imageUrl ? (
                            <button
                              type="button"
                              onClick={() => handleUpdateEvent(ev.id, { imageUrl: '' })}
                              className="text-[11px] text-rose-600 font-semibold cursor-pointer"
                            >
                              Remove Photo
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Couple Story Timeline Editor (Used by Cinematic Story Wedding & Interactive Websites) */}
                  <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#FAF7F2] dark:bg-[#170E13] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">
                          Our Story Timeline ({(draft.storyMilestones || []).length} Chapters)
                        </p>
                        <p className="text-[11px] opacity-70">
                          Featured in Cinematic Story Wedding — add milestones like First Meeting, Proposal &amp; Roka.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddStoryMilestone}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-[11px] font-semibold cursor-pointer min-h-[34px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Story Chapter</span>
                      </button>
                    </div>
                    {(draft.storyMilestones || []).map((st) => (
                      <div
                        key={st.id}
                        className="rounded-xl border border-[#C6A15B]/25 bg-white dark:bg-[#21131B] p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={st.year}
                            onChange={(e) => handleUpdateStoryMilestone(st.id, { year: e.target.value })}
                            placeholder="Year (e.g. 2024)"
                            className="hk-input px-2.5 py-1.5 text-xs w-24 min-h-[38px]"
                          />
                          <input
                            type="text"
                            value={st.title}
                            onChange={(e) => handleUpdateStoryMilestone(st.id, { title: e.target.value })}
                            placeholder="Chapter Title"
                            className="hk-input px-2.5 py-1.5 text-xs flex-1 min-h-[38px]"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteStoryMilestone(st.id)}
                            className="text-rose-500 p-1.5 cursor-pointer"
                            aria-label="Delete story chapter"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={st.description}
                          onChange={(e) =>
                            handleUpdateStoryMilestone(st.id, { description: e.target.value })
                          }
                          placeholder="Short story memory..."
                          className="hk-input px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* STEP 5: VENUE & MAPS */}
              {step === 5 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 05 · Venue &amp; Maps
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#C6A15B]" />
                      <span>Wedding Venue &amp; Google Maps Pin</span>
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Wedding Venue Name *</label>
                      <input
                        type="text"
                        value={draft.weddingVenue}
                        onChange={(e) => setDraft({ ...draft, weddingVenue: e.target.value })}
                        placeholder="The Royal Garden, Ujjain"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">City &amp; State</label>
                      <input
                        type="text"
                        value={draft.venueCity}
                        onChange={(e) => setDraft({ ...draft, venueCity: e.target.value })}
                        placeholder="Ujjain, Madhya Pradesh"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Google Maps Directions Link</label>
                    <input
                      type="url"
                      value={draft.googleMapsLink}
                      onChange={(e) => setDraft({ ...draft, googleMapsLink: e.target.value })}
                      placeholder="https://maps.google.com/?q=..."
                      className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Arrival Landmark &amp; Parking Directions (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={draft.venueDirections || ''}
                      onChange={(e) => setDraft({ ...draft, venueDirections: e.target.value })}
                      placeholder="Valet parking available at Gate 2, opposite Freeganj Clock Tower..."
                      className="hk-input px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              ) : null}

              {/* STEP 6: PHOTOS & GALLERY */}
              {step === 6 ? (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 06 · Photos &amp; Gallery
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <ImagePlus className="w-5 h-5 text-[#C6A15B]" />
                      <span>Couple Portraits &amp; Gallery</span>
                    </h2>
                  </div>

                  {activeTemplate.customizableSchema?.photos === false ? (
                    <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#FAF7F2] dark:bg-[#170E13] p-4 text-xs text-[#241B19]/80 dark:text-[#E9D9B8]/80">
                      This studio-coded template uses curated built-in artwork and backgrounds defined by the designer. Photo uploads are locked for visual layout fidelity.
                    </div>
                  ) : null}

                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${activeTemplate.customizableSchema?.photos === false ? 'opacity-45 pointer-events-none select-none' : ''}`}>
                    {(
                      [
                        ['couplePhoto', 'Main Couple Hero Photo'],
                        ['secondaryPhoto', 'Secondary / Story Photo (Opt.)'],
                        ['groomPhoto', 'Groom Portrait (Opt.)'],
                        ['bridePhoto', 'Bride Portrait (Opt.)'],
                      ] as const
                    ).map(([field, label]) => (
                      <div
                        key={field}
                        className="rounded-2xl border border-[#C6A15B]/30 p-3 space-y-2 text-center bg-[#FAF7F2] dark:bg-[#170E13]"
                      >
                        <p className="text-[11px] font-semibold">{label}</p>
                        {draft[field] ? (
                          <img
                            src={draft[field]}
                            alt={label}
                            referrerPolicy="no-referrer"
                            className="w-full h-28 object-cover rounded-xl"
                          />
                        ) : (
                          <div className="w-full h-28 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center text-[#C6A15B]">
                            <ImagePlus className="w-6 h-6" />
                          </div>
                        )}
                        <label className="inline-flex items-center justify-center gap-1.5 w-full px-2.5 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-[11px] font-semibold cursor-pointer min-h-[38px]">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingSlot === field ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) =>
                              uploadImage(e.target.files?.[0], field, (url) =>
                                setDraft((prev) => ({ ...prev, [field]: url }))
                              )
                            }
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#C6A15B]/20 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold">
                        Photo Gallery ({draft.galleryPhotos.length}) · Reorder with arrows
                      </p>
                      <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer min-h-[40px]">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{uploadingSlot === 'gallery' ? 'Uploading...' : 'Add Gallery Photo'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) =>
                            uploadImage(e.target.files?.[0], 'gallery', (url) =>
                              setDraft((prev) => ({
                                ...prev,
                                galleryPhotos: [
                                  ...prev.galleryPhotos,
                                  {
                                    id: `gal-${Date.now()}`,
                                    url,
                                    caption: 'Wedding Memories',
                                    sortOrder: prev.galleryPhotos.length + 1,
                                  },
                                ],
                              }))
                            )
                          }
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {draft.galleryPhotos.map((ph, idx) => (
                        <div
                          key={ph.id}
                          className="rounded-xl border border-[#C6A15B]/25 overflow-hidden bg-[#FAF7F2] dark:bg-[#170E13]"
                        >
                          <img
                            src={ph.url}
                            alt={ph.caption}
                            referrerPolicy="no-referrer"
                            className="w-full h-24 object-cover"
                          />
                          <div className="p-2 space-y-1.5">
                            <input
                              type="text"
                              value={ph.caption}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  galleryPhotos: prev.galleryPhotos.map((p) =>
                                    p.id === ph.id ? { ...p, caption: e.target.value } : p
                                  ),
                                }))
                              }
                              placeholder="Caption"
                              className="w-full text-[11px] bg-transparent border-b border-[#C6A15B]/35 py-0.5 outline-none"
                            />
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMovePhoto(idx, -1)}
                                  className="p-1 rounded border border-[#C6A15B]/30 disabled:opacity-30 cursor-pointer"
                                  aria-label="Move photo earlier"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === draft.galleryPhotos.length - 1}
                                  onClick={() => handleMovePhoto(idx, 1)}
                                  className="p-1 rounded border border-[#C6A15B]/30 disabled:opacity-30 cursor-pointer"
                                  aria-label="Move photo later"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    galleryPhotos: prev.galleryPhotos.filter((p) => p.id !== ph.id),
                                  }))
                                }
                                className="text-rose-500 p-1 cursor-pointer"
                                aria-label="Remove photo"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* STEP 7: PERSONALIZATION & 9 OPENING EXPERIENCES */}
              {step === 7 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 07 · Personalization &amp; Opening
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Wand2 className="w-5 h-5 text-[#C6A15B]" />
                      <span>Opening Animation, Fonts &amp; Palette</span>
                    </h2>
                  </div>

                  {/* 9 Opening Experience Selector */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold">
                        Interactive Opening Experience (9 Styles)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLiveOpening(true);
                          setPreviewOpeningReplay((k) => k + 1);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Test in Live Preview</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {WEDDING_OPENING_EXPERIENCES.map((exp) => {
                        const active =
                          (draft.openingStyle || activeTemplate.defaultOpening || 'envelope') === exp.id;
                        return (
                          <button
                            key={exp.id}
                            type="button"
                            onClick={() => {
                              setDraft({ ...draft, openingStyle: exp.id as WeddingOpeningStyle });
                              setShowLiveOpening(true);
                              setPreviewOpeningReplay((k) => k + 1);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              active
                                ? 'border-[#C6A15B] bg-[#21131B] text-[#FAF7F2] shadow'
                                : 'border-[#C6A15B]/25 bg-[#FAF7F2] dark:bg-[#170E13] hover:border-[#C6A15B]'
                            }`}
                          >
                            <p className="text-xs font-semibold leading-tight">{exp.name}</p>
                            <p
                              className={`text-[10px] mt-0.5 line-clamp-1 ${
                                active ? 'text-[#E9D9B8]/75' : 'opacity-65'
                              }`}
                            >
                              {exp.idealFor}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Typography Style</label>
                      <select
                        value={draft.typographyStyle || 'editorial'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            typographyStyle: e.target.value as WeddingTypographyStyle,
                          })
                        }
                        className="hk-input px-3 py-2.5 text-xs sm:text-sm min-h-[44px]"
                      >
                        <option value="editorial">Editorial Serif</option>
                        <option value="royal">Royal Crest (Cinzel)</option>
                        <option value="script">Romantic Cormorant</option>
                        <option value="modern">Modern Minimal Sans</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Canvas Finish</label>
                      <select
                        value={draft.backgroundStyle || 'classic'}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            backgroundStyle: e.target.value as WeddingBackgroundStyle,
                          })
                        }
                        className="hk-input px-3 py-2.5 text-xs sm:text-sm min-h-[44px]"
                      >
                        <option value="classic">Classic Paper</option>
                        <option value="silk">Warm Silk Glow</option>
                        <option value="botanical">Soft Botanical Tint</option>
                        <option value="starlight">Evening Starlight</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        {wt('inviteLanguageLabel', uiLang)}
                      </label>
                      <select
                        value={draft.language}
                        onChange={(e) => {
                          const nextLang = e.target.value as WeddingLanguage;
                          setDraft({
                            ...draft,
                            language: nextLang,
                            bilingualEnabled: nextLang === 'Hinglish' ? true : draft.bilingualEnabled,
                          });
                        }}
                        className="hk-input px-3 py-2.5 text-xs sm:text-sm min-h-[44px]"
                      >
                        {(
                          catalog.settings.guestManagement?.enabledLanguages || [
                            'English',
                            'Hindi',
                            'Hinglish',
                            'Urdu + English',
                          ]
                        ).map((lng) => (
                          <option key={lng} value={lng}>
                            {lng === 'Hindi'
                              ? '🇮🇳 हिंदी (Hindi)'
                              : lng === 'Hinglish'
                                ? '🇮🇳 हिंदी + English (Bilingual)'
                                : lng}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Indian Printed Card Booklet Mode + Traditional Motif Artwork Selector */}
                  <div className="rounded-2xl border border-[#C6A15B]/40 p-4 space-y-4 bg-[#FAF7F2] dark:bg-[#170E13]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#7B1120] dark:text-[#E9D9B8]">
                          🇮🇳 Real Indian Printed Card Booklet Experience &amp; Sacred Motifs
                        </p>
                        <p className="text-[11px] opacity-70">
                          Present your invitation as an authentic 9-section Indian Patrika Booklet (Cover → Ganesh Vandana → Couple → Events → Family → Venue → RSVP → Blessing) with Printable PDF &amp; PNG export.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer px-3 py-1.5 rounded-full border border-[#C6A15B]/50 bg-white dark:bg-[#21131B]">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.bookletMode)}
                          onChange={(e) => setDraft({ ...draft, bookletMode: e.target.checked })}
                        />
                        <span>9-Section Booklet Mode</span>
                      </label>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-semibold">
                        Traditional Artwork Motif (पारंपरिक चिह्न चुनें)
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {TRADITIONAL_MOTIF_OPTIONS.map((m) => {
                          const active = (draft.traditionalMotif || activeTemplate.defaultMotif || 'ganesh') === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() =>
                                setDraft({ ...draft, traditionalMotif: m.id as WeddingTraditionalMotif })
                              }
                              className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                                active
                                  ? 'border-[#C6A15B] bg-[#7B1120] text-[#FAF7F2]'
                                  : 'border-[#C6A15B]/30 bg-white dark:bg-[#21131B] hover:border-[#C6A15B]'
                              }`}
                            >
                              <p className="text-xs font-bold ws-font-hi">{m.labelHi}</p>
                              <p className={`text-[10px] ${active ? 'text-[#E9D9B8]' : 'opacity-65'}`}>
                                {m.labelEn}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[11px] font-semibold">
                            Ganesh Vandana / Shloka (गणेश वंदना)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const currIdx = CURATED_GANESH_VANDANA_SHLOKAS.indexOf(
                                draft.ganeshVandana || ''
                              );
                              const next =
                                CURATED_GANESH_VANDANA_SHLOKAS[
                                  (currIdx + 1) % CURATED_GANESH_VANDANA_SHLOKAS.length
                                ];
                              setDraft({ ...draft, ganeshVandana: next });
                            }}
                            className="text-[10px] font-bold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                          >
                            Switch Shloka Preset
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={draft.ganeshVandana ?? CURATED_GANESH_VANDANA_SHLOKAS[0]}
                          onChange={(e) => setDraft({ ...draft, ganeshVandana: e.target.value })}
                          className="hk-input px-3 py-2 text-xs ws-font-hi"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[11px] font-semibold">
                            Closing Blessing (समापन आशीर्वाद)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const currIdx = CURATED_CLOSING_BLESSINGS.indexOf(
                                draft.closingBlessing || ''
                              );
                              const next =
                                CURATED_CLOSING_BLESSINGS[
                                  (currIdx + 1) % CURATED_CLOSING_BLESSINGS.length
                                ];
                              setDraft({ ...draft, closingBlessing: next });
                            }}
                            className="text-[10px] font-bold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                          >
                            Switch Preset
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={draft.closingBlessing ?? CURATED_CLOSING_BLESSINGS[0]}
                          onChange={(e) => setDraft({ ...draft, closingBlessing: e.target.value })}
                          className="hk-input px-3 py-2 text-xs ws-font-hi"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bilingual Card Content & Editable Hindi / English Invitation Messages */}
                  <div className="rounded-2xl border border-[#C6A15B]/30 p-4 space-y-3 bg-[#FAF7F2] dark:bg-[#170E13]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold">
                          🇮🇳 हिंदी / English Invitation Messages &amp; Guest Greeting
                        </p>
                        <p className="text-[11px] opacity-70">
                          Customize how your invitation reads in Hindi, English, or Bilingual mode.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(draft.bilingualEnabled)}
                          onChange={(e) =>
                            setDraft({ ...draft, bilingualEnabled: e.target.checked })
                          }
                        />
                        <span>{wt('bilingualToggle', uiLang)}</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          {wt('englishMessageLabel', uiLang)}
                        </label>
                        <textarea
                          rows={2}
                          value={
                            draft.invitationMessageEn ??
                            'We cordially invite you to celebrate our wedding.'
                          }
                          onChange={(e) =>
                            setDraft({ ...draft, invitationMessageEn: e.target.value })
                          }
                          className="hk-input px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          {wt('hindiMessageLabel', uiLang)}
                        </label>
                        <textarea
                          rows={2}
                          value={
                            draft.invitationMessageHi ??
                            'आपको हमारे विवाह समारोह में सादर आमंत्रित करते हैं।'
                          }
                          onChange={(e) =>
                            setDraft({ ...draft, invitationMessageHi: e.target.value })
                          }
                          className="hk-input px-3 py-2 text-xs ws-font-hi"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
                      <div>
                        <label className="block text-[11px] font-semibold mb-1">
                          {wt('greetingStyleLabel', uiLang)} (Royal &amp; Luxury)
                        </label>
                        <select
                          value={draft.greetingStyle || 'royal_hindi'}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              greetingStyle: e.target.value as WeddingGreetingStyle,
                            })
                          }
                          className="hk-input px-3 py-2 text-xs min-h-[40px]"
                        >
                          <option value="royal_hindi">आदरणीय श्री रमेश शर्मा जी (Royal Hindi)</option>
                          <option value="warm_english">Dear Ramesh Sharma (Warm English)</option>
                          <option value="bilingual_grand">Bilingual Grand</option>
                          <option value="minimal_editorial">Minimal Editorial</option>
                        </select>
                      </div>
                      <div className="rounded-xl border border-[#C6A15B]/35 bg-white dark:bg-[#21131B] px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-widest text-[#9A6B2F] dark:text-[#C6A15B]">
                          Sample Guest Plaque
                        </p>
                        <p className="text-xs font-semibold ws-font-hi mt-0.5">
                          {
                            formatPersonalizedGreeting(
                              draft.language === 'English' ? 'Ramesh Sharma' : 'रमेश शर्मा',
                              draft.greetingStyle || 'royal_hindi',
                              draft.bilingualEnabled
                                ? 'bilingual'
                                : draft.language === 'Hindi'
                                  ? 'hi'
                                  : 'en'
                            ).primary
                          }
                        </p>
                      </div>
                    </div>
                  </div>

                  {activeTemplate.customizableSchema?.text_color !== false ? (
                    <div>
                      <label className="block text-xs font-semibold mb-2">Primary Accent Swatch</label>
                      <div className="flex flex-wrap items-center gap-2">
                        {THEME_SWATCHES.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setDraft({ ...draft, themeColor: hex })}
                            className={`w-9 h-9 rounded-full border-2 cursor-pointer transition-transform ${
                              draft.themeColor === hex
                                ? 'border-[#C6A15B] scale-110'
                                : 'border-white shadow'
                            }`}
                            style={{ backgroundColor: hex }}
                            aria-label={`Select color ${hex}`}
                          />
                        ))}
                        <input
                          type="color"
                          value={draft.themeColor}
                          onChange={(e) => setDraft({ ...draft, themeColor: e.target.value })}
                          className="w-9 h-9 rounded-lg cursor-pointer border border-[#C6A15B]/40"
                          title="Custom Accent Color"
                        />
                      </div>
                    </div>
                  ) : null}

                  {/* Unified 3D Text Effects & Typography Studio (10 Editable Presets, Hindi Headings, Metallic Foils) */}
                  {activeTemplate.customizableSchema?.font_style !== false ? (
                    <WeddingTextStyleStudio
                      value={draft.textStyle}
                      templateSlug={activeTemplate.slug}
                      groomName={draft.groomName}
                      brideName={draft.brideName}
                      hindiHeadingPreset={draft.hindiHeadingPreset}
                      onChangeHindiHeadingPreset={(preset) =>
                        setDraft((prev) => ({ ...prev, hindiHeadingPreset: preset }))
                      }
                      onChange={(nextStyle) => setDraft({ ...draft, textStyle: nextStyle })}
                    />
                  ) : (
                    <div className="rounded-2xl border border-[#C6A15B]/30 bg-[#FAF7F2] dark:bg-[#170E13] p-4 text-xs text-[#241B19]/75 dark:text-[#E9D9B8]/75">
                      Typography &amp; 3D foil presets are studio-locked by this template&apos;s custom code configuration.
                    </div>
                  )}

                  {/* Multi-Page Indian Printed Card & Booklet Editor */}
                  <WeddingMultiPageEditor
                    draft={draft}
                    template={activeTemplate}
                    onUpdateDraft={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
                    onUploadImage={uploadImage}
                    uploadingSlot={uploadingSlot}
                  />

                  {/* Wedding Music Studio (8 Uploaded MP3 Tracks + Per-Template Independence + Custom Upload) */}
                  {activeTemplate.customizableSchema?.music !== false ? (
                    <WeddingMusicStudioPanel
                      draft={draft}
                      template={activeTemplate}
                      uploadingMusic={uploadingMusic}
                      onUpdateMusic={handleUpdateMusic}
                      onUploadCustomMusic={(file) => void handleUploadMusic(file)}
                      onRestoreDefault={handleRestoreDefaultMusic}
                    />
                  ) : (
                    <div className="rounded-2xl border border-[#C6A15B]/30 bg-[#FAF7F2] dark:bg-[#170E13] p-4 text-xs text-[#241B19]/75 dark:text-[#E9D9B8]/75">
                      This template uses a choreographed scene soundtrack managed directly in the template code.
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Family WhatsApp Number</label>
                      <input
                        type="text"
                        value={draft.whatsappNumber}
                        onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                        placeholder="+91 98XXXXXXXX"
                        className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer pt-4">
                      <input
                        type="checkbox"
                        checked={draft.showGaneshVandana !== false}
                        onChange={(e) => setDraft({ ...draft, showGaneshVandana: e.target.checked })}
                      />
                      <span>Show Optional Ganesh Vandana Banner (Royal Palace)</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Custom Closing Blessing</label>
                    <textarea
                      rows={2}
                      value={draft.customMessage}
                      onChange={(e) => setDraft({ ...draft, customMessage: e.target.value })}
                      placeholder="Your presence and blessings are our greatest gift..."
                      className="hk-input px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              ) : null}

              {/* STEP 8: RSVP & GUEST CONTROLS */}
              {step === 8 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 08 · RSVP &amp; Guest Controls
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#C6A15B]" />
                      <span>Attendance Tracking &amp; Blessings Wall</span>
                    </h2>
                    <p className="text-xs text-[#241B19]/70 dark:text-[#E9D9B8]/70">
                      Configure interactive guest RSVP questions and blessings wall controls. All responses appear in your Customer Portal with CSV export.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="rounded-2xl border border-[#C6A15B]/30 p-4 flex items-start gap-3 cursor-pointer bg-[#FAF7F2] dark:bg-[#170E13]">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={draft.rsvpEnabled}
                        onChange={(e) => setDraft({ ...draft, rsvpEnabled: e.target.checked })}
                      />
                      <div>
                        <p className="text-xs font-bold">Enable Interactive Guest RSVP</p>
                        <p className="text-[11px] opacity-70 mt-0.5">
                          Collect guest name, phone, headcount, attendance status, and ceremony picks.
                        </p>
                      </div>
                    </label>

                    <label className="rounded-2xl border border-[#C6A15B]/30 p-4 flex items-start gap-3 cursor-pointer bg-[#FAF7F2] dark:bg-[#170E13]">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={draft.guestWishesEnabled}
                        onChange={(e) =>
                          setDraft({ ...draft, guestWishesEnabled: e.target.checked })
                        }
                      />
                      <div>
                        <p className="text-xs font-bold">Enable Guest Blessings Wall</p>
                        <p className="text-[11px] opacity-70 mt-0.5">
                          Allow loved ones to leave warm wishes displayed on your invitation.
                        </p>
                      </div>
                    </label>
                  </div>

                  {draft.rsvpEnabled ? (
                    <div className="space-y-3 pt-2 border-t border-[#C6A15B]/20">
                      <p className="text-xs font-semibold">
                        Optional Custom RSVP Questions ({(draft.rsvpQuestions || []).length}/5)
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newRsvpQuestion}
                          onChange={(e) => setNewRsvpQuestion(e.target.value)}
                          placeholder="e.g. Do you need airport / station pickup?"
                          className="hk-input px-3.5 py-2 text-xs flex-1 min-h-[42px]"
                        />
                        <button
                          type="button"
                          onClick={handleAddRsvpQuestion}
                          className="px-4 py-2 rounded-xl bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                      {(draft.rsvpQuestions || []).length > 0 ? (
                        <div className="space-y-2">
                          {(draft.rsvpQuestions || []).map((q, idx) => (
                            <div
                              key={`${q}-${idx}`}
                              className="flex items-center justify-between gap-2 rounded-xl border border-[#C6A15B]/25 px-3 py-2 text-xs bg-[#FAF7F2] dark:bg-[#170E13]"
                            >
                              <span>{q}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    rsvpQuestions: (prev.rsvpQuestions || []).filter((_, i) => i !== idx),
                                  }))
                                }
                                className="text-rose-500 cursor-pointer"
                                aria-label="Remove question"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* STEP 9: LIVE PREVIEW CHECKPOINT */}
              {step === 9 ? (
                <div className="space-y-5">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 09 · Live Preview Checkpoint
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <Eye className="w-5 h-5 text-[#C6A15B]" />
                      <span>Review Your Complete Invitation</span>
                    </h2>
                    <p className="text-xs text-[#241B19]/70 dark:text-[#E9D9B8]/70">
                      Test your opening animation, mobile layout, and desktop presentation before proceeding to checkout.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#C6A15B]/30 bg-[#FAF7F2] dark:bg-[#170E13] p-5 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Template</span>
                      <span className="font-semibold">{activeTemplate.name}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Opening Animation</span>
                      <span className="font-semibold capitalize">
                        {(draft.openingStyle || activeTemplate.defaultOpening || 'envelope').replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Couple</span>
                      <span className="font-semibold">
                        {draft.groomName} &amp; {draft.brideName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Custom Link</span>
                      <span className="font-mono font-semibold text-[#9A6B2F] dark:text-[#C6A15B]">
                        /w/{draft.slug || 'auto-generated'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Wedding Date</span>
                      <span className="font-semibold font-mono">{draft.weddingDate || 'Not set'}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="opacity-65">Events &amp; Gallery</span>
                      <span className="font-semibold">
                        {draft.events.length} Ceremonies · {draft.galleryPhotos.length} Photos
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFullPreviewViewport('mobile');
                        setFullPreviewOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-semibold text-[#21131B] cursor-pointer min-h-[46px]"
                      style={{
                        backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                      }}
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Preview Mobile + Opening</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFullPreviewViewport('desktop');
                        setFullPreviewOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#C6A15B]/50 text-xs font-semibold cursor-pointer min-h-[46px]"
                    >
                      <Maximize2 className="w-4 h-4 text-[#C6A15B]" />
                      <span>Preview Desktop Full View</span>
                    </button>
                  </div>

                  {/* Direct 3D PNG / PDF / Animated Video Export Studio Trigger */}
                  <div className="rounded-2xl border border-[#C6A15B]/45 bg-[#21131B] text-[#FAF7F2] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#F6DF98] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>3D Print-Ready PNG, PDF Booklet &amp; Animated Video</span>
                      </p>
                      <p className="text-[11px] text-[#E9D9B8]/75 mt-0.5">
                        Preview and download high-resolution 1x/2x/3x PNG, A4/A5/5×7 PDF, or 5s video using your exact 3D text styles.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setExportStudioTab('png');
                        setExportStudioOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-[#21131B] cursor-pointer"
                      style={{
                        backgroundImage: 'linear-gradient(135deg, #FCEAC0 0%, #C6A15B 100%)',
                      }}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Open Export Studio</span>
                    </button>
                  </div>
                </div>
              ) : null}

              {/* STEP 10: PACKAGE, CONFIGURABLE ADD-ONS, COUPON, ACCOUNT & PAYMENT */}
              {step === 10 ? (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9A6B2F] dark:text-[#C6A15B]">
                      Step 10 · Package, Add-ons &amp; Checkout
                    </p>
                    <h2 className="ws-font-editorial text-2xl sm:text-3xl font-semibold flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-[#C6A15B]" />
                      <span>Choose Plan &amp; Finalize Your Invitation</span>
                    </h2>
                  </div>

                  {!placedOrder ? (
                    <div className="space-y-5">
                      {/* Package Selector */}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold">1. Select Hosting Package</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {catalog.packages.map((pkg) => {
                            const selected = activePackage.id === pkg.id;
                            return (
                              <button
                                key={pkg.id}
                                type="button"
                                onClick={() => {
                                  setDraft({ ...draft, packageId: pkg.id });
                                  setAppliedCoupon(null);
                                  setCouponMessage(null);
                                }}
                                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer space-y-1 ${
                                  selected
                                    ? 'border-[#C6A15B] bg-[#FAF7F2] dark:bg-[#2C1822] ring-2 ring-[#C6A15B]/40'
                                    : 'border-[#C6A15B]/25 hover:border-[#C6A15B]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="ws-font-editorial text-lg font-semibold">
                                    {pkg.name}
                                  </span>
                                  <span className="font-mono text-sm font-bold text-[#9A6B2F] dark:text-[#C6A15B] tabular-nums">
                                    {currency}
                                    {pkg.priceInr}
                                  </span>
                                </div>
                                <p className="text-[11px] opacity-70">
                                  {pkg.durationDays} days · {pkg.allowRsvp ? 'RSVP' : 'Events'} ·{' '}
                                  {pkg.allowQr ? 'QR + Maps' : 'Standard Link'}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Configurable Optional Add-ons */}
                      {activeAddons.length > 0 ? (
                        <div className="space-y-2">
                          <p className="text-xs font-semibold">2. Optional Studio Add-ons</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {activeAddons.map((addon) => {
                              const checked = selectedAddonIds.includes(addon.id);
                              return (
                                <label
                                  key={addon.id}
                                  className={`rounded-xl border p-3 flex items-start gap-2.5 cursor-pointer transition-colors ${
                                    checked
                                      ? 'border-[#C6A15B] bg-[#FAF7F2] dark:bg-[#2C1822]'
                                      : 'border-[#C6A15B]/25 hover:border-[#C6A15B]/60'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    className="mt-0.5"
                                    checked={checked}
                                    onChange={() => toggleAddon(addon.id)}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <span className="text-xs font-semibold leading-snug">
                                        {addon.name}
                                      </span>
                                      <span className="font-mono text-[11px] font-bold text-[#9A6B2F] dark:text-[#C6A15B] shrink-0">
                                        +{currency}
                                        {addon.priceInr}
                                      </span>
                                    </div>
                                    <p className="text-[10px] opacity-70 mt-0.5 leading-snug">
                                      {addon.description}
                                    </p>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}

                      {/* Coupon Code Input */}
                      <div className="space-y-2">
                        <p className="text-xs font-semibold inline-flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-[#C6A15B]" />
                          <span>Have a Coupon Code?</span>
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            placeholder="Enter coupon code"
                            className="hk-input px-3.5 py-2 text-xs font-mono uppercase flex-1 min-h-[42px]"
                          />
                          <button
                            type="button"
                            disabled={checkingCoupon || !couponInput.trim()}
                            onClick={handleApplyCoupon}
                            className="px-4 py-2 rounded-xl border border-[#C6A15B]/50 text-xs font-semibold hover:bg-[#C6A15B]/15 cursor-pointer disabled:opacity-45"
                          >
                            {checkingCoupon ? 'Checking...' : 'Apply'}
                          </button>
                        </div>
                        {couponMessage ? (
                          <p
                            className={`text-[11px] font-semibold ${
                              couponMessage.ok ? 'text-emerald-600' : 'text-rose-500'
                            }`}
                          >
                            {couponMessage.text}
                          </p>
                        ) : null}
                      </div>

                      {/* Transparent Cost Breakdown */}
                      <div className="rounded-2xl bg-[#FAF7F2] dark:bg-[#170E13] border border-[#C6A15B]/30 p-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="opacity-70">
                            {activePackage.name} ({activePackage.durationDays} days hosting)
                          </span>
                          <span className="font-mono font-semibold">
                            {currency}
                            {activePackage.priceInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                        {selectedAddons.map((a) => (
                          <div key={a.id} className="flex justify-between">
                            <span className="opacity-70">+ {a.name}</span>
                            <span className="font-mono font-semibold">
                              {currency}
                              {a.priceInr.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                        {discountInr > 0 && appliedCoupon ? (
                          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                            <span>Coupon ({appliedCoupon.code})</span>
                            <span className="font-mono font-semibold">
                              -{currency}
                              {discountInr.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex justify-between pt-2 border-t border-[#C6A15B]/25 text-sm">
                          <span className="font-bold">Total Payable (Server-Verified)</span>
                          <span className="font-mono font-bold text-[#9A6B2F] dark:text-[#C6A15B] tabular-nums">
                            {currency}
                            {finalTotalInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {!customer ? (
                    <div className="space-y-4 pt-2 border-t border-[#C6A15B]/20">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">
                          {authMode === 'register'
                            ? 'Create Customer Account to Place Order'
                            : 'Sign In to Your Customer Account'}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                          className="text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B] underline cursor-pointer"
                        >
                          {authMode === 'register' ? 'Already registered? Sign In' : 'New customer? Register'}
                        </button>
                      </div>
                      <form onSubmit={handleInlineAuth} className="space-y-3">
                        {authMode === 'register' ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              required
                              value={authForm.fullName}
                              onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                              placeholder="Your Full Name *"
                              className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                            <input
                              type="tel"
                              required
                              value={authForm.phone}
                              onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                              placeholder="WhatsApp / Mobile Number *"
                              className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                          </div>
                        ) : null}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="email"
                            required
                            value={authForm.email}
                            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                            placeholder="Email Address *"
                            className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                          />
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={authForm.password}
                            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                            placeholder="Password (min 6 chars) *"
                            className="hk-input px-3.5 py-2.5 text-sm min-h-[44px]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full py-3 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-sm font-semibold cursor-pointer min-h-[46px]"
                        >
                          {authBusy
                            ? 'Please wait...'
                            : authMode === 'register'
                              ? 'Create Account & Continue'
                              : 'Sign In & Continue'}
                        </button>
                      </form>
                    </div>
                  ) : !placedOrder ? (
                    <div className="space-y-3">
                      <p className="text-xs opacity-70">
                        Signed in as <strong>{customer.fullName}</strong> ({customer.phone})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          disabled={savingDraft}
                          onClick={() => persistInvitationDraft()}
                          className="py-3 px-4 rounded-full border border-[#C6A15B]/45 text-xs font-semibold cursor-pointer min-h-[46px]"
                        >
                          Save as Draft Only
                        </button>
                        <button
                          type="button"
                          disabled={submittingOrder}
                          onClick={handlePlaceOrder}
                          className="py-3 px-4 rounded-full text-[#21131B] text-sm font-semibold cursor-pointer min-h-[46px] inline-flex items-center justify-center gap-2"
                          style={{
                            backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                          }}
                        >
                          {submittingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                          <span>
                            Place Order &amp; Pay ({currency}
                            {finalTotalInr.toLocaleString('en-IN')})
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : paymentDone ? (
                    <div className="text-center space-y-4 py-4">
                      <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-500" />
                      <div>
                        <p className="text-xs font-mono opacity-65">{placedOrder.orderNumber}</p>
                        <h3 className="ws-font-editorial text-2xl font-semibold mt-1">
                          Order Received Successfully
                        </h3>
                        <p className="text-xs opacity-75 mt-1 max-w-md mx-auto leading-relaxed">
                          Your invitation is in our review queue. Once approved and published by HK
                          COMPUTERS, your custom link <strong>/w/{placedOrder.invitationSlug}</strong>{' '}
                          and downloadable QR kit will activate in your Customer Portal.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/wedding-invitations/dashboard')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-sm font-semibold cursor-pointer min-h-[46px]"
                      >
                        <span>Open Customer Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono opacity-65">Order {placedOrder.orderNumber}</p>
                          <h3 className="text-sm font-bold">
                            Complete Payment ({currency}
                            {placedOrder.amountInr})
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPlacedOrder(null)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#C6A15B]/40 text-[11px] font-semibold hover:bg-[#C6A15B]/10 cursor-pointer"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-[#C6A15B]" />
                            <span>{uiLang === 'hi' ? 'पैकेज बदलें' : 'Back to Package'}</span>
                          </button>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                            <ShieldCheck className="w-4 h-4" />
                            <span>Server-Verified</span>
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {catalog.settings.manualUpiEnabled ? (
                          <button
                            type="button"
                            onClick={() => setPaymentGateway('manual_upi')}
                            className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                              paymentGateway === 'manual_upi'
                                ? 'border-[#C6A15B] bg-[#FAF7F2] dark:bg-[#2C1822]'
                                : 'border-[#C6A15B]/25'
                            }`}
                          >
                            Manual UPI QR (GPay / PhonePe / Paytm)
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setPaymentGateway('razorpay')}
                          className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                            paymentGateway === 'razorpay'
                              ? 'border-[#C6A15B] bg-[#FAF7F2] dark:bg-[#2C1822]'
                              : 'border-[#C6A15B]/25'
                          }`}
                        >
                          Razorpay Online {catalog.settings.razorpayEnabled ? '' : '(Not Active)'}
                        </button>
                      </div>

                      {paymentGateway === 'razorpay' ? (
                        <div className="rounded-2xl border border-[#C6A15B]/25 p-5 space-y-3 text-center">
                          {catalog.settings.razorpayEnabled ? (
                            <>
                              <p className="text-xs opacity-75">
                                Pay securely using UPI, Cards, or NetBanking via Razorpay. Your
                                signature is verified on the server before marking the order paid.
                              </p>
                              <button
                                type="button"
                                disabled={submittingPayment}
                                onClick={handleLaunchRazorpay}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#21131B] text-[#FAF7F2] text-sm font-semibold cursor-pointer min-h-[46px]"
                              >
                                {submittingPayment ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                <span>
                                  Pay {currency}
                                  {placedOrder.amountInr} with Razorpay
                                </span>
                              </button>
                            </>
                          ) : (
                            <p className="text-xs text-amber-700 dark:text-amber-300">
                              Razorpay keys are not enabled in server settings yet. Please select{' '}
                              <strong>Manual UPI QR</strong> to complete your order immediately.
                            </p>
                          )}
                        </div>
                      ) : (
                        <form
                          onSubmit={handleSubmitManualUpi}
                          className="rounded-2xl border border-[#C6A15B]/25 p-4 sm:p-5 space-y-4 bg-[#FAF7F2] dark:bg-[#170E13]"
                        >
                          <div className="flex flex-col sm:flex-row items-center gap-4">
                            {upiQrDataUrl ? (
                              <img
                                src={upiQrDataUrl}
                                alt="HK COMPUTERS UPI QR"
                                className="w-36 h-36 rounded-xl border border-[#C6A15B]/35 bg-white p-1.5 shrink-0"
                              />
                            ) : (
                              <div className="w-36 h-36 rounded-xl bg-black/5 flex items-center justify-center">
                                <QrCode className="w-10 h-10 opacity-40" />
                              </div>
                            )}
                            <div className="space-y-1.5 text-xs">
                              <p className="font-bold text-sm">
                                Scan &amp; Pay {currency}
                                {placedOrder.amountInr} via UPI
                              </p>
                              <p>
                                UPI ID:{' '}
                                <span className="font-mono font-bold text-[#9A6B2F] dark:text-[#C6A15B]">
                                  {catalog.settings.upiId}
                                </span>
                              </p>
                              <p className="opacity-70 leading-relaxed">
                                After completing payment in GPay, PhonePe, or Paytm, enter your
                                12-digit UTR / Transaction Reference below for verification.
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold mb-1">
                                UPI UTR / Transaction Reference *
                              </label>
                              <input
                                type="text"
                                required
                                minLength={6}
                                value={utrNumber}
                                onChange={(e) => setUtrNumber(e.target.value)}
                                placeholder="e.g. 429812345678"
                                className="hk-input px-3 py-2.5 text-sm font-mono min-h-[44px]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold mb-1">Payer Name / Note</label>
                              <input
                                type="text"
                                value={utrNotes}
                                onChange={(e) => setUtrNotes(e.target.value)}
                                placeholder="Paid via PhonePe"
                                className="hk-input px-3 py-2.5 text-sm min-h-[44px]"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={submittingPayment}
                            className="w-full py-3 rounded-full bg-[#153B34] hover:brightness-110 text-[#FAF7F2] text-sm font-semibold cursor-pointer min-h-[46px] inline-flex items-center justify-center gap-2"
                          >
                            <Check className="w-4 h-4 text-[#C6A15B]" />
                            <span>
                              {submittingPayment
                                ? 'Submitting Reference...'
                                : 'Submit UPI Reference for Verification'}
                            </span>
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Step Navigation Footer — Always Accessible on Mobile & Desktop */}
            <div className="fixed lg:static bottom-0 inset-x-0 z-30 lg:z-auto bg-[#FAF7F2]/95 dark:bg-[#170E13]/95 lg:bg-transparent backdrop-blur-md lg:backdrop-blur-none border-t lg:border-t-0 border-[#C6A15B]/25 px-4 py-2.5 lg:p-0 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleLogicalBack}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#C6A15B]/45 bg-white dark:bg-[#21131B] text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                <ArrowLeft className="w-4 h-4 text-[#C6A15B]" />
                <span>
                  {step === 1
                    ? wt('backToStudio', uiLang)
                    : wt('previous', uiLang)}
                </span>
              </button>

              {step < 10 ? (
                <button
                  type="button"
                  onClick={() => goToStep((step + 1) as BuilderStep)}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold transition-all hover:brightness-110 cursor-pointer min-h-[44px]"
                >
                  <span>
                    {wt('next', uiLang)}: {STUDIO_STEPS[step].short}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : null}
            </div>
          </div>

          {/* RIGHT: INSTANT LIVE STUDIO PREVIEW */}
          <div className={`lg:col-span-6 ${mobilePane === 'edit' ? 'hidden lg:block' : ''}`}>
            <div className="lg:sticky lg:top-6 space-y-3">
              <div className="flex items-center justify-between px-1 gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold truncate">
                  <Smartphone className="w-4 h-4 text-[#C6A15B] shrink-0" />
                  <span className="truncate">Live Preview · {activeTemplate.name}</span>
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLiveOpening((prev) => !prev);
                      setPreviewOpeningReplay((k) => k + 1);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{showLiveOpening ? 'Skip Opening' : 'Play Opening'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFullPreviewViewport('desktop');
                      setFullPreviewOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportStudioTab('png');
                      setExportStudioOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>3D Export</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFullPreviewViewport('mobile');
                      setFullPreviewOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B] hover:underline cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>
              <div className="max-h-[78vh] overflow-y-auto rounded-[28px] border border-[#C6A15B]/35 shadow-2xl">
                <WeddingInvitationRenderer
                  key={`builder-live-${previewOpeningReplay}`}
                  invitation={draft}
                  template={activeTemplate}
                  pkg={activePackage}
                  previewMode={!showLiveOpening}
                  showOpeningInPreview={showLiveOpening}
                  compact={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Preview Modal synced with user's live draft */}
      <WeddingPreviewModal
        template={fullPreviewOpen ? activeTemplate : null}
        invitation={fullPreviewOpen ? draft : null}
        initialViewport={fullPreviewViewport}
        onClose={() => setFullPreviewOpen(false)}
        onCustomize={() => setFullPreviewOpen(false)}
      />

      {/* Unified 3D Print-Ready PNG / PDF / Animated Video Export Studio Modal */}
      <WeddingExportStudioModal
        open={exportStudioOpen}
        onClose={() => setExportStudioOpen(false)}
        invitation={draft}
        template={activeTemplate}
        shareUrl={previewShareUrl}
        qrDataUrl={builderQrDataUrl}
        initialTab={exportStudioTab}
      />
    </div>
  );
}
