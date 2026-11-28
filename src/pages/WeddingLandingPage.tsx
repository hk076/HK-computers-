import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarHeart,
  Check,
  ChevronDown,
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Globe2,
  Heart,
  Image as ImageIcon,
  Layers,
  Leaf,
  MapPin,
  MessageSquareHeart,
  Minus,
  PhoneCall,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  TvMinimalPlay,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { useWeddingAuth } from '../context/WeddingAuthContext.tsx';
import type {
  PublicWeddingCatalogPayload,
  WeddingInvitation,
  WeddingOpeningStyle,
  WeddingPackage,
  WeddingTemplate,
} from '../types/wedding.ts';
import {
  createInitialWeddingDatabase,
  INITIAL_WEDDING_ADDONS,
  INITIAL_WEDDING_CATEGORIES,
  INITIAL_WEDDING_FAQS,
  INITIAL_WEDDING_LANDING_SETTINGS,
  INITIAL_WEDDING_PACKAGES,
  INITIAL_WEDDING_SETTINGS,
  INITIAL_WEDDING_TEMPLATES,
  WEDDING_OPENING_EXPERIENCES,
} from '../data/weddingSeed.ts';

const INITIAL_WEDDING_DEMOS = createInitialWeddingDatabase().invitations;
import { WeddingStudio3DHero } from '../components/wedding/WeddingStudio3DHero.tsx';
import { WeddingTemplate3DCard } from '../components/wedding/WeddingTemplate3DCard.tsx';
import { WeddingPreviewModal } from '../components/wedding/WeddingPreviewModal.tsx';
import { WeddingDemoModal } from '../components/wedding/WeddingDemoModal.tsx';
import { WeddingOpeningExperience } from '../components/wedding/WeddingOpeningExperience.tsx';
import { Reveal, RevealGroup, RevealItem } from '../components/wedding/Reveal.tsx';
import { WeddingLanguageSwitcher } from '../components/wedding/WeddingNavigationControls.tsx';
import { wt } from '../data/weddingI18n.ts';

import { isIndianHeritageTemplate } from '../data/indianCardPresets.ts';
import { isInteractiveWebsiteTemplate } from '../data/interactiveTemplatesData.ts';
import { isIndianLocalCardTemplate } from '../data/indianLocalCardTemplates.ts';

type DiscoveryFilter =
  | 'all'
  | 'indian_local_print'
  | 'interactive_website'
  | 'indian_heritage'
  | 'trending'
  | 'new'
  | 'bestseller'
  | 'traditional'
  | 'modern'
  | 'royal'
  | 'floral'
  | 'minimal';

const DISCOVERY_FILTERS: { id: DiscoveryFilter; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: 'indian_local_print', label: 'Local Printed Cards (10)' },
  { id: 'interactive_website', label: 'Interactive Websites (5)' },
  { id: 'indian_heritage', label: 'Indian Patrika Collection' },
  { id: 'trending', label: 'Trending' },
  { id: 'new', label: 'New Designs' },
  { id: 'bestseller', label: 'Best Sellers' },
  { id: 'traditional', label: 'Traditional' },
  { id: 'modern', label: 'Modern' },
  { id: 'royal', label: 'Royal' },
  { id: 'floral', label: 'Floral' },
  { id: 'minimal', label: 'Minimal' },
];

const WHY_DIGITAL_ITEMS = [
  {
    icon: Share2,
    title: 'Instant WhatsApp Sharing',
    desc: 'Send your personalised wedding invitation link to friends and family across India and abroad in seconds.',
  },
  {
    icon: Leaf,
    title: 'Eco-Friendly Celebration',
    desc: 'Reduce paper waste while giving every guest a richer, interactive invitation experience.',
  },
  {
    icon: MapPin,
    title: 'Google Maps Navigation',
    desc: 'Direct one-tap venue directions and arrival notes so out-of-town guests reach comfortably on time.',
  },
  {
    icon: Users,
    title: 'Live RSVP Tracking',
    desc: 'Collect guest attendance, ceremony preferences, and headcounts in your dashboard with CSV export.',
  },
  {
    icon: Globe2,
    title: 'Unlimited Sharing',
    desc: 'No per-card printing cost — share your custom /w/your-names link with as many relatives as you wish.',
  },
  {
    icon: CalendarHeart,
    title: 'Multi-Event Support',
    desc: 'Present Haldi, Mehendi, Sangeet, Tilak, Nikah, Walima, Ceremony, and Reception in one organized itinerary.',
  },
  {
    icon: QrCode,
    title: 'Print-Ready QR Code',
    desc: 'Download a crisp PNG QR code to print on physical cards, gift boxes, and venue welcome standees.',
  },
  {
    icon: Edit3,
    title: 'Always Editable',
    desc: 'Need to update a ceremony time, venue landmark, or add engagement photos? Update anytime from your account.',
  },
];

const TEN_STUDIO_FEATURES = [
  {
    icon: Layers,
    title: '15 Cultural Suites',
    desc: 'Distinct layouts crafted separately for Hindu, Muslim, and Christian celebrations.',
  },
  {
    icon: Wand2,
    title: '9 Animated Openings',
    desc: 'Choose from Envelope, Royal Doors, Scroll, Floral Bloom, Ring Reveal, Velvet Curtain, Palace Gate, Gold Foil, or Book.',
  },
  {
    icon: Clock,
    title: 'Live Wedding Countdown',
    desc: 'Real-time Days, Hours, Minutes, and Seconds counter synced to your celebration date.',
  },
  {
    icon: Calendar,
    title: 'Dynamic Event Timeline & Dress Code',
    desc: 'Add, reorder, and customize unlimited ceremonies with optional dress code guidance.',
  },
  {
    icon: MapPin,
    title: 'Google Maps & Arrival Notes',
    desc: 'Direct map pin link paired with helpful parking and landmark directions.',
  },
  {
    icon: ImageIcon,
    title: 'Couple Portraits & Gallery Lightbox',
    desc: 'Upload and reorder pre-wedding or engagement memories with full-screen lightbox viewing.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Smart RSVP + CSV Guest Export',
    desc: 'Guests confirm headcount and ceremonies; export your confirmed list to Excel/CSV in one click.',
  },
  {
    icon: MessageSquareHeart,
    title: 'Guest Blessings & Wishes Wall',
    desc: 'Family and friends leave warm blessings that appear right on your invitation website.',
  },
  {
    icon: QrCode,
    title: 'Custom /w/ Link & Branded QR Kit',
    desc: 'Choose a memorable link like /w/aarav-weds-ananya and download styled QR cards.',
  },
  {
    icon: Globe2,
    title: 'Hindi, Urdu & English Ready',
    desc: 'Built-in cultural blessings and bilingual copy options for every Indian family.',
  },
];

export function WeddingLandingPage() {
  const { navigate, lang } = useSite();
  const uiLang: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';
  const { customer } = useWeddingAuth();

  const [catalog, setCatalog] = useState<PublicWeddingCatalogPayload>({
    categories: INITIAL_WEDDING_CATEGORIES,
    templates: INITIAL_WEDDING_TEMPLATES,
    packages: INITIAL_WEDDING_PACKAGES,
    addons: INITIAL_WEDDING_ADDONS,
    faqs: INITIAL_WEDDING_FAQS,
    testimonials: [],
    demoInvitations: INITIAL_WEDDING_DEMOS,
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
  });

  const [activeCategory, setActiveCategory] = useState<
    'all' | 'indian_local_print' | 'interactive_website' | 'indian_heritage' | 'hindu' | 'muslim' | 'christian'
  >('all');
  const [activeStyle, setActiveStyle] = useState<DiscoveryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightSlug, setSpotlightSlug] = useState<string>('royal-maroon-envelope');

  const [previewState, setPreviewState] = useState<{
    template: WeddingTemplate;
    viewport: 'mobile' | 'desktop' | 'fullscreen';
  } | null>(null);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  const [selectedOpeningDemo, setSelectedOpeningDemo] = useState<WeddingOpeningStyle>('envelope');
  const [openingReplayKey, setOpeningReplayKey] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(INITIAL_WEDDING_FAQS[0]?.id || null);

  useEffect(() => {
    let active = true;
    fetch('/api/wedding/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicWeddingCatalogPayload | null) => {
        if (active && data && Array.isArray(data.templates) && data.templates.length > 0) {
          setCatalog({
            ...data,
            addons: Array.isArray(data.addons) && data.addons.length > 0 ? data.addons : INITIAL_WEDDING_ADDONS,
            faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : INITIAL_WEDDING_FAQS,
            testimonials: Array.isArray(data.testimonials) ? data.testimonials : [],
            settings: {
              ...data.settings,
              landing: data.settings?.landing || INITIAL_WEDDING_SETTINGS.landing,
            },
          });
        }
      })
      .catch(() => {
        /* graceful fallback to seed */
      });
    return () => {
      active = false;
    };
  }, []);

  const sortedPackages = useMemo(
    () => [...catalog.packages].filter((p) => p.active !== false).sort((a, b) => a.sortOrder - b.sortOrder),
    [catalog.packages]
  );

  const activeAddons = useMemo(
    () => (catalog.addons || []).filter((a) => a.active !== false).sort((a, b) => a.sortOrder - b.sortOrder),
    [catalog.addons]
  );

  const activeFaqs = useMemo(
    () => (catalog.faqs || []).filter((f) => f.active !== false).sort((a, b) => a.sortOrder - b.sortOrder),
    [catalog.faqs]
  );

  const activeTestimonials = useMemo(
    () => (catalog.testimonials || []).filter((t) => t.active !== false),
    [catalog.testimonials]
  );

  const landingCopy = catalog.settings.landing || INITIAL_WEDDING_LANDING_SETTINGS;

  const startingPrice = useMemo(() => {
    const prices = sortedPackages.map((p) => p.priceInr).filter((p) => p > 0);
    return prices.length > 0 ? Math.min(...prices) : 499;
  }, [sortedPackages]);

  const getTemplateStartingPriceLabel = (tpl: WeddingTemplate): string => {
    const tierOrder: Record<WeddingPackage['slug'], number> = {
      basic: 1,
      premium: 2,
      royal: 3,
      luxury: 4,
    };
    const minTierRank = tierOrder[tpl.tier] || 1;
    const eligible = sortedPackages.filter((p) => (tierOrder[p.slug] || 1) >= minTierRank);
    const minP = eligible.length > 0 ? Math.min(...eligible.map((p) => p.priceInr)) : startingPrice;
    return `From ${catalog.settings.currencySymbol}${minP}`;
  };

  const interactiveTemplates = useMemo(
    () =>
      catalog.templates.filter(
        (tpl) => isInteractiveWebsiteTemplate(tpl.slug) || tpl.collection === 'interactive_website'
      ),
    [catalog.templates]
  );

  const spotlightTemplate = useMemo(
    () =>
      interactiveTemplates.find((t) => t.slug === spotlightSlug) ||
      interactiveTemplates[0] ||
      catalog.templates[0],
    [interactiveTemplates, spotlightSlug, catalog.templates]
  );

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.templates.filter((tpl) => {
      if (activeCategory === 'indian_local_print') {
        if (!isIndianLocalCardTemplate(tpl.slug) && tpl.collection !== 'indian_local_print') return false;
      } else if (activeCategory === 'interactive_website') {
        if (!isInteractiveWebsiteTemplate(tpl.slug) && tpl.collection !== 'interactive_website') return false;
      } else if (activeCategory === 'indian_heritage') {
        if (!isIndianHeritageTemplate(tpl.slug) && tpl.collection !== 'indian_heritage') return false;
      } else if (activeCategory !== 'all' && tpl.category !== activeCategory) {
        return false;
      }
      if (activeStyle !== 'all') {
        const tags = tpl.styleTags || [];
        const badgeLower = (tpl.badge || '').toLowerCase();
        const matchesStyle =
          tags.includes(activeStyle) ||
          (activeStyle === 'indian_local_print' &&
            (isIndianLocalCardTemplate(tpl.slug) || tpl.collection === 'indian_local_print')) ||
          (activeStyle === 'interactive_website' &&
            (isInteractiveWebsiteTemplate(tpl.slug) || tpl.collection === 'interactive_website')) ||
          (activeStyle === 'indian_heritage' &&
            (isIndianHeritageTemplate(tpl.slug) || tpl.collection === 'indian_heritage')) ||
          (activeStyle === 'trending' && badgeLower.includes('trend')) ||
          (activeStyle === 'new' && badgeLower.includes('new')) ||
          (activeStyle === 'bestseller' && badgeLower.includes('best'));
        if (!matchesStyle) return false;
      }
      if (q) {
        const hay = `${tpl.name} ${tpl.hindiName || ''} ${tpl.tagline} ${tpl.description || ''} ${tpl.category} ${tpl.layoutStyle} ${(tpl.styleTags || []).join(' ')} ${(tpl.highlights || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog.templates, activeCategory, activeStyle, searchQuery]);

  const getSampleInvitationForTemplate = (tpl: WeddingTemplate): WeddingInvitation => {
    const isExactMatchCollection =
      isInteractiveWebsiteTemplate(tpl.slug) ||
      tpl.collection === 'interactive_website' ||
      isIndianLocalCardTemplate(tpl.slug) ||
      tpl.collection === 'indian_local_print';
    if (isExactMatchCollection) {
      const exactDemo =
        catalog.demoInvitations.find((d) => d.templateSlug === tpl.slug || d.templateId === tpl.id) ||
        INITIAL_WEDDING_DEMOS.find((d) => d.templateSlug === tpl.slug || d.templateId === tpl.id);
      if (exactDemo) {
        return { ...exactDemo, templateId: tpl.id, templateSlug: tpl.slug };
      }
    }
    const isHeritage = isIndianHeritageTemplate(tpl.slug) || tpl.collection === 'indian_heritage';
    const matchDemo =
      catalog.demoInvitations.find((d) => d.templateId === tpl.id) ||
      (isHeritage
        ? catalog.demoInvitations.find((d) => isIndianHeritageTemplate(d.templateSlug))
        : undefined) ||
      catalog.demoInvitations.find((d) => d.category === tpl.category) ||
      catalog.demoInvitations[0] ||
      INITIAL_WEDDING_DEMOS[0];
    return {
      ...matchDemo,
      templateId: tpl.id,
      templateSlug: tpl.slug,
      themeColor: tpl.primaryColor,
      openingStyle: tpl.defaultOpening || matchDemo.openingStyle || 'envelope',
      bookletMode: isHeritage ? true : matchDemo.bookletMode,
      traditionalMotif: tpl.defaultMotif || matchDemo.traditionalMotif,
    };
  };

  const handleCustomizeTemplate = (tpl: WeddingTemplate) => {
    navigate(`/wedding-invitations/builder?template=${encodeURIComponent(tpl.slug)}`);
  };

  const handleSelectPackage = (pkg: WeddingPackage) => {
    navigate(`/wedding-invitations/builder?package=${encodeURIComponent(pkg.id)}`);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const waClean = (catalog.settings.whatsappNumber || '+917400740765').replace(/\D/g, '');
  const featuredTemplate = catalog.templates.find((t) => t.featured) || catalog.templates[0];
  const openingMeta =
    WEDDING_OPENING_EXPERIENCES.find((o) => o.id === selectedOpeningDemo) ||
    WEDDING_OPENING_EXPERIENCES[0];

  return (
    <div className={`ws-studio-root bg-[#FAF7F2] dark:bg-[#170E13] text-[#241B19] dark:text-[#FAF7F2] ${uiLang === 'hi' ? 'ws-font-hi' : ''}`}>
      {/* ====================================================================
          SECTION 1: CINEMATIC 3D HERO
      ==================================================================== */}
      <WeddingStudio3DHero
        templateCount={catalog.templates.length}
        startingPriceInr={startingPrice}
        currencySymbol={catalog.settings.currencySymbol}
        headline={uiLang === 'hi' ? wt('heroHeadline', 'hi') : landingCopy.heroHeadline}
        subheadline={uiLang === 'hi' ? wt('heroSubheadline', 'hi') : landingCopy.heroSubheadline}
        onExploreDesigns={() => scrollToSection('wedding-templates')}
        onCreateInvitation={() => navigate('/wedding-invitations/builder')}
        onWatchDemo={() => setDemoModalOpen(true)}
        onQuickPreviewFeatured={() => {
          if (featuredTemplate) {
            setPreviewState({ template: featuredTemplate, viewport: 'mobile' });
          }
        }}
      />

      {/* Quiet Studio Navigation Utility Strip + Prominent 🇮🇳 हिंदी | ENGLISH Switcher */}
      <div className="border-b border-[#C6A15B]/20 bg-[#F4EEE4]/95 dark:bg-[#21131B]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Wedding studio sections"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-[#241B19]/75 dark:text-[#E9D9B8]/80"
          >
            <button
              type="button"
              onClick={() => scrollToSection('wedding-templates')}
              className="hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              {wt('navTemplates', uiLang)} ({catalog.templates.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('wedding-openings')}
              className="hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              {wt('navOpenings', uiLang)}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('wedding-demos')}
              className="hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              {wt('navDemos', uiLang)}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('wedding-pricing')}
              className="hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              {wt('navPricing', uiLang)}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('wedding-faq')}
              className="hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              {wt('navFaq', uiLang)}
            </button>
          </nav>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <WeddingLanguageSwitcher compact={true} />
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations/dashboard')}
              className="inline-flex items-center gap-1.5 font-semibold text-[#241B19] dark:text-[#E9D9B8] hover:text-[#9A6B2F] dark:hover:text-[#C6A15B] transition-colors cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>
                {customer
                  ? `${wt('navDashboard', uiLang)} (${customer.fullName.split(' ')[0]})`
                  : wt('navDashboard', uiLang)}
              </span>
            </button>
            <span className="text-[#C6A15B]/45 hidden sm:inline" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations/builder')}
              className="inline-flex items-center gap-1 font-bold text-[#4A1726] dark:text-[#C6A15B] hover:underline cursor-pointer"
            >
              <span>{wt('startCreating', uiLang)}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          SECTION 2: HOW IT WORKS (3-STEP CONVERSION STRIP)
      ==================================================================== */}
      <section className="py-12 sm:py-16 border-b border-[#C6A15B]/20 bg-white/60 dark:bg-[#1C1117]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="fade-in-up" className="text-center max-w-2xl mx-auto space-y-2 mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              Simple 3-Step Experience
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold">
              How Your Digital Invitation Comes to Life
            </h2>
          </Reveal>

          <RevealGroup
            variant="fade-in-up"
            staggerMs={90}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                num: '01',
                title: 'Choose Design',
                desc: 'Browse 15 culturally authentic Hindu, Muslim, and Christian suites and preview each on mobile or desktop.',
              },
              {
                num: '02',
                title: 'Customize Everything',
                desc: 'Add couple names, family details, multi-day events, dress codes, Google Maps, photos, and pick an opening animation with live preview.',
              },
              {
                num: '03',
                title: 'Share With Guests',
                desc: 'Publish your personal /w/your-names link, share instantly on WhatsApp, print your QR code, and track RSVPs live.',
              },
            ].map((step, idx) => (
              <RevealItem
                key={step.num}
                index={idx}
                className="rounded-2xl border border-[#C6A15B]/28 bg-[#FAF7F2] dark:bg-[#21131B] p-6 space-y-2.5"
              >
                <span className="ws-font-editorial text-4xl font-normal text-[#C6A15B] leading-none block">
                  {step.num}
                </span>
                <h3 className="ws-font-editorial text-2xl font-semibold">{step.title}</h3>
                <p className="text-xs sm:text-sm text-[#241B19]/72 dark:text-[#E9D9B8]/72 leading-relaxed">
                  {step.desc}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3: PREMIUM TEMPLATE MARKETPLACE (15 BESPOKE SUITES)
      ==================================================================== */}
      <section id="wedding-templates" className="py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal
            variant="fade-in-up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#C6A15B]/25"
          >
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
                {wt('templatesEyebrow', uiLang)} · {catalog.templates.length}
              </p>
              <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold leading-tight">
                {wt('templatesHeading', uiLang)}
              </h2>
              <p className="text-sm text-[#241B19]/72 dark:text-[#E9D9B8]/72">
                {wt('templatesSub', uiLang)}
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-80">
              <label htmlFor="wedding-template-search" className="sr-only">
                Search wedding invitation templates
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#9A6B2F] dark:text-[#C6A15B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="wedding-template-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={wt('searchPlaceholder', uiLang)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#21131B] border border-[#C6A15B]/35 text-xs sm:text-sm text-[#241B19] dark:text-[#FAF7F2] placeholder:text-[#241B19]/45 dark:placeholder:text-[#E9D9B8]/45 focus:outline-none focus:border-[#C6A15B] min-h-[44px]"
                />
              </div>
            </div>
          </Reveal>

          {/* RESPONSIVE MULTI-DEVICE INTERACTIVE WEBSITE SPOTLIGHT (5 NEW TEMPLATES) */}
          {interactiveTemplates.length > 0 && spotlightTemplate ? (
            <div className="rounded-[28px] border border-[#C6A15B]/35 bg-white dark:bg-[#21131B] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
                    Signature Collection · 5 Interactive Wedding Websites
                  </p>
                  <h3 className="ws-font-editorial text-2xl sm:text-4xl font-semibold leading-tight">
                    Perfectly Responsive On Mobile, Tablet &amp; Desktop
                  </h3>
                  <p className="text-xs sm:text-sm text-[#241B19]/72 dark:text-[#E9D9B8]/75">
                    Tap the wax-sealed velvet envelope, swing open royal palace doors, or explore Aarav &amp; Meera&apos;s cinematic wedding story — with Hindi/English toggle, music, countdown, and RSVP built in.
                  </p>
                </div>

                {/* 5 Template Switcher Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {interactiveTemplates.map((tpl) => {
                    const active = spotlightTemplate.slug === tpl.slug;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSpotlightSlug(tpl.slug)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[38px] whitespace-nowrap ${
                          active
                            ? 'bg-[#4A1726] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] shadow'
                            : 'bg-[#FAF7F2] dark:bg-[#170E13] border border-[#C6A15B]/30 text-[#241B19]/80 dark:text-[#E9D9B8]/80 hover:border-[#C6A15B]'
                        }`}
                      >
                        {tpl.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Device Responsive Stage (Desktop Laptop + Tablet + Mobile) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 relative py-2">
                  <div className="relative rounded-2xl border border-[#C6A15B]/30 bg-[#FAF7F2] dark:bg-[#140B10] p-4 sm:p-6 overflow-hidden">
                    <div className="grid grid-cols-12 gap-3 items-end">
                      {/* Tablet Frame (Left) */}
                      <div className="hidden sm:block col-span-3">
                        <div className="rounded-[18px] border-[4px] border-[#241B19] bg-[#241B19] shadow-lg overflow-hidden">
                          <img
                            src={spotlightTemplate.thumbnailUrl}
                            alt={`${spotlightTemplate.name} tablet preview`}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[3/4] object-cover"
                          />
                        </div>
                        <p className="text-[10px] text-center mt-1.5 opacity-65">Tablet</p>
                      </div>

                      {/* Desktop Laptop Frame (Center) */}
                      <div className="col-span-8 sm:col-span-6">
                        <div className="rounded-t-xl border-[5px] border-[#241B19] bg-[#241B19] shadow-2xl overflow-hidden">
                          <div className="px-2.5 py-1 bg-[#1A1216] flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                            <span className="w-1.5 h-1.5 rounded-full bg-white/30" />
                            <span className="text-[8px] font-mono text-[#E9D9B8]/70 ml-1 truncate">
                              hkcomputers.in/w/aarav-weds-meera
                            </span>
                          </div>
                          <div className="relative aspect-[16/11] overflow-hidden">
                            <img
                              src={spotlightTemplate.thumbnailUrl}
                              alt={`${spotlightTemplate.name} desktop preview`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 text-center text-white">
                              <p className="text-[9px] uppercase tracking-[0.2em] text-[#E9D9B8]">
                                {spotlightTemplate.name}
                              </p>
                              <p className="ws-font-editorial text-lg font-semibold leading-tight">
                                Aarav &amp; Meera
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="h-2.5 bg-[#3A2F33] rounded-b-lg mx-auto w-[104%] -ml-[2%]" />
                        <p className="text-[10px] text-center mt-1.5 opacity-65">Desktop</p>
                      </div>

                      {/* Mobile Phone Frame (Right) */}
                      <div className="col-span-4 sm:col-span-3">
                        <div className="rounded-[22px] border-[4px] border-[#241B19] bg-[#241B19] shadow-xl overflow-hidden">
                          <div className="w-10 h-1.5 bg-black rounded-full mx-auto my-1" />
                          <img
                            src={spotlightTemplate.thumbnailUrl}
                            alt={`${spotlightTemplate.name} mobile preview`}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[9/15] object-cover"
                          />
                        </div>
                        <p className="text-[10px] text-center mt-1.5 opacity-65">Mobile</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#9A6B2F] dark:text-[#C6A15B]">
                      {spotlightTemplate.hindiName} · Demo: Aarav &amp; Meera (20 Feb 2027)
                    </p>
                    <h4 className="ws-font-editorial text-3xl font-semibold">
                      {spotlightTemplate.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#241B19]/75 dark:text-[#E9D9B8]/78 leading-relaxed">
                      {spotlightTemplate.description}
                    </p>
                  </div>

                  {spotlightTemplate.highlights && spotlightTemplate.highlights.length > 0 ? (
                    <ul className="space-y-1.5 text-xs">
                      {spotlightTemplate.highlights.map((hl) => (
                        <li key={hl} className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="flex flex-wrap gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewState({ template: spotlightTemplate, viewport: 'mobile' })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#241B19]/25 dark:border-[#C6A15B]/45 text-xs font-semibold hover:border-[#C6A15B] cursor-pointer min-h-[44px]"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#C6A15B]" />
                      <span>Mobile Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewState({ template: spotlightTemplate, viewport: 'desktop' })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#241B19]/25 dark:border-[#C6A15B]/45 text-xs font-semibold hover:border-[#C6A15B] cursor-pointer min-h-[44px]"
                    >
                      <TvMinimalPlay className="w-3.5 h-3.5 text-[#C6A15B]" />
                      <span>Desktop Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCustomizeTemplate(spotlightTemplate)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#21131B] dark:bg-[#C6A15B] text-[#FAF7F2] dark:text-[#21131B] text-xs font-semibold hover:brightness-110 cursor-pointer min-h-[44px]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Customize Now</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Cultural Category Tabs + Style/Discovery Filter Bar */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['all', `All Designs (${catalog.templates.length})`],
                    [
                      'indian_local_print',
                      `${uiLang === 'hi' ? 'लोकल प्रिंट विवाह कार्ड' : 'Local Printed Cards'} (${catalog.templates.filter((t) => isIndianLocalCardTemplate(t.slug) || t.collection === 'indian_local_print').length})`,
                    ],
                    [
                      'interactive_website',
                      `Interactive Websites (${interactiveTemplates.length})`,
                    ],
                    [
                      'indian_heritage',
                      `${uiLang === 'hi' ? 'विवाह पत्रिका कलेक्शन' : 'Indian Heritage Patrika'} (${catalog.templates.filter((t) => isIndianHeritageTemplate(t.slug) || t.collection === 'indian_heritage').length})`,
                    ],
                    [
                      'hindu',
                      `Hindu (${catalog.templates.filter((t) => t.category === 'hindu').length})`,
                    ],
                    [
                      'muslim',
                      `Muslim (${catalog.templates.filter((t) => t.category === 'muslim').length})`,
                    ],
                    [
                      'christian',
                      `Christian (${catalog.templates.filter((t) => t.category === 'christian').length})`,
                    ],
                  ] as const
                ).map(([cat, label]) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer min-h-[40px] ${
                        active
                          ? 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] shadow-md'
                          : 'bg-white dark:bg-[#21131B]/70 border border-[#C6A15B]/30 text-[#241B19]/80 dark:text-[#E9D9B8]/80 hover:border-[#C6A15B]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#241B19]/60 dark:text-[#E9D9B8]/65">
                Showing <strong className="text-[#241B19] dark:text-[#FAF7F2]">{filteredTemplates.length}</strong>{' '}
                of {catalog.templates.length} designs
              </p>
            </div>

            {/* Secondary Discovery & Style Filters */}
            <div className="flex flex-wrap items-center gap-2 border-t border-[#C6A15B]/15 pt-3">
              {DISCOVERY_FILTERS.map((flt) => {
                const active = activeStyle === flt.id;
                return (
                  <button
                    key={flt.id}
                    type="button"
                    onClick={() => setActiveStyle(flt.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer min-h-[34px] ${
                      active
                        ? 'bg-[#4A1726] text-[#E9D9B8] dark:bg-[#E9D9B8] dark:text-[#21131B]'
                        : 'text-[#241B19]/70 dark:text-[#E9D9B8]/70 hover:bg-[#C6A15B]/12'
                    }`}
                  >
                    {flt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template Cards Grid */}
          {filteredTemplates.length === 0 ? (
            <div className="rounded-3xl border border-[#C6A15B]/30 bg-white dark:bg-[#21131B] p-10 text-center space-y-3">
              <p className="ws-font-editorial text-2xl font-semibold">
                No templates matched your current filter
              </p>
              <p className="text-xs text-[#241B19]/70 dark:text-[#E9D9B8]/70">
                Try clearing the search query or switching back to all styles.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setActiveStyle('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] cursor-pointer"
              >
                Show All {catalog.templates.length} Designs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
              {filteredTemplates.map((tpl, idx) => (
                <Reveal
                  key={tpl.id}
                  variant="float-entrance"
                  delayMs={(idx % 3) * 75}
                >
                  <WeddingTemplate3DCard
                    template={tpl}
                    index={idx}
                    priceLabel={getTemplateStartingPriceLabel(tpl)}
                    onPreview={(selectedTpl, vp) =>
                      setPreviewState({ template: selectedTpl, viewport: vp || 'mobile' })
                    }
                    onCustomize={handleCustomizeTemplate}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION 4: WHY DIGITAL WEDDING INVITATIONS (8 BENEFITS)
      ==================================================================== */}
      <section className="py-16 sm:py-20 bg-[#F4EEE4] dark:bg-[#1E1219] border-y border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="fade-in-up" className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              Modern Indian Wedding Etiquette
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold">
              Why Families Choose Digital Wedding Invitations
            </h2>
          </Reveal>

          <RevealGroup
            variant="fade-in-up"
            staggerMs={65}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {WHY_DIGITAL_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealItem
                  key={item.title}
                  index={idx}
                  className="rounded-2xl bg-[#FAF7F2] dark:bg-[#251620] border border-[#C6A15B]/25 p-5 space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#21131B] dark:bg-[#C6A15B]/15 text-[#C6A15B] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="ws-font-editorial text-xl font-semibold">{item.title}</h3>
                  <p className="text-xs text-[#241B19]/72 dark:text-[#E9D9B8]/72 leading-relaxed">
                    {item.desc}
                  </p>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ====================================================================
          SECTION 5: INTERACTIVE 9 OPENING EXPERIENCES PREVIEWER
      ==================================================================== */}
      <section
        id="wedding-openings"
        className="py-16 sm:py-22 text-[#FAF7F2]"
        style={{
          backgroundColor: '#21131B',
          backgroundImage:
            'radial-gradient(circle at 80% 15%, rgba(198,161,91,0.18) 0%, transparent 45%), linear-gradient(180deg, #21131B 0%, #170E14 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal
            variant="fade-in-up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
          >
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
                Signature Interactive Openings · 9 Selectable Animations
              </p>
              <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold text-[#FAF7F2]">
                Choose How Your Guests Unveil Your Invitation
              </h2>
              <p className="text-sm text-[#E9D9B8]/75">
                Select any of the 9 opening experiences below and click inside the interactive card
                to test the live reveal animation. Every opening works smoothly on mobile phones.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpeningReplayKey((k) => k + 1)}
              className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-full border border-[#C6A15B]/45 text-xs font-semibold text-[#E9D9B8] hover:bg-white/10 transition-colors cursor-pointer min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span>Reset Preview</span>
            </button>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Selector Grid (9 Options) */}
            <Reveal
              variant="slide-in-left"
              className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
            >
              {WEDDING_OPENING_EXPERIENCES.map((exp, idx) => {
                const active = selectedOpeningDemo === exp.id;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => {
                      setSelectedOpeningDemo(exp.id);
                      setOpeningReplayKey((k) => k + 1);
                    }}
                    className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FAF7F2] text-[#21131B] border-[#C6A15B] shadow-xl'
                        : 'bg-white/5 text-[#FAF7F2] border-[#C6A15B]/25 hover:border-[#C6A15B]/60 hover:bg-white/10'
                    }`}
                  >
                    <p
                      className={`text-[10px] font-mono uppercase tracking-[0.2em] ${
                        active ? 'text-[#9A6B2F]' : 'text-[#C6A15B]'
                      }`}
                    >
                      0{idx + 1} · {exp.idealFor.split('·')[0].trim()}
                    </p>
                    <p className="ws-font-editorial text-lg font-semibold mt-1 leading-snug">
                      {exp.name}
                    </p>
                    <p
                      className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${
                        active ? 'text-[#241B19]/70' : 'text-[#E9D9B8]/70'
                      }`}
                    >
                      {exp.tagline}
                    </p>
                  </button>
                );
              })}
            </Reveal>

            {/* Live Interactive Stage */}
            <Reveal variant="float-entrance" delayMs={100} className="lg:col-span-6 space-y-4">
              <div className="rounded-[26px] overflow-hidden border border-[#C6A15B]/45 shadow-2xl">
                <WeddingOpeningExperience
                  key={`${selectedOpeningDemo}-${openingReplayKey}`}
                  style={selectedOpeningDemo}
                  groomName="Aarav"
                  brideName="Ananya"
                  blessingText="॥ श्री गणेशाय नमः ॥"
                  weddingDate="14 February 2027"
                  primaryColor="#7C1D2E"
                  accentColor="#C6A15B"
                  embedded={true}
                  onOpened={() => setOpeningReplayKey((k) => k + 1)}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div>
                  <p className="text-xs font-semibold text-[#FAF7F2]">{openingMeta.name}</p>
                  <p className="text-[11px] text-[#E9D9B8]/70">Best suited for: {openingMeta.idealFor}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/wedding-invitations/builder')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-[#21131B] cursor-pointer"
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                  }}
                >
                  <span>Use This Opening</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 6: 10 INTERACTIVE FEATURE HIGHLIGHTS
      ==================================================================== */}
      <section className="py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="fade-in-up" className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              Everything Built In
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold">
              Crafted Features Guests Actually Enjoy Using
            </h2>
          </Reveal>

          <RevealGroup
            variant="scale-reveal"
            staggerMs={55}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          >
            {TEN_STUDIO_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <RevealItem
                  key={feat.title}
                  index={idx}
                  className="rounded-2xl border border-[#C6A15B]/25 bg-white dark:bg-[#21131B] p-5 space-y-2.5"
                >
                  <Icon className="w-5 h-5 text-[#C6A15B]" />
                  <h3 className="font-semibold text-sm text-[#241B19] dark:text-[#FAF7F2]">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#241B19]/70 dark:text-[#E9D9B8]/70 leading-relaxed">
                    {feat.desc}
                  </p>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ====================================================================
          SECTION 7: LIVE DEMO SHOWCASE (3 COMPLETE SAMPLE WEDDINGS)
      ==================================================================== */}
      <section id="wedding-demos" className="py-16 sm:py-20 bg-[#F4EEE4] dark:bg-[#1E1219] border-y border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal
            variant="fade-in-up"
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="space-y-2 max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
                Live Demo Showcase · Clearly Marked Sample Invitations
              </p>
              <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold">
                Experience a Full Wedding Invitation Before Ordering
              </h2>
              <p className="text-sm text-[#241B19]/72 dark:text-[#E9D9B8]/72">
                Explore three realistic sample weddings across Hindu, Muslim, and Christian
                traditions — complete with opening animations, events, maps, and RSVP forms.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center gap-2 self-start md:self-auto px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] cursor-pointer min-h-[46px]"
            >
              <TvMinimalPlay className="w-4 h-4 text-[#C6A15B] dark:text-[#21131B]" />
              <span>Watch Interactive Demo</span>
            </button>
          </Reveal>

          <RevealGroup
            variant="float-entrance"
            staggerMs={95}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {catalog.demoInvitations.map((demo, idx) => {
              const tpl =
                catalog.templates.find((t) => t.id === demo.templateId) || catalog.templates[0];
              if (!tpl) return null;
              return (
                <RevealItem
                  key={demo.id}
                  index={idx}
                  className="rounded-3xl overflow-hidden border border-[#C6A15B]/30 bg-white dark:bg-[#21131B] shadow-md flex flex-col"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={demo.couplePhoto || tpl.thumbnailUrl}
                      alt={`${demo.groomName} & ${demo.brideName} Sample Demo`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#21131B]/90 via-[#21131B]/25 to-transparent" />
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-[#21131B]/85 text-[#E9D9B8] border border-[#C6A15B]/50">
                      Sample Demo · {demo.category}
                    </span>
                    <div className="absolute inset-x-5 bottom-4 text-white">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#E9D9B8]">
                        {tpl.name}
                      </p>
                      <h3 className="ws-font-editorial text-2xl font-semibold">
                        {demo.groomName} &amp; {demo.brideName}
                      </h3>
                      <p className="text-[11px] text-white/80">
                        {demo.events.length} Ceremonies · {demo.venueCity}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-xs text-[#241B19]/75 dark:text-[#E9D9B8]/75 line-clamp-2 leading-relaxed">
                      {demo.familyMessage}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/w/${demo.slug}`)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#C6A15B]/40 text-xs font-semibold hover:bg-[#C6A15B]/10 transition-colors cursor-pointer min-h-[42px]"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>Open Live Site</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCustomizeTemplate(tpl)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#21131B] text-[#FAF7F2] hover:brightness-110 cursor-pointer min-h-[42px]"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#C6A15B]" />
                        <span>Customize</span>
                      </button>
                    </div>
                  </div>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </div>
      </section>

      {/* ====================================================================
          SECTION 8: TRANSPARENT PRICING + COMPARISON TABLE + CONFIGURABLE ADD-ONS
      ==================================================================== */}
      <section id="wedding-pricing" className="py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Reveal variant="fade-in-up" className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              {wt('pricingEyebrow', uiLang)}
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold">
              {wt('pricingHeading', uiLang)}
            </h2>
            <p className="text-sm text-[#241B19]/72 dark:text-[#E9D9B8]/72">
              {wt('pricingSub', uiLang)}
            </p>
          </Reveal>

          {/* 4 Package Cards */}
          <RevealGroup
            variant="float-entrance"
            staggerMs={80}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {sortedPackages.map((pkg, idx) => {
              const isPop = pkg.popular;
              return (
                <RevealItem
                  key={pkg.id}
                  index={idx}
                  className={`rounded-3xl p-6 flex flex-col justify-between border transition-shadow ${
                    isPop
                      ? 'bg-[#21131B] text-[#FAF7F2] border-[#C6A15B] shadow-2xl'
                      : 'bg-white dark:bg-[#21131B] text-[#241B19] dark:text-[#FAF7F2] border-[#C6A15B]/30 shadow-sm'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                            isPop ? 'text-[#C6A15B]' : 'text-[#9A6B2F] dark:text-[#C6A15B]'
                          }`}
                        >
                          {pkg.durationDays} Days Hosting
                        </p>
                        <h3 className="ws-font-editorial text-2xl font-semibold mt-0.5">
                          {pkg.name}
                        </h3>
                      </div>
                      {isPop ? (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#C6A15B] text-[#21131B]">
                          Popular
                        </span>
                      ) : null}
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        isPop ? 'text-[#E9D9B8]/80' : 'text-[#241B19]/70 dark:text-[#E9D9B8]/70'
                      }`}
                    >
                      {pkg.subtitle}
                    </p>

                    <div className="pt-2 pb-3 border-y border-[#C6A15B]/25">
                      <span className="ws-font-editorial text-4xl font-semibold font-mono tabular-nums">
                        {catalog.settings.currencySymbol}
                        {pkg.priceInr}
                      </span>
                      <span
                        className={`text-xs ml-1.5 ${
                          isPop ? 'text-[#E9D9B8]/70' : 'text-[#241B19]/60 dark:text-[#E9D9B8]/60'
                        }`}
                      >
                        one-time
                      </span>
                    </div>

                    <ul className="space-y-2 text-xs">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                          <span
                            className={
                              isPop ? 'text-[#FAF7F2]/90' : 'text-[#241B19]/82 dark:text-[#E9D9B8]/85'
                            }
                          >
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className={`mt-6 w-full py-3 px-4 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer min-h-[44px] ${
                      isPop
                        ? 'text-[#21131B] hover:brightness-105'
                        : 'bg-[#21131B] text-[#FAF7F2] dark:bg-[#C6A15B] dark:text-[#21131B] hover:brightness-110'
                    }`}
                    style={
                      isPop
                        ? {
                            backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
                          }
                        : undefined
                    }
                  >
                    Choose {pkg.name}
                  </button>
                </RevealItem>
              );
            })}
          </RevealGroup>

          {/* Package Feature Comparison Matrix */}
          {sortedPackages.length > 0 ? (
            <Reveal
              variant="scale-reveal"
              className="rounded-3xl border border-[#C6A15B]/30 bg-white dark:bg-[#21131B] overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#C6A15B]/20 flex items-center justify-between">
                <h3 className="ws-font-editorial text-2xl font-semibold">
                  Package Feature Comparison
                </h3>
                <span className="text-[11px] text-[#9A6B2F] dark:text-[#C6A15B] font-semibold">
                  All prices configurable by studio admin
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[620px]">
                  <thead>
                    <tr className="border-b border-[#C6A15B]/20 bg-[#FAF7F2] dark:bg-white/5">
                      <th className="py-3.5 px-5 font-semibold">Feature</th>
                      {sortedPackages.map((p) => (
                        <th key={p.id} className="py-3.5 px-4 text-center font-semibold">
                          <div>{p.name}</div>
                          <div className="font-mono text-[#9A6B2F] dark:text-[#C6A15B] mt-0.5">
                            {catalog.settings.currencySymbol}
                            {p.priceInr}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#C6A15B]/15">
                    {(
                      [
                        ['Live Website Hosting Duration', (p: WeddingPackage) => `${p.durationDays} Days`],
                        ['Maximum Ceremonies / Events', (p: WeddingPackage) => `${p.maxEvents} Events`],
                        ['Photo Gallery Uploads', (p: WeddingPackage) => (p.allowGallery ? `Up to ${p.maxGalleryPhotos}` : false)],
                        ['Live Countdown & Google Maps', (p: WeddingPackage) => p.allowCountdown && p.allowMaps],
                        ['WhatsApp Sharing & QR Code', (p: WeddingPackage) => p.allowWhatsappShare && p.allowQr],
                        ['Interactive RSVP & CSV Export', (p: WeddingPackage) => p.allowRsvp],
                        ['Guest Blessings & Wishes Wall', (p: WeddingPackage) => p.allowGuestWishes],
                        ['Personalized Guest Name Cards & Unique Links', (p: WeddingPackage) => Boolean(p.allowPersonalizedGuests)],
                        ['WhatsApp Guest Reminders & Bulk Follow-ups', (p: WeddingPackage) => Boolean(p.allowGuestReminders)],
                        ['Priority Studio Assistance', (p: WeddingPackage) => p.slug === 'royal' || p.slug === 'luxury'],
                      ] as const
                    ).map(([label, getter]) => (
                      <tr key={label}>
                        <td className="py-3 px-5 font-medium text-[#241B19]/85 dark:text-[#E9D9B8]/85">
                          {label}
                        </td>
                        {sortedPackages.map((p) => {
                          const val = getter(p);
                          return (
                            <td key={p.id} className="py-3 px-4 text-center">
                              {typeof val === 'string' ? (
                                <span className="font-semibold font-mono">{val}</span>
                              ) : val ? (
                                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" />
                              ) : (
                                <Minus className="w-4 h-4 text-[#241B19]/30 dark:text-white/25 mx-auto" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>
          ) : null}

          {/* Configurable Optional Add-ons Showcase */}
          {activeAddons.length > 0 ? (
            <div className="space-y-5">
              <Reveal
                variant="fade-in-up"
                className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A6B2F] dark:text-[#C6A15B]">
                    Optional Studio Enhancements
                  </p>
                  <h3 className="ws-font-editorial text-2xl sm:text-3xl font-semibold">
                    Upgrade Your Invitation With Optional Add-Ons
                  </h3>
                </div>
                <p className="text-xs text-[#241B19]/65 dark:text-[#E9D9B8]/65">
                  Select any add-on during checkout in Step 10 of the builder.
                </p>
              </Reveal>
              <RevealGroup
                variant="fade-in-up"
                staggerMs={60}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {activeAddons.map((addon, idx) => (
                  <RevealItem
                    key={addon.id}
                    index={idx}
                    className="rounded-2xl border border-[#C6A15B]/28 bg-white dark:bg-[#21131B] p-4 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-xs sm:text-sm leading-snug">
                          {addon.name}
                        </h4>
                        <span className="font-mono text-xs font-bold text-[#9A6B2F] dark:text-[#C6A15B] shrink-0">
                          +{catalog.settings.currencySymbol}
                          {addon.priceInr}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#241B19]/70 dark:text-[#E9D9B8]/70 leading-relaxed">
                        {addon.description}
                      </p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          ) : null}
        </div>
      </section>

      {/* ====================================================================
          SECTION 9: CUSTOMER CREATION JOURNEY
      ==================================================================== */}
      <section className="py-14 sm:py-18 bg-[#F4EEE4] dark:bg-[#1E1219] border-y border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal variant="fade-in-up" className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              Guided Creation Journey
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold">
              From First Preview to Live Wedding Website in Minutes
            </h2>
          </Reveal>

          <RevealGroup
            variant="fade-in-up"
            staggerMs={80}
            className="grid grid-cols-1 md:grid-cols-4 gap-5"
          >
            {[
              {
                step: 'Step 1',
                title: 'Personalize Live',
                desc: 'Edit couple details, family names, ceremonies, dress codes, and photos with instant side-by-side preview.',
              },
              {
                step: 'Step 2',
                title: 'Pick Opening & Style',
                desc: 'Select from 9 opening animations, bespoke colour swatches, typography styles, and custom RSVP questions.',
              },
              {
                step: 'Step 3',
                title: 'Review & Order',
                desc: 'Choose your package, add optional upgrades or a coupon code, and pay via Razorpay or UPI QR.',
              },
              {
                step: 'Step 4',
                title: 'Publish & Track',
                desc: 'Receive your custom /w/your-names link, download print QR codes, and manage guest RSVPs in your dashboard.',
              },
            ].map((item, idx) => (
              <RevealItem
                key={item.step}
                index={idx}
                className="rounded-2xl bg-[#FAF7F2] dark:bg-[#251620] border border-[#C6A15B]/25 p-5 space-y-1.5"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                  {item.step}
                </p>
                <h3 className="ws-font-editorial text-xl font-semibold">{item.title}</h3>
                <p className="text-xs text-[#241B19]/72 dark:text-[#E9D9B8]/72 leading-relaxed">
                  {item.desc}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* ====================================================================
          SECTION 10: DYNAMIC FAQ ACCORDION
      ==================================================================== */}
      {activeFaqs.length > 0 ? (
        <section id="wedding-faq" className="py-16 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <Reveal variant="fade-in-up" className="text-center space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
                {wt('faqEyebrow', uiLang)}
              </p>
              <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold">
                {wt('faqHeading', uiLang)}
              </h2>
            </Reveal>

            <RevealGroup variant="fade-in-up" staggerMs={55} className="space-y-3">
              {activeFaqs.map((faq, idx) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <RevealItem
                    key={faq.id}
                    index={idx}
                    className="rounded-2xl border border-[#C6A15B]/30 bg-white dark:bg-[#21131B] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer min-h-[54px]"
                      aria-expanded={isOpen}
                    >
                      <span className="font-semibold text-sm sm:text-base">{faq.question}</span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#C6A15B] rotate-180 transition-transform shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-[#C6A15B] shrink-0" />
                      )}
                    </button>
                    {isOpen ? (
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#241B19]/75 dark:text-[#E9D9B8]/78 leading-relaxed border-t border-[#C6A15B]/15">
                        {faq.answer}
                      </div>
                    ) : null}
                  </RevealItem>
                );
              })}
            </RevealGroup>
          </div>
        </section>
      ) : null}

      {/* ====================================================================
          SECTION 11: GENUINE TRUST & POLICIES (+ ADMIN-MANAGED REAL REVIEWS ONLY)
      ==================================================================== */}
      <section className="py-14 sm:py-18 bg-[#F4EEE4] dark:bg-[#1E1219] border-t border-[#C6A15B]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="curtain-unveil" className="text-center max-w-2xl mx-auto space-y-2">
            <ShieldCheck className="w-7 h-7 mx-auto text-[#C6A15B]" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9A6B2F] dark:text-[#C6A15B]">
              Service Transparency · HK Computers Ujjain
            </p>
            <h2 className="ws-font-editorial text-3xl sm:text-4xl font-semibold">
              Clear Policies &amp; Dedicated Support
            </h2>
          </Reveal>

          <RevealGroup
            variant="fade-in-up"
            staggerMs={75}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {[
              { title: 'Delivery Timeline', text: landingCopy.deliveryTimeline },
              { title: 'Editing & Updates Policy', text: landingCopy.editingPolicy },
              { title: 'Hosting & Link Validity', text: landingCopy.hostingPolicy },
              { title: 'Support & Refund Policy', text: landingCopy.refundPolicySummary },
            ].map((pol, idx) => (
              <RevealItem
                key={pol.title}
                index={idx}
                className="rounded-2xl border border-[#C6A15B]/28 bg-[#FAF7F2] dark:bg-[#251620] p-5 space-y-2"
              >
                <h3 className="ws-font-editorial text-xl font-semibold">{pol.title}</h3>
                <p className="text-xs text-[#241B19]/74 dark:text-[#E9D9B8]/74 leading-relaxed">
                  {pol.text}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* Genuine Testimonials — ONLY rendered when Admin adds verified customer reviews */}
          {activeTestimonials.length > 0 ? (
            <div className="pt-6 space-y-5">
              <Reveal variant="fade-in-up" className="text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A6B2F] dark:text-[#C6A15B]">
                  Verified Couple Feedback
                </p>
                <h3 className="ws-font-editorial text-2xl sm:text-3xl font-semibold mt-1">
                  Words From Our Families
                </h3>
              </Reveal>
              <RevealGroup
                variant="scale-reveal"
                staggerMs={85}
                className="grid grid-cols-1 md:grid-cols-3 gap-5"
              >
                {activeTestimonials.map((t, idx) => (
                  <RevealItem
                    key={t.id}
                    index={idx}
                    className="rounded-2xl border border-[#C6A15B]/30 bg-white dark:bg-[#21131B] p-5 space-y-2.5"
                  >
                    <p className="text-xs sm:text-sm italic leading-relaxed text-[#241B19]/85 dark:text-[#FAF7F2]/90">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="pt-2 border-t border-[#C6A15B]/15">
                      <p className="text-xs font-semibold text-[#241B19] dark:text-[#FAF7F2]">
                        {t.coupleName}
                      </p>
                      <p className="text-[11px] text-[#9A6B2F] dark:text-[#C6A15B]">
                        {[t.city, t.templateName].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          ) : null}
        </div>
      </section>

      {/* ====================================================================
          SECTION 12: FINAL CONVERSION CTA BANNER
      ==================================================================== */}
      <section
        className="py-16 sm:py-22 text-[#FAF7F2]"
        style={{
          backgroundColor: '#21131B',
          backgroundImage:
            'radial-gradient(circle at 20% 50%, rgba(198,161,91,0.22) 0%, transparent 45%), radial-gradient(circle at 80% 50%, rgba(74,23,38,0.6) 0%, transparent 50%)',
        }}
      >
        <Reveal variant="scale-reveal" className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <Heart className="w-7 h-7 mx-auto text-[#C6A15B]" />
          <h2 className="ws-font-editorial text-3xl sm:text-5xl font-semibold text-[#FAF7F2] leading-tight">
            {landingCopy.finalCtaHeadline || 'Make Your Wedding Invitation Unforgettable'}
          </h2>
          <p className="text-sm sm:text-base text-[#E9D9B8]/82 max-w-2xl mx-auto leading-relaxed">
            {landingCopy.finalCtaSubheadline ||
              'Start personalizing your wedding website for free right now — see every change live before you place your order.'}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/wedding-invitations/builder')}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider text-[#21131B] shadow-xl hover:brightness-105 cursor-pointer min-h-[48px]"
              style={{
                backgroundImage: 'linear-gradient(135deg, #E9D9B8 0%, #C6A15B 100%)',
              }}
            >
              <span>Create Your Invitation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FAF7F2] border border-[#C6A15B]/50 hover:bg-white/10 cursor-pointer min-h-[48px]"
            >
              <Eye className="w-4 h-4 text-[#C6A15B]" />
              <span>Watch Demo</span>
            </button>
            <a
              href={`https://wa.me/${waClean}?text=${encodeURIComponent(
                'Hello HK COMPUTERS, I would like assistance creating a Digital Wedding Invitation.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-[#15803D] hover:bg-[#166534] transition-colors min-h-[48px]"
            >
              <PhoneCall className="w-4 h-4" />
              <span>WhatsApp Help</span>
            </a>
          </div>
        </Reveal>
      </section>

      {/* Template Live Interactive Preview Modal */}
      <WeddingPreviewModal
        template={previewState?.template || null}
        invitation={previewState ? getSampleInvitationForTemplate(previewState.template) : null}
        initialViewport={previewState?.viewport || 'mobile'}
        onClose={() => setPreviewState(null)}
        onCustomize={handleCustomizeTemplate}
      />

      {/* Interactive WATCH DEMO Modal */}
      <WeddingDemoModal
        open={demoModalOpen}
        demoInvitations={catalog.demoInvitations}
        templates={catalog.templates}
        onClose={() => setDemoModalOpen(false)}
        onCustomizeTemplate={(templateSlug: string) => {
          setDemoModalOpen(false);
          navigate(`/wedding-invitations/builder?template=${encodeURIComponent(templateSlug)}`);
        }}
        onOpenLiveSlug={(slug: string) => {
          setDemoModalOpen(false);
          navigate(`/w/${slug}`);
        }}
      />
    </div>
  );
}
