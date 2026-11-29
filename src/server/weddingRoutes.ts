import type express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import type { CmsDatabase } from '../types/cms.ts';
import type {
  WeddingAddon,
  WeddingBackgroundStyle,
  WeddingCardBorderStyle,
  WeddingCardPage,
  WeddingCardPageType,
  WeddingCardPaperTexture,
  WeddingCategorySlug,
  WeddingCoupon,
  WeddingCustomerUser,
  WeddingDatabase,
  WeddingDisplayMode,
  WeddingEvent,
  WeddingFamilyDetails,
  WeddingFaq,
  WeddingGreetingStyle,
  WeddingGuest,
  WeddingGuestCategory,
  WeddingGuestInvitationStatus,
  WeddingGuestManagementSettings,
  WeddingGuestMessage,
  WeddingGuestRsvpStatus,
  WeddingGuestToken,
  WeddingHindiHeadingPresetId,
  WeddingHindiWritingStyle,
  WeddingInvitation,
  WeddingInvitationStatus,
  WeddingLanguage,
  WeddingMusicStartMode,
  WeddingOpeningStyle,
  WeddingOrder,
  WeddingOrderAddonItem,
  WeddingOrderStatus,
  WeddingPackage,
  WeddingPackageTier,
  WeddingPayment,
  WeddingPaymentGateway,
  WeddingPaymentStatus,
  WeddingPhoto,
  WeddingReminder,
  WeddingReminderStatus,
  WeddingReminderType,
  WeddingRsvp,
  WeddingStoryMilestone,
  WeddingTemplate,
  WeddingTemplateBadge,
  WeddingTemplateCodeAsset,
  WeddingTemplateCodeAssetFolder,
  WeddingTemplateCodeFiles,
  WeddingTemplateCodeProject,
  WeddingTemplateCodeType,
  WeddingTemplateCodeVersion,
  WeddingTemplateMusicSetting,
  WeddingTemplatePublishedCode,
  WeddingTemplateSlug,
  WeddingTestimonial,
  WeddingTextAnimation,
  WeddingTextEffect3D,
  WeddingTextFinish,
  WeddingTextPresetId,
  WeddingTextStyleConfig,
  WeddingTraditionalMotif,
  WeddingTypographyStyle,
} from '../types/wedding.ts';
import {
  createDemoInvitations,
  createInitialWeddingDatabase,
  INITIAL_WEDDING_ADDONS,
  INITIAL_WEDDING_FAQS,
  INITIAL_WEDDING_GUEST_CONFIG,
  INITIAL_WEDDING_LANDING_SETTINGS,
  INITIAL_WEDDING_PACKAGES,
  INITIAL_WEDDING_TEMPLATES,
} from '../data/weddingSeed.ts';
import { normalizeIndianPhone } from '../data/weddingI18n.ts';
import { HINDI_WRITING_STYLES } from '../data/indianCardPresets.ts';
import {
  extractCustomizableSchema,
  generateStarterCodeFiles,
  inferTemplateCodeType,
  parseTemplateJsonSafe,
} from '../utils/templateCodeEngine.ts';

export interface WeddingRouteDeps {
  getDb: () => CmsDatabase;
  saveDb: (db: CmsDatabase) => void;
  requireAdminAuth: express.RequestHandler;
  sessionSecret: string;
  uploadsDir: string;
  sanitizeString: (input: unknown, maxLen?: number) => string;
  logActivity: (
    actor: string,
    action: string,
    entity: string,
    details: string,
    req: express.Request
  ) => void;
  addNotification: (
    type: 'enquiry' | 'quote' | 'testimonial' | 'security' | 'system',
    title: string,
    message: string
  ) => void;
}

interface CustomerAuthedRequest extends express.Request {
  weddingUserId?: string;
  weddingUserEmail?: string;
}

interface AdminAuthedRequest extends express.Request {
  adminUser?: string;
  adminRole?: string;
}

const VALID_CATEGORIES: WeddingCategorySlug[] = ['hindu', 'muslim', 'christian', 'other'];
const VALID_TIERS: WeddingPackageTier[] = ['basic', 'premium', 'royal', 'luxury'];
const VALID_LANGUAGES: WeddingLanguage[] = ['English', 'Hindi', 'Hinglish', 'Urdu + English'];
const VALID_ORDER_STATUSES: WeddingOrderStatus[] = [
  'pending',
  'awaiting_payment',
  'paid',
  'processing',
  'revision_requested',
  'approved',
  'published',
  'expired',
  'cancelled',
];
const VALID_PAYMENT_STATUSES: WeddingPaymentStatus[] = [
  'unpaid',
  'awaiting_verification',
  'paid',
  'failed',
  'refunded',
];
const VALID_INVITE_STATUSES: WeddingInvitationStatus[] = [
  'draft',
  'pending_review',
  'published',
  'expired',
  'unpublished',
];
const VALID_OPENINGS: WeddingOpeningStyle[] = [
  'envelope',
  'royal_door',
  'scroll',
  'floral',
  'ring',
  'curtain',
  'palace',
  'gold_foil',
  'book',
];
const VALID_TYPOGRAPHIES: WeddingTypographyStyle[] = ['editorial', 'royal', 'modern', 'script'];
const VALID_BACKGROUNDS: WeddingBackgroundStyle[] = [
  'silk',
  'parchment',
  'botanical',
  'starlight',
  'minimal',
];
const VALID_BADGES: WeddingTemplateBadge[] = ['', 'Trending', 'Best Seller', 'New Design'];
const VALID_GUEST_CATEGORIES: WeddingGuestCategory[] = [
  'family',
  'friends',
  'relatives',
  'business',
  'other',
];
const VALID_GUEST_STATUSES: WeddingGuestInvitationStatus[] = [
  'not_sent',
  'ready',
  'sent',
  'rsvp_received',
  'confirmed',
  'declined',
  'reminder_pending',
];
const VALID_GUEST_RSVP_STATUSES: WeddingGuestRsvpStatus[] = [
  'pending',
  'confirmed',
  'declined',
  'maybe',
];
const VALID_GREETING_STYLES: WeddingGreetingStyle[] = [
  'royal_hindi',
  'warm_english',
  'bilingual_grand',
  'minimal_editorial',
];
const VALID_REMINDER_TYPES: WeddingReminderType[] = [
  'invitation_followup',
  'rsvp_followup',
  'event_reminder',
  'custom',
];
const VALID_REMINDER_STATUSES: WeddingReminderStatus[] = ['pending', 'completed', 'cancelled'];
const VALID_TRADITIONAL_MOTIFS: WeddingTraditionalMotif[] = [
  'ganesh',
  'kalash',
  'peacock',
  'shehnai',
  'mandala',
  'couple_illustration',
  'floral_toran',
];
const VALID_HINDI_WRITING_STYLES: WeddingHindiWritingStyle[] = [
  'paramparik',
  'dharmik',
  'rajasthani',
  'malwi',
  'adhunik',
  'shahi',
  'saral_bhavpurn',
];
const VALID_MUSIC_START_MODES: WeddingMusicStartMode[] = [
  'on_envelope_open',
  'manual_only',
  'on_scroll',
];
const VALID_TEXT_PRESET_IDS: WeddingTextPresetId[] = [
  'royal-gold-3d',
  'classic-maroon',
  'ivory-engraved',
  'metallic-silver',
  'copper-royal',
  'floral-romantic',
  'elegant-hindi',
  'modern-minimal',
  'cinematic-glow',
  'traditional-wedding',
];
const VALID_TEXT_FINISHES: WeddingTextFinish[] = [
  'gold_foil',
  'silver_foil',
  'copper_foil',
  'gradient',
  'solid',
];
const VALID_TEXT_EFFECTS_3D: WeddingTextEffect3D[] = [
  'emboss',
  'engraved',
  'extruded_3d',
  'double_shadow',
  'glow',
  'outline',
  'none',
];
const VALID_TEXT_ANIMATIONS: WeddingTextAnimation[] = [
  'shimmer',
  'light_sweep',
  'float',
  'fade',
  'typewriter',
  'reveal',
  'slide',
  'letter_by_letter',
  'none',
];
const VALID_DISPLAY_MODES: WeddingDisplayMode[] = ['digital', 'print'];
const VALID_CARD_BORDER_STYLES: WeddingCardBorderStyle[] = [
  'double_gold_foil',
  'mughal_jharokha',
  'printing_press_double',
  'floral_botanical',
  'lotus_embossed',
  'mandap_temple',
  'minimal_hairline',
];
const VALID_CARD_PAPER_TEXTURES: WeddingCardPaperTexture[] = [
  'obsidian_velvet',
  'maroon_brocade',
  'handmade_cream',
  'vermilion_silk',
  'ivory_linen',
  'press_cotton',
  'royal_parchment',
];
const VALID_CARD_PAGE_TYPES: WeddingCardPageType[] = [
  'cover',
  'ganesh',
  'couple',
  'events',
  'haldi',
  'mehendi',
  'baraat',
  'ceremony',
  'preetibhoj',
  'family',
  'venue',
  'closing',
  'custom',
];
const VALID_HINDI_HEADING_PRESETS: WeddingHindiHeadingPresetId[] = [
  'shubh-vivah',
  'mangal-parinay',
  'vivahotsav',
  'shubh-lagna',
  'preetibhoj',
  'baraat',
  'sadar-aamantran',
];

function generateSecureGuestToken(): string {
  // 144-bit cryptographically opaque URL-safe token (never sequential IDs)
  return crypto.randomBytes(18).toString('base64url');
}

function isPackageEligibleForPersonalizedGuests(
  wedding: WeddingDatabase,
  pkg: WeddingPackage | null | undefined
): { eligible: boolean; remindersEnabled: boolean; reason?: string } {
  const cfg = wedding.settings.guestManagement || INITIAL_WEDDING_GUEST_CONFIG;
  if (!cfg.personalizedInvitesEnabled) {
    return {
      eligible: false,
      remindersEnabled: false,
      reason: 'Personalized guest invitations are currently disabled by the studio administrator.',
    };
  }
  if (!pkg) {
    return {
      eligible: false,
      remindersEnabled: false,
      reason: 'Select a Royal or Luxury package to unlock personalized guest invitations.',
    };
  }
  const byPackageFlag = pkg.allowPersonalizedGuests === true;
  const byAdminList =
    Array.isArray(cfg.eligiblePackageIds) &&
    (cfg.eligiblePackageIds.includes(pkg.id) || cfg.eligiblePackageIds.includes(pkg.slug));
  const eligible = byPackageFlag || byAdminList;
  const remindersEnabled =
    eligible && cfg.reminderSystemEnabled !== false && pkg.allowGuestReminders !== false;
  if (!eligible) {
    return {
      eligible: false,
      remindersEnabled: false,
      reason: `Personalized Guest Invitations are available on Royal & Luxury packages (your current package is ${pkg.name}).`,
    };
  }
  return { eligible: true, remindersEnabled };
}

function normalizeCustomSlug(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function evaluateCoupon(
  coupons: WeddingCoupon[],
  rawCode: unknown,
  subtotalInr: number
): { valid: boolean; coupon?: WeddingCoupon; discountInr: number; message: string } {
  const code = typeof rawCode === 'string' ? rawCode.trim().toUpperCase().slice(0, 32) : '';
  if (!code) {
    return { valid: false, discountInr: 0, message: 'Enter a coupon code.' };
  }
  const coupon = coupons.find((c) => c.active && c.code.toUpperCase() === code);
  if (!coupon) {
    return { valid: false, discountInr: 0, message: 'Coupon code is invalid or inactive.' };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountInr: 0, message: 'This coupon code has expired.' };
  }
  if (subtotalInr < (coupon.minOrderInr || 0)) {
    return {
      valid: false,
      discountInr: 0,
      message: `Minimum order of ₹${coupon.minOrderInr} required for ${coupon.code}.`,
    };
  }
  let discount =
    coupon.discountType === 'percent'
      ? Math.round((subtotalInr * Math.max(0, Math.min(90, coupon.discountValue))) / 100)
      : Math.round(Math.max(0, coupon.discountValue));
  if (coupon.maxDiscountInr && coupon.maxDiscountInr > 0) {
    discount = Math.min(discount, coupon.maxDiscountInr);
  }
  discount = Math.min(discount, subtotalInr);
  return {
    valid: true,
    coupon,
    discountInr: discount,
    message: `Coupon ${coupon.code} applied (-₹${discount}).`,
  };
}

const PUBLIC_SUBMISSION_RATE = new Map<string, number[]>();

function checkPublicRateLimit(key: string, maxRequests = 8, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const prev = (PUBLIC_SUBMISSION_RATE.get(key) || []).filter((ts) => now - ts < windowMs);
  if (prev.length >= maxRequests) {
    PUBLIC_SUBMISSION_RATE.set(key, prev);
    return false;
  }
  prev.push(now);
  PUBLIC_SUBMISSION_RATE.set(key, prev);
  return true;
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function hashCustomerPassword(password: string, salt?: string): { hash: string; salt: string } {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { hash: derived, salt: useSalt };
}

function verifyCustomerPassword(password: string, hash: string, salt: string): boolean {
  if (!hash || !salt) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  const a = Buffer.from(derived, 'hex');
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signCustomerToken(
  user: WeddingCustomerUser,
  secret: string,
  ttlSeconds = 60 * 60 * 24 * 7
): string {
  const payload = {
    aud: 'wedding_customer',
    uid: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyCustomerToken(
  token: string,
  secret: string
): { uid: string; email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (parsed.aud !== 'wedding_customer' || !parsed.uid) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return { uid: String(parsed.uid), email: String(parsed.email || '') };
  } catch {
    return null;
  }
}

function sanitizeSafeUrl(raw: unknown, maxLen = 500): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeHexColor(raw: unknown, fallback = '#7F1D1D'): string {
  if (typeof raw !== 'string') return fallback;
  const t = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(t) ? t : fallback;
}

function slugifyCouple(groom: string, bride: string, existingSlugs: Set<string>): string {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24) || 'couple';
  const base = `${clean(groom)}-weds-${clean(bride)}`;
  const suffix = crypto.randomBytes(2).toString('hex');
  let candidate = `${base}-${suffix}`;
  let attempts = 0;
  while (existingSlugs.has(candidate) && attempts < 10) {
    candidate = `${base}-${crypto.randomBytes(3).toString('hex')}`;
    attempts += 1;
  }
  return candidate;
}

export function ensureWeddingStore(db: CmsDatabase): WeddingDatabase {
  if (!db.wedding) {
    db.wedding = createInitialWeddingDatabase();
  }
  const w = db.wedding;
  if (!Array.isArray(w.categories) || w.categories.length === 0) {
    w.categories = createInitialWeddingDatabase().categories;
  }
  if (!Array.isArray(w.templates) || w.templates.length === 0) {
    w.templates = INITIAL_WEDDING_TEMPLATES.map((t) => ({ ...t, sections: { ...t.sections } }));
  } else {
    // Ensure all 15 initial templates exist and smoothly refresh upgraded studio defaults
    const legacyNameMap: Record<string, string> = {
      'Royal Red & Gold': 'Rajwada Royale',
      'Traditional Ganesh Blessings': 'Ganesh Blessings',
      'Floral Elegance': 'Floral Romance',
      'Minimal Modern': 'Minimal Luxe',
      'Modern Minimal': 'Minimal Luxe',
      'Rajwada Royal Wedding': 'Maharaja Wedding',
      'Maharaja Palace': 'Maharaja Wedding',
      'Crescent Gold': 'Crescent Royale',
      'Arabesque Luxury': 'Arabesque Elegance',
    };
    const seedBySlug = new Map(INITIAL_WEDDING_TEMPLATES.map((t) => [t.slug, t]));
    const existingSlugs = new Set(w.templates.map((t) => t.slug));
    for (const existing of w.templates) {
      const seed = seedBySlug.get(existing.slug);
      if (!seed) continue;
      if (!existing.styleTags || existing.styleTags.length < 2) {
        existing.styleTags = seed.styleTags ? [...seed.styleTags] : [];
      }
      if (existing.badge === undefined) {
        existing.badge = seed.badge || '';
      }
      if (!existing.defaultOpening) {
        existing.defaultOpening = seed.defaultOpening || 'envelope';
      }
      if (!existing.supportedOpenings || existing.supportedOpenings.length === 0) {
        existing.supportedOpenings = seed.supportedOpenings ? [...seed.supportedOpenings] : [];
      }
      if (!existing.highlights || existing.highlights.length === 0) {
        existing.highlights = seed.highlights ? [...seed.highlights] : [];
      }
      if (!existing.collection && seed.collection) {
        existing.collection = seed.collection;
      }
      if (!existing.hindiName && seed.hindiName) {
        existing.hindiName = seed.hindiName;
      }
      if (!existing.defaultMotif && seed.defaultMotif) {
        existing.defaultMotif = seed.defaultMotif;
      }
      if (existing.defaultBookletMode === undefined && seed.defaultBookletMode !== undefined) {
        existing.defaultBookletMode = seed.defaultBookletMode;
      }
      if (!existing.artworkUrl && seed.artworkUrl) {
        existing.artworkUrl = seed.artworkUrl;
      }
      if (legacyNameMap[existing.name]) {
        existing.name = seed.name;
      }
      if (
        !existing.thumbnailUrl ||
        existing.thumbnailUrl.includes('179573470')
      ) {
        existing.thumbnailUrl = seed.thumbnailUrl;
      }
    }
    const missingInteractive: WeddingTemplate[] = [];
    const missingStandard: WeddingTemplate[] = [];
    for (const tpl of INITIAL_WEDDING_TEMPLATES) {
      if (!existingSlugs.has(tpl.slug)) {
        const cloned: WeddingTemplate = { ...tpl, sections: { ...tpl.sections } };
        if (tpl.collection === 'interactive_website') {
          missingInteractive.push(cloned);
        } else {
          missingStandard.push(cloned);
        }
      }
    }
    if (missingInteractive.length > 0) {
      w.templates.unshift(...missingInteractive);
    }
    if (missingStandard.length > 0) {
      w.templates.push(...missingStandard);
    }
  }
  if (!Array.isArray(w.packages) || w.packages.length === 0) {
    w.packages = INITIAL_WEDDING_PACKAGES.map((p) => ({ ...p, features: [...p.features] }));
  } else {
    for (const pkg of w.packages) {
      if (pkg.id === 'wpkg-basic' && pkg.name === 'Basic') {
        pkg.name = 'Starter';
      }
      if (pkg.allowPersonalizedGuests === undefined) {
        pkg.allowPersonalizedGuests = pkg.slug === 'royal' || pkg.slug === 'luxury';
      }
      if (pkg.allowGuestReminders === undefined) {
        pkg.allowGuestReminders = pkg.slug === 'royal' || pkg.slug === 'luxury';
      }
    }
  }
  if (!Array.isArray(w.addons) || w.addons.length === 0) {
    w.addons = INITIAL_WEDDING_ADDONS.map((a) => ({ ...a }));
  }
  if (!Array.isArray(w.coupons)) {
    w.coupons = [];
  }
  if (!Array.isArray(w.testimonials)) {
    w.testimonials = [];
  }
  if (!Array.isArray(w.faqs) || w.faqs.length === 0) {
    w.faqs = INITIAL_WEDDING_FAQS.map((f) => ({ ...f }));
  }
  if (!Array.isArray(w.users)) w.users = [];
  if (!Array.isArray(w.invitations)) {
    w.invitations = createInitialWeddingDatabase().invitations;
  } else {
    // Auto-seed newly introduced demo invitations & refresh built-in interactive demo assets without touching user invitations
    const existingById = new Map(w.invitations.map((inv) => [inv.id, inv]));
    for (const demo of createDemoInvitations()) {
      const existing = existingById.get(demo.id);
      if (!existing) {
        w.invitations.push(demo);
      } else if (existing.isDemo && demo.id.startsWith('winv-demo-')) {
        if (
          demo.storyMilestones &&
          (!existing.storyMilestones || existing.storyMilestones.length < demo.storyMilestones.length)
        ) {
          existing.storyMilestones = demo.storyMilestones;
        }
        if (demo.galleryPhotos.length > (existing.galleryPhotos?.length || 0)) {
          existing.galleryPhotos = demo.galleryPhotos;
        }
        if (
          demo.couplePhoto &&
          (!existing.couplePhoto || existing.couplePhoto.includes('/tpl_'))
        ) {
          existing.couplePhoto = demo.couplePhoto;
          existing.groomPhoto = demo.groomPhoto;
          existing.bridePhoto = demo.bridePhoto;
        }
        const legacyDemoTracks = new Set([
          'royal-shehnai-strings',
          'romantic-piano-harp',
          'garden-acoustic-lullaby',
          'cinematic-nocturne',
          'traditional-shehnai',
          'romantic-instrumental',
          'indian-wedding-piano',
          'flute-and-tabla',
          'royal-wedding-instrumental',
          'soft-sitar',
          'wedding-ambient',
          'celebration-instrumental',
        ]);
        if (demo.musicTrack && (!existing.musicTrack || legacyDemoTracks.has(existing.musicTrack))) {
          existing.musicTrack = demo.musicTrack;
          existing.musicEnabled = demo.musicEnabled ?? true;
          existing.musicVolume = demo.musicVolume ?? 0.65;
          existing.musicStartSec = demo.musicStartSec ?? 0;
        }
        if (
          demo.customPages &&
          demo.customPages.length > 0 &&
          (!existing.customPages || existing.customPages.length === 0)
        ) {
          existing.customPages = demo.customPages;
        }
        if (demo.cardBorderStyle && !existing.cardBorderStyle) {
          existing.cardBorderStyle = demo.cardBorderStyle;
        }
        if (demo.cardPaperTexture && !existing.cardPaperTexture) {
          existing.cardPaperTexture = demo.cardPaperTexture;
        }
        if (demo.hindiHeadingPreset && !existing.hindiHeadingPreset) {
          existing.hindiHeadingPreset = demo.hindiHeadingPreset;
        }
      }
    }
  }
  if (!Array.isArray(w.orders)) w.orders = [];
  if (!Array.isArray(w.payments)) w.payments = [];
  if (!Array.isArray(w.rsvps)) w.rsvps = [];
  if (!Array.isArray(w.guestMessages)) w.guestMessages = [];
  if (!Array.isArray(w.guests)) w.guests = [];
  if (!Array.isArray(w.guestTokens)) w.guestTokens = [];
  if (!Array.isArray(w.reminders)) w.reminders = [];
  if (!Array.isArray(w.templateCodeProjects)) w.templateCodeProjects = [];
  if (!w.settings) {
    w.settings = createInitialWeddingDatabase().settings;
  } else {
    if (!w.settings.landing) {
      w.settings.landing = { ...INITIAL_WEDDING_LANDING_SETTINGS };
    }
    if (!w.settings.guestManagement) {
      w.settings.guestManagement = { ...INITIAL_WEDDING_GUEST_CONFIG };
    }
  }
  return w;
}

export function sanitizeWeddingUsers(users: WeddingCustomerUser[] = []): WeddingCustomerUser[] {
  return users.map(({ passwordHash: _h, passwordSalt: _s, ...safe }) => safe);
}

export function sanitizeWeddingForAdmin(wedding: WeddingDatabase): WeddingDatabase {
  // Privacy policy: never expose private customer guest lists, guest addresses, or guest tokens to admin staff
  return {
    ...wedding,
    users: sanitizeWeddingUsers(wedding.users),
    guests: [],
    guestTokens: [],
    reminders: [],
  };
}

function detectImageTypeFromBuffer(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // GIF
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') {
    return { mime: 'image/gif', ext: 'gif' };
  }
  // WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  return null;
}

function detectAudioTypeFromBuffer(buf: Buffer): { mime: string; ext: string } | null {
  if (buf.length < 12) return null;
  // MP3 with ID3 tag or MPEG frame sync
  if (
    buf.subarray(0, 3).toString('ascii') === 'ID3' ||
    (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
  ) {
    return { mime: 'audio/mpeg', ext: 'mp3' };
  }
  // WAV (RIFF....WAVE)
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return { mime: 'audio/wav', ext: 'wav' };
  }
  // OGG
  if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
    return { mime: 'audio/ogg', ext: 'ogg' };
  }
  // M4A / MP4 ISO Base Media container
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    return { mime: 'audio/mp4', ext: 'm4a' };
  }
  return null;
}

export function registerWeddingRoutes(app: express.Express, deps: WeddingRouteDeps): void {
  const {
    getDb,
    saveDb,
    requireAdminAuth,
    sessionSecret,
    uploadsDir,
    sanitizeString,
    logActivity,
    addNotification,
  } = deps;

  const weddingUploadsDir = path.resolve(uploadsDir, 'wedding');
  if (!fs.existsSync(weddingUploadsDir)) {
    fs.mkdirSync(weddingUploadsDir, { recursive: true });
  }

  const requireCustomerAuth: express.RequestHandler = (req: CustomerAuthedRequest, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyCustomerToken(token, sessionSecret) : null;
    if (!verified) {
      res.status(401).json({ error: 'Please sign in to your customer account to continue.' });
      return;
    }
    const wedding = ensureWeddingStore(getDb());
    const exists = wedding.users.find((u) => u.id === verified.uid);
    if (!exists) {
      res.status(401).json({ error: 'Customer session expired. Please sign in again.' });
      return;
    }
    req.weddingUserId = exists.id;
    req.weddingUserEmail = exists.email;
    next();
  };

  // =========================================================================
  // 1. PUBLIC CATALOG & PUBLISHED INVITATION ROUTES
  // =========================================================================

  const hydratePublicTemplate = (
    wedding: WeddingDatabase,
    tpl: WeddingTemplate
  ): WeddingTemplate => {
    if (!tpl.codeStudioEnabled) {
      const { publishedCode: _unused, ...clean } = tpl;
      return clean;
    }
    const project = (wedding.templateCodeProjects || []).find(
      (p) => p.templateId === tpl.id || p.id === tpl.codeProjectId
    );
    if (!project || !project.publishedFiles) {
      const { publishedCode: _unused, ...clean } = tpl;
      return clean;
    }
    const publishedCode: WeddingTemplatePublishedCode = {
      versionNumber: project.activeVersion || tpl.codeVersion || 1,
      templateType: project.templateType,
      files: project.publishedFiles,
      assets: project.assets || [],
      publishedAt: project.publishedAt || project.updatedAt,
    };
    return {
      ...tpl,
      templateType: project.templateType,
      codeVersion: publishedCode.versionNumber,
      customizableSchema: extractCustomizableSchema(project.publishedFiles.templateJson),
      publishedCode,
    };
  };

  app.get('/api/wedding/catalog', (_req, res) => {
    const wedding = ensureWeddingStore(getDb());
    const envRazorpayId = (process.env.RAZORPAY_KEY_ID || '').trim();
    const envRazorpaySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
    const effectiveRazorpayKey = envRazorpayId || wedding.settings.razorpayKeyId;
    const effectiveRazorpayEnabled = Boolean(
      wedding.settings.razorpayEnabled && effectiveRazorpayKey && envRazorpaySecret
    );

    res.json({
      categories: wedding.categories
        .filter((c) => c.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      templates: wedding.templates
        .filter((t) => t.active)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((t) => hydratePublicTemplate(wedding, t)),
      packages: wedding.packages
        .filter((p) => p.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      addons: (wedding.addons || [])
        .filter((a) => a.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      testimonials: (wedding.testimonials || []).filter((t) => t.active),
      faqs: (wedding.faqs || [])
        .filter((f) => f.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
      demoInvitations: wedding.invitations.filter((inv) => inv.isDemo && inv.status === 'published'),
      settings: {
        brandTitle: wedding.settings.brandTitle,
        whatsappNumber: wedding.settings.whatsappNumber,
        supportEmail: wedding.settings.supportEmail,
        upiId: wedding.settings.upiId,
        upiPayeeName: wedding.settings.upiPayeeName,
        razorpayEnabled: effectiveRazorpayEnabled,
        razorpayKeyId: effectiveRazorpayEnabled ? effectiveRazorpayKey : '',
        manualUpiEnabled: wedding.settings.manualUpiEnabled !== false,
        currencySymbol: wedding.settings.currencySymbol || '₹',
        landing: wedding.settings.landing || INITIAL_WEDDING_LANDING_SETTINGS,
        guestManagement: wedding.settings.guestManagement || INITIAL_WEDDING_GUEST_CONFIG,
      },
    });
  });

  app.post('/api/wedding/coupons/validate', (req, res) => {
    const wedding = ensureWeddingStore(getDb());
    const b = req.body || {};
    const subtotalInr = Math.max(0, Math.round(Number(b.subtotalInr) || 0));
    const result = evaluateCoupon(wedding.coupons || [], b.code, subtotalInr);
    if (!result.valid || !result.coupon) {
      res.status(400).json({ valid: false, discountInr: 0, error: result.message });
      return;
    }
    res.json({
      valid: true,
      code: result.coupon.code,
      description: result.coupon.description,
      discountInr: result.discountInr,
      finalTotalInr: Math.max(0, subtotalInr - result.discountInr),
      message: result.message,
    });
  });

  const handlePublicInviteLookup: express.RequestHandler = (req, res) => {
    const slug = sanitizeString(req.params.slug, 120).toLowerCase();
    const guestTokenParam = sanitizeString(req.query.guest, 80);
    const db = getDb();
    const wedding = ensureWeddingStore(db);
    const inv = wedding.invitations.find((i) => i.slug.toLowerCase() === slug);

    if (!inv || (inv.status !== 'published' && inv.status !== 'expired')) {
      res.status(404).json({ error: 'Wedding invitation not found or not yet published.' });
      return;
    }

    const isExpired =
      inv.status === 'expired' ||
      (Boolean(inv.expiresAt) && !inv.isDemo && new Date(inv.expiresAt!).getTime() < Date.now());

    // Optional secure guest token lookup — strictly returns safe display fields only (never phone/address/notes)
    let personalizedGuest: {
      displayName: string;
      familyName?: string;
      greetingStyle: WeddingGreetingStyle;
      language: WeddingLanguage;
      selectedEventIds: string[];
      rsvpStatus: WeddingGuestRsvpStatus;
      token: string;
    } | null = null;
    let guestTokenInvalid = false;

    if (guestTokenParam) {
      const tok = (wedding.guestTokens || []).find(
        (t) => t.invitationId === inv.id && t.token === guestTokenParam && !t.revoked
      );
      if (tok) {
        const guest = (wedding.guests || []).find(
          (g) => g.id === tok.guestId && g.invitationId === inv.id
        );
        if (guest) {
          if (!isExpired) {
            tok.openCount = (tok.openCount || 0) + 1;
            tok.lastOpenedAt = new Date().toISOString();
          }
          personalizedGuest = {
            displayName: guest.guestName,
            familyName: guest.familyName || undefined,
            greetingStyle:
              guest.greetingStyle ||
              (guest.language === 'Hindi' ? 'royal_hindi' : 'warm_english'),
            language: guest.language || inv.language,
            selectedEventIds: Array.isArray(guest.selectedEventIds) ? guest.selectedEventIds : [],
            rsvpStatus: guest.rsvpStatus || 'pending',
            token: tok.token,
          };
        } else {
          guestTokenInvalid = true;
        }
      } else {
        guestTokenInvalid = true;
      }
    }

    if (!isExpired) {
      inv.viewCount = (inv.viewCount || 0) + 1;
      saveDb(db);
    }

    const rawTemplate =
      wedding.templates.find((t) => t.id === inv.templateId || t.slug === inv.templateSlug) ||
      wedding.templates[0];
    const template = rawTemplate ? hydratePublicTemplate(wedding, rawTemplate) : rawTemplate;
    const pkg = wedding.packages.find((p) => p.id === inv.packageId) || null;
    const guestMessages = wedding.guestMessages
      .filter((m) => m.invitationId === inv.id && m.approved)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const rsvpCount = wedding.rsvps.filter((r) => r.invitationId === inv.id).length;

    const rsvpGlobalEnabled = wedding.settings.guestManagement?.rsvpGlobalEnabled !== false;

    // Strip internal userId from public invitation response
    const { userId: _uid, ...publicInv } = inv;
    res.json({
      invitation: {
        ...publicInv,
        userId: '',
        rsvpEnabled: Boolean(publicInv.rsvpEnabled && rsvpGlobalEnabled),
      },
      template,
      pkg,
      guestMessages,
      rsvpCount,
      expired: isExpired,
      whatsappSupport: wedding.settings.whatsappNumber,
      personalizedGuest,
      guestTokenInvalid,
    });
  };

  app.get('/api/wedding/invite/:slug', handlePublicInviteLookup);
  app.get('/api/wedding/w/:slug', handlePublicInviteLookup);

  const handlePublicRsvp: express.RequestHandler = (req, res) => {
    const slug = sanitizeString(req.params.slug, 120).toLowerCase();
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(`rsvp:${ip}:${slug}`, 8, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many RSVP submissions. Please try again shortly.' });
      return;
    }

    const b = req.body || {};
    if (typeof b.websiteTrap === 'string' && b.websiteTrap.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const db = getDb();
    const wedding = ensureWeddingStore(db);
    if (wedding.settings.guestManagement?.rsvpGlobalEnabled === false) {
      res.status(403).json({ error: 'RSVP submissions are currently disabled.' });
      return;
    }

    const inv = wedding.invitations.find((i) => i.slug.toLowerCase() === slug && i.status === 'published');
    if (!inv) {
      res.status(404).json({ error: 'Invitation not found.' });
      return;
    }
    if (!inv.rsvpEnabled) {
      res.status(403).json({ error: 'RSVP is disabled for this invitation.' });
      return;
    }

    const guestName = sanitizeString(b.guestName, 100);
    const guestPhone = sanitizeString(b.guestPhone, 24);
    const guestCount = Math.max(1, Math.min(20, Number(b.guestCount) || 1));
    const attendance: WeddingRsvp['attendance'] =
      b.attendance === 'not_attending' || b.attendance === 'maybe' ? b.attendance : 'attending';
    const message = sanitizeString(b.message, 300);
    const selectedEvents = Array.isArray(b.selectedEvents)
      ? b.selectedEvents.map((e: unknown) => sanitizeString(e, 80)).filter(Boolean).slice(0, 12)
      : [];
    const customAnswers: Record<string, string> = {};
    if (b.customAnswers && typeof b.customAnswers === 'object') {
      Object.entries(b.customAnswers as Record<string, unknown>)
        .slice(0, 6)
        .forEach(([k, v]) => {
          const cleanK = sanitizeString(k, 100);
          const cleanV = sanitizeString(v, 200);
          if (cleanK && cleanV) customAnswers[cleanK] = cleanV;
        });
    }

    if (guestName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (minimum 2 characters).' });
      return;
    }

    // Link RSVP to personalized guest record when a valid secure token is provided
    const rawGuestToken = sanitizeString(b.guestToken, 80);
    let linkedGuestId: string | undefined;
    let linkedTokenId: string | undefined;
    const nowIso = new Date().toISOString();

    if (rawGuestToken) {
      const tok = (wedding.guestTokens || []).find(
        (t) => t.invitationId === inv.id && t.token === rawGuestToken && !t.revoked
      );
      if (tok) {
        const guest = (wedding.guests || []).find(
          (g) => g.id === tok.guestId && g.invitationId === inv.id
        );
        if (guest) {
          linkedGuestId = guest.id;
          linkedTokenId = tok.id;
          guest.rsvpStatus =
            attendance === 'attending'
              ? 'confirmed'
              : attendance === 'not_attending'
                ? 'declined'
                : 'maybe';
          guest.invitationStatus =
            attendance === 'attending'
              ? 'confirmed'
              : attendance === 'not_attending'
                ? 'declined'
                : 'rsvp_received';
          guest.rsvpGuestCount = guestCount;
          guest.rsvpAt = nowIso;
          guest.updatedAt = nowIso;
        }
      }
    }

    const rsvp: WeddingRsvp = {
      id: `wrsvp-${crypto.randomUUID().slice(0, 8)}`,
      invitationId: inv.id,
      guestId: linkedGuestId,
      guestTokenId: linkedTokenId,
      guestName,
      guestPhone,
      guestCount,
      attendance,
      selectedEvents,
      customAnswers: Object.keys(customAnswers).length > 0 ? customAnswers : undefined,
      message,
      createdAt: nowIso,
    };
    wedding.rsvps.unshift(rsvp);
    saveDb(db);
    // Return minimal confirmation only (never return other guests' RSVPs or private contact info)
    res.status(201).json({
      ok: true,
      rsvpId: rsvp.id,
      attendance: rsvp.attendance,
      guestCount: rsvp.guestCount,
    });
  };

  app.post('/api/wedding/invite/:slug/rsvp', handlePublicRsvp);
  app.post('/api/wedding/w/:slug/rsvp', handlePublicRsvp);

  app.post('/api/wedding/invite/:slug/wishes', (req, res) => {
    const slug = sanitizeString(req.params.slug, 120).toLowerCase();
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(`wish:${ip}:${slug}`, 6, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many wishes posted recently. Please wait a few minutes.' });
      return;
    }

    const b = req.body || {};
    if (typeof b.websiteTrap === 'string' && b.websiteTrap.trim().length > 0) {
      res.status(200).json({ ok: true });
      return;
    }

    const db = getDb();
    const wedding = ensureWeddingStore(db);
    const inv = wedding.invitations.find((i) => i.slug.toLowerCase() === slug && i.status === 'published');
    if (!inv) {
      res.status(404).json({ error: 'Invitation not found.' });
      return;
    }
    if (!inv.guestWishesEnabled) {
      res.status(403).json({ error: 'Guest wishes are disabled for this invitation.' });
      return;
    }

    const guestName = sanitizeString(b.guestName, 80);
    const message = sanitizeString(b.message, 360);
    if (guestName.length < 2 || message.length < 3) {
      res.status(400).json({ error: 'Please enter your name and a blessing message.' });
      return;
    }

    const wish: WeddingGuestMessage = {
      id: `wmsg-${crypto.randomUUID().slice(0, 8)}`,
      invitationId: inv.id,
      guestName,
      message,
      approved: true,
      createdAt: new Date().toISOString(),
    };
    wedding.guestMessages.unshift(wish);
    saveDb(db);
    res.status(201).json({ ok: true, item: wish });
  });

  // =========================================================================
  // 2. CUSTOMER AUTHENTICATION & DASHBOARD ROUTES
  // =========================================================================

  app.post('/api/wedding/auth/register', (req, res) => {
    const b = req.body || {};
    const fullName = sanitizeString(b.fullName, 120);
    const email = sanitizeString(b.email, 160).toLowerCase();
    const phone = sanitizeString(b.phone, 24);
    const password = typeof b.password === 'string' ? b.password : '';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      res.status(400).json({ error: 'Please enter a valid 10-digit WhatsApp/mobile number.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const db = getDb();
    const wedding = ensureWeddingStore(db);
    if (wedding.users.some((u) => u.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const { hash, salt } = hashCustomerPassword(password);
    const now = new Date().toISOString();
    const user: WeddingCustomerUser = {
      id: `wusr-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
      lastLoginAt: now,
    };
    wedding.users.unshift(user);
    saveDb(db);

    const token = signCustomerToken(user, sessionSecret);
    res.status(201).json({
      ok: true,
      token,
      user: sanitizeWeddingUsers([user])[0],
    });
  });

  app.post('/api/wedding/auth/login', (req, res) => {
    const b = req.body || {};
    const identifier = sanitizeString(b.email || b.identifier, 160).toLowerCase();
    const password = typeof b.password === 'string' ? b.password : '';

    const db = getDb();
    const wedding = ensureWeddingStore(db);
    const cleanPhone = identifier.replace(/\D/g, '');
    const user = wedding.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (cleanPhone.length >= 10 && u.phone.replace(/\D/g, '').endsWith(cleanPhone.slice(-10)))
    );

    if (
      !user ||
      !user.passwordHash ||
      !user.passwordSalt ||
      !verifyCustomerPassword(password, user.passwordHash, user.passwordSalt)
    ) {
      res.status(401).json({ error: 'Invalid email/phone or password.' });
      return;
    }

    user.lastLoginAt = new Date().toISOString();
    saveDb(db);
    const token = signCustomerToken(user, sessionSecret);
    res.json({
      ok: true,
      token,
      user: sanitizeWeddingUsers([user])[0],
    });
  });

  app.get('/api/wedding/auth/me', requireCustomerAuth, (req: CustomerAuthedRequest, res) => {
    const wedding = ensureWeddingStore(getDb());
    const user = wedding.users.find((u) => u.id === req.weddingUserId);
    if (!user) {
      res.status(404).json({ error: 'Customer account not found.' });
      return;
    }
    const myInvitations = wedding.invitations
      .filter((i) => i.userId === user.id)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    const myInvIds = new Set(myInvitations.map((i) => i.id));
    const myOrders = wedding.orders
      .filter((o) => o.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const myPayments = wedding.payments.filter((p) => p.userId === user.id);
    const myRsvps = wedding.rsvps.filter((r) => myInvIds.has(r.invitationId));
    const myWishes = wedding.guestMessages.filter((m) => myInvIds.has(m.invitationId));
    const myGuests = (wedding.guests || []).filter((g) => myInvIds.has(g.invitationId));
    const myReminders = (wedding.reminders || []).filter((r) => myInvIds.has(r.invitationId));
    const todayIso = new Date().toISOString().slice(0, 10);
    const dueRemindersCount = myReminders.filter(
      (r) => r.status === 'pending' && r.reminderDate <= todayIso
    ).length;

    const eligibilityByInvitation: Record<
      string,
      { eligible: boolean; remindersEnabled: boolean; packageName: string; reason?: string }
    > = {};
    for (const inv of myInvitations) {
      const pkg = wedding.packages.find((p) => p.id === inv.packageId) || null;
      const check = isPackageEligibleForPersonalizedGuests(wedding, pkg);
      eligibilityByInvitation[inv.id] = {
        ...check,
        packageName: pkg?.name || 'Standard',
      };
    }

    res.json({
      user: sanitizeWeddingUsers([user])[0],
      invitations: myInvitations,
      orders: myOrders,
      payments: myPayments,
      rsvps: myRsvps,
      guestMessages: myWishes,
      packages: wedding.packages.filter((p) => p.active),
      guestConfig: wedding.settings.guestManagement || INITIAL_WEDDING_GUEST_CONFIG,
      guestSummary: {
        totalGuests: myGuests.length,
        sentGuests: myGuests.filter((g) =>
          ['sent', 'rsvp_received', 'confirmed', 'declined'].includes(g.invitationStatus)
        ).length,
        dueRemindersCount,
        totalReminders: myReminders.filter((r) => r.status === 'pending').length,
      },
      eligibilityByInvitation,
    });
  });

  // =========================================================================
  // 3. SECURE WEDDING PHOTO UPLOAD (MAGIC BYTES + SIZE LIMIT + SAFE PATH)
  // =========================================================================

  app.post('/api/wedding/upload-photo', (req, res) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(`upload:${ip}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Upload rate limit reached. Please wait a moment.' });
      return;
    }

    const b = req.body || {};
    const dataUrl = typeof b.dataUrl === 'string' ? b.dataUrl : '';
    const match = /^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Invalid image format. Only JPEG, PNG, WebP, or GIF allowed.' });
      return;
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 5 MB.' });
      return;
    }

    const detected = detectImageTypeFromBuffer(buffer);
    if (!detected) {
      res.status(400).json({ error: 'File contents did not match a valid image signature.' });
      return;
    }

    const filename = `wed-${crypto.randomBytes(10).toString('hex')}.${detected.ext}`;
    const destPath = path.resolve(weddingUploadsDir, filename);
    if (!destPath.startsWith(weddingUploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(destPath, buffer);
    res.status(201).json({
      ok: true,
      url: `/uploads/wedding/${filename}`,
      mime: detected.mime,
      sizeBytes: buffer.length,
    });
  });

  app.post('/api/wedding/upload-music', (req, res) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(`upload-music:${ip}`, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Audio upload rate limit reached. Please wait a moment.' });
      return;
    }

    const b = req.body || {};
    const dataUrl = typeof b.dataUrl === 'string' ? b.dataUrl : '';
    const match = /^data:audio\/(mpeg|mp3|mp4|x-m4a|m4a|ogg|wav|x-wav|wave);base64,([A-Za-z0-9+/=\s]+)$/i.exec(
      dataUrl
    );
    if (!match) {
      res.status(400).json({ error: 'Invalid audio format. Only MP3, M4A, OGG, or WAV allowed.' });
      return;
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Audio file must be under 5 MB.' });
      return;
    }

    const detected = detectAudioTypeFromBuffer(buffer);
    if (!detected) {
      res.status(400).json({ error: 'File contents did not match a valid audio signature.' });
      return;
    }

    const filename = `wed-audio-${crypto.randomBytes(10).toString('hex')}.${detected.ext}`;
    const destPath = path.resolve(weddingUploadsDir, filename);
    if (!destPath.startsWith(weddingUploadsDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(destPath, buffer);
    res.status(201).json({
      ok: true,
      url: `/uploads/wedding/${filename}`,
      mime: detected.mime,
      sizeBytes: buffer.length,
    });
  });

  // =========================================================================
  // 4. CUSTOMER INVITATIONS, ORDERS & PAYMENTS (RAZORPAY + MANUAL UPI)
  // =========================================================================

  function parseEvents(rawEvents: unknown): WeddingEvent[] {
    if (!Array.isArray(rawEvents)) return [];
    return rawEvents.slice(0, 20).map((ev: Record<string, unknown>, idx: number) => ({
      id: sanitizeString(ev?.id, 40) || `wevt-${crypto.randomUUID().slice(0, 6)}`,
      name: sanitizeString(ev?.name, 80) || 'Ceremony',
      date: sanitizeString(ev?.date, 20),
      time: sanitizeString(ev?.time, 30),
      venue: sanitizeString(ev?.venue, 160),
      description: sanitizeString(ev?.description, 320),
      dressCode: sanitizeString(ev?.dressCode, 100),
      imageUrl: sanitizeSafeUrl(ev?.imageUrl),
      icon: sanitizeString(ev?.icon, 40) || undefined,
      sortOrder: idx + 1,
    }));
  }

  function parseCustomPages(rawPages: unknown): WeddingCardPage[] | undefined {
    if (!Array.isArray(rawPages)) return undefined;
    const cleaned = rawPages
      .slice(0, 24)
      .map((item: unknown, idx: number): WeddingCardPage | null => {
        if (!item || typeof item !== 'object') return null;
        const p = item as Record<string, unknown>;
        const pageType: WeddingCardPageType = VALID_CARD_PAGE_TYPES.includes(
          p.type as WeddingCardPageType
        )
          ? (p.type as WeddingCardPageType)
          : 'custom';
        const borderStyle = VALID_CARD_BORDER_STYLES.includes(
          p.borderStyle as WeddingCardBorderStyle
        )
          ? (p.borderStyle as WeddingCardBorderStyle)
          : undefined;
        const paperTexture = VALID_CARD_PAPER_TEXTURES.includes(
          p.paperTexture as WeddingCardPaperTexture
        )
          ? (p.paperTexture as WeddingCardPaperTexture)
          : undefined;
        const motif: WeddingCardPage['motif'] =
          p.motif === 'none'
            ? 'none'
            : VALID_TRADITIONAL_MOTIFS.includes(p.motif as WeddingTraditionalMotif)
              ? (p.motif as WeddingTraditionalMotif)
              : undefined;
        const textEffect = VALID_TEXT_EFFECTS_3D.includes(p.textEffect as WeddingTextEffect3D)
          ? (p.textEffect as WeddingTextEffect3D)
          : undefined;
        const textFinish = VALID_TEXT_FINISHES.includes(p.textFinish as WeddingTextFinish)
          ? (p.textFinish as WeddingTextFinish)
          : undefined;
        const bgColor =
          typeof p.backgroundColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.backgroundColor.trim())
            ? p.backgroundColor.trim()
            : undefined;
        const textColor =
          typeof p.textColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.textColor.trim())
            ? p.textColor.trim()
            : undefined;
        const accentColor =
          typeof p.accentColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.accentColor.trim())
            ? p.accentColor.trim()
            : undefined;

        return {
          id: sanitizeString(p.id, 48) || `wpg-${idx + 1}-${crypto.randomUUID().slice(0, 4)}`,
          pageNumber: idx + 1,
          type: pageType,
          title: sanitizeString(p.title, 100) || `Page ${idx + 1}`,
          titleHi: sanitizeString(p.titleHi, 100) || undefined,
          heading: sanitizeString(p.heading, 160) || undefined,
          subtitle: sanitizeString(p.subtitle, 160) || undefined,
          body: sanitizeString(p.body, 1000) || undefined,
          footerNote: sanitizeString(p.footerNote, 200) || undefined,
          backgroundColor: bgColor,
          textColor,
          accentColor,
          paperTexture,
          borderStyle,
          motif,
          imageUrl: sanitizeSafeUrl(p.imageUrl) || undefined,
          fontFamilyHi: sanitizeString(p.fontFamilyHi, 120) || undefined,
          fontFamilyEn: sanitizeString(p.fontFamilyEn, 120) || undefined,
          textEffect,
          textFinish,
          enabled: p.enabled !== undefined ? Boolean(p.enabled) : true,
        };
      })
      .filter((p): p is WeddingCardPage => Boolean(p));

    return cleaned.length > 0 ? cleaned : undefined;
  }

  function parsePhotos(rawPhotos: unknown): WeddingPhoto[] {
    if (!Array.isArray(rawPhotos)) return [];
    return rawPhotos
      .slice(0, 25)
      .map((ph: Record<string, unknown>, idx: number) => ({
        id: sanitizeString(ph?.id, 40) || `wph-${crypto.randomUUID().slice(0, 6)}`,
        url: sanitizeSafeUrl(ph?.url),
        caption: sanitizeString(ph?.caption, 120),
        sortOrder: idx + 1,
      }))
      .filter((p) => Boolean(p.url));
  }

  function parseFamilyDetails(raw: unknown): WeddingFamilyDetails | undefined {
    if (!raw || typeof raw !== 'object') return undefined;
    const f = raw as Record<string, unknown>;
    const cleaned: WeddingFamilyDetails = {
      groomGrandparents: sanitizeString(f.groomGrandparents, 220),
      brideGrandparents: sanitizeString(f.brideGrandparents, 220),
      groomParents: sanitizeString(f.groomParents, 220),
      brideParents: sanitizeString(f.brideParents, 220),
      groomSiblings: sanitizeString(f.groomSiblings, 240),
      brideSiblings: sanitizeString(f.brideSiblings, 240),
      relativesVineet: sanitizeString(f.relativesVineet, 320),
      darshanabhilashi: sanitizeString(f.darshanabhilashi, 360),
      balAagrah: sanitizeString(f.balAagrah, 260),
      familyInviteLine: sanitizeString(f.familyInviteLine, 260),
      contactPersons: sanitizeString(f.contactPersons, 240),
    };
    const hasAny = Object.values(cleaned).some((val) => Boolean(val));
    return hasAny ? cleaned : undefined;
  }

  function parseStoryMilestones(raw: unknown): WeddingStoryMilestone[] | undefined {
    if (!Array.isArray(raw)) return undefined;
    const cleaned = raw
      .slice(0, 12)
      .map((item: Record<string, unknown>, idx: number): WeddingStoryMilestone => ({
        id: sanitizeString(item?.id, 40) || `wstory-${idx + 1}-${crypto.randomUUID().slice(0, 4)}`,
        year: sanitizeString(item?.year, 30),
        title: sanitizeString(item?.title, 100),
        titleHi: sanitizeString(item?.titleHi, 100) || undefined,
        description: sanitizeString(item?.description, 360),
        descriptionHi: sanitizeString(item?.descriptionHi, 360) || undefined,
        photoUrl: sanitizeSafeUrl(item?.photoUrl) || undefined,
      }))
      .filter((m) => Boolean(m.title || m.titleHi || m.description));
    return cleaned.length > 0 ? cleaned : undefined;
  }

  function clampNumber(raw: unknown, min: number, max: number, fallback: number): number {
    const n = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function parseTextStyle(raw: unknown): WeddingTextStyleConfig | undefined {
    if (!raw || typeof raw !== 'object') return undefined;
    const t = raw as Record<string, unknown>;
    const presetId: WeddingTextPresetId = VALID_TEXT_PRESET_IDS.includes(
      t.presetId as WeddingTextPresetId
    )
      ? (t.presetId as WeddingTextPresetId)
      : 'royal-gold-3d';
    const finish: WeddingTextFinish = VALID_TEXT_FINISHES.includes(t.finish as WeddingTextFinish)
      ? (t.finish as WeddingTextFinish)
      : 'gold_foil';
    const effect3d: WeddingTextEffect3D = VALID_TEXT_EFFECTS_3D.includes(
      t.effect3d as WeddingTextEffect3D
    )
      ? (t.effect3d as WeddingTextEffect3D)
      : 'extruded_3d';
    const animation: WeddingTextAnimation = VALID_TEXT_ANIMATIONS.includes(
      t.animation as WeddingTextAnimation
    )
      ? (t.animation as WeddingTextAnimation)
      : 'shimmer';
    const align: 'left' | 'center' | 'right' =
      t.align === 'left' || t.align === 'right' || t.align === 'center' ? t.align : 'center';

    return {
      presetId,
      fontFamilyEn: sanitizeString(t.fontFamilyEn, 120) || '"Playfair Display", Georgia, serif',
      fontFamilyHi: sanitizeString(t.fontFamilyHi, 120) || '"Rozha One", "Noto Serif Devanagari", serif',
      finish,
      effect3d,
      color: sanitizeHexColor(t.color, '#F6DF98'),
      gradientTo: sanitizeHexColor(t.gradientTo, '#C89B3C'),
      outlineColor: sanitizeHexColor(t.outlineColor, '#3A0A14'),
      glowColor: sanitizeHexColor(t.glowColor, '#F2C96B'),
      extrusionDepth: Math.round(clampNumber(t.extrusionDepth, 1, 5, 3)),
      shadowIntensity: Math.round(clampNumber(t.shadowIntensity, 0, 100, 68)),
      fontSizeScale: Number(clampNumber(t.fontSizeScale, 0.8, 1.35, 1).toFixed(2)),
      letterSpacingEm: Number(clampNumber(t.letterSpacingEm, -0.02, 0.2, 0.02).toFixed(3)),
      lineHeight: Number(clampNumber(t.lineHeight, 0.95, 1.6, 1.08).toFixed(2)),
      align,
      rotationDeg: Math.round(clampNumber(t.rotationDeg, -6, 6, 0)),
      opacity: Number(clampNumber(t.opacity, 0.65, 1, 1).toFixed(2)),
      animation,
    };
  }

  function parseTemplateMusicMap(
    raw: unknown
  ): Record<string, WeddingTemplateMusicSetting> | undefined {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
    const entries = Object.entries(raw as Record<string, unknown>).slice(0, 30);
    const result: Record<string, WeddingTemplateMusicSetting> = {};
    for (const [slug, val] of entries) {
      const cleanSlug = sanitizeString(slug, 64);
      if (!cleanSlug || !val || typeof val !== 'object') continue;
      const m = val as Record<string, unknown>;
      result[cleanSlug] = {
        enabled: m.enabled !== undefined ? Boolean(m.enabled) : true,
        trackId: sanitizeString(m.trackId, 80),
        customMusicUrl: sanitizeSafeUrl(m.customMusicUrl) || undefined,
        customMusicTitle: sanitizeString(m.customMusicTitle, 100) || undefined,
        volume: Number(clampNumber(m.volume, 0, 1, 0.65).toFixed(2)),
        startAtSec: Math.round(clampNumber(m.startAtSec, 0, 300, 0)),
        startMode: VALID_MUSIC_START_MODES.includes(m.startMode as WeddingMusicStartMode)
          ? (m.startMode as WeddingMusicStartMode)
          : 'on_envelope_open',
        durationSec: Math.round(clampNumber(m.durationSec, 0, 600, 0)),
      };
    }
    return Object.keys(result).length > 0 ? result : undefined;
  }

  // Server-side AI Traditional Hindi Wedding Content Generator (@google/genai)
  app.post('/api/wedding/ai/hindi-content', async (req, res) => {
    const ip = getClientIp(req);
    if (!checkPublicRateLimit(`ai-hindi:${ip}`, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many Hindi wording generations. Please wait a few minutes.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Hindi AI wording generator is not configured on this server (missing GEMINI_API_KEY).',
      });
      return;
    }

    const b = req.body || {};
    const styleKey: WeddingHindiWritingStyle = VALID_HINDI_WRITING_STYLES.includes(b.style)
      ? b.style
      : 'paramparik';
    const styleMeta = HINDI_WRITING_STYLES.find((s) => s.id === styleKey) || HINDI_WRITING_STYLES[0];
    const groomName = sanitizeString(b.groomName, 80) || 'चि. राघव';
    const brideName = sanitizeString(b.brideName, 80) || 'आयु. वैष्णवी';
    const groomParents = sanitizeString(b.groomParents, 180) || 'शर्मा परिवार';
    const brideParents = sanitizeString(b.brideParents, 180) || 'वर्मा परिवार';
    const weddingDate = sanitizeString(b.weddingDate, 40) || '';
    const weddingVenue = sanitizeString(b.weddingVenue, 200) || '';
    const venueCity = sanitizeString(b.venueCity, 120) || 'उज्जैन';
    const category = sanitizeString(b.category, 30) || 'hindu';

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const prompt = [
        'You are an expert traditional Indian wedding invitation writer (विवाह पत्रिका लेखक) crafting authentic, dignified, culturally respectful Hindi wedding invitation wording.',
        `Writing Style requested: ${styleMeta.labelHi} (${styleMeta.labelEn}) — ${styleMeta.descriptionHi}`,
        `Tradition/Category: ${category}`,
        `Groom: ${groomName}`,
        `Bride: ${brideName}`,
        `Groom Family: ${groomParents}`,
        `Bride Family: ${brideParents}`,
        weddingDate ? `Wedding Date: ${weddingDate}` : '',
        weddingVenue ? `Venue: ${weddingVenue}` : '',
        venueCity ? `City: ${venueCity}` : '',
        '',
        'Write original, heartfelt Hindi (Devanagari script) invitation wording suitable for an Indian Vivah Patrika booklet. Keep every field concise, respectful, grammatically accurate in Devanagari, and ready for the customer to edit.',
        'Include an authentic short English translation in invitationMessageEn for bilingual guests.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ganeshVandana: {
                type: Type.STRING,
                description: 'Sacred 2-line Hindi/Sanskrit opening shloka or Ganesh Vandana blessing.',
              },
              weddingTitle: {
                type: Type.STRING,
                description: 'Short Hindi invitation cover heading (e.g. शुभ विवाह पत्रिका · वर संग वधू).',
              },
              guestAddressLine: {
                type: Type.STRING,
                description: 'Traditional Hindi guest salutation line like श्रीमान ________________ जी एवं परिवार.',
              },
              invitationMessageHi: {
                type: Type.STRING,
                description: 'Warm 2-3 sentence Hindi invitation wording matching the chosen style.',
              },
              invitationMessageEn: {
                type: Type.STRING,
                description: 'Graceful 2-sentence English counterpart for bilingual invitations.',
              },
              familyMessage: {
                type: Type.STRING,
                description: 'Family invitation welcome paragraph in Hindi mentioning both families warmly.',
              },
              balAagrah: {
                type: Type.STRING,
                description: 'Affectionate traditional Indian kids invitation line (बाल आग्रह) in Hindi.',
              },
              closingBlessing: {
                type: Type.STRING,
                description: 'Warm closing Hindi blessing and gratitude note (समापन आशीर्वाद).',
              },
            },
            required: [
              'ganeshVandana',
              'weddingTitle',
              'guestAddressLine',
              'invitationMessageHi',
              'invitationMessageEn',
              'familyMessage',
              'balAagrah',
              'closingBlessing',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'The Hindi content generator returned an empty response. Please retry.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      res.json({
        ok: true,
        style: styleKey,
        content: {
          ganeshVandana: sanitizeString(parsed.ganeshVandana, 360),
          weddingTitle: sanitizeString(parsed.weddingTitle, 140),
          guestAddressLine: sanitizeString(parsed.guestAddressLine, 160),
          invitationMessageHi: sanitizeString(parsed.invitationMessageHi, 450),
          invitationMessageEn: sanitizeString(parsed.invitationMessageEn, 450),
          familyMessage: sanitizeString(parsed.familyMessage, 600),
          balAagrah: sanitizeString(parsed.balAagrah, 260),
          closingBlessing: sanitizeString(parsed.closingBlessing, 360),
        },
      });
    } catch (err) {
      console.error('[Wedding Hindi AI Error]', err);
      res.status(502).json({
        error: 'Unable to generate Hindi invitation wording right now. Please try again shortly.',
      });
    }
  });

  app.post('/api/wedding/invitations', requireCustomerAuth, (req: CustomerAuthedRequest, res) => {
    const b = req.body || {};
    const db = getDb();
    const wedding = ensureWeddingStore(db);

    const template =
      wedding.templates.find((t) => t.id === b.templateId || t.slug === b.templateSlug) ||
      wedding.templates[0];
    const pkg =
      wedding.packages.find((p) => p.id === b.packageId || p.slug === b.packageId) ||
      wedding.packages[1] ||
      wedding.packages[0];

    const groomName = sanitizeString(b.groomName, 80);
    const brideName = sanitizeString(b.brideName, 80);
    if (!groomName || !brideName) {
      res.status(400).json({ error: 'Groom Name and Bride Name are required.' });
      return;
    }

    const existingSlugs = new Set(wedding.invitations.map((i) => i.slug.toLowerCase()));
    const requestedSlug = normalizeCustomSlug(b.slug);
    let slug = '';
    if (requestedSlug.length >= 3) {
      if (existingSlugs.has(requestedSlug)) {
        res.status(409).json({
          error: `The personalized URL /w/${requestedSlug} is already taken. Please try another.`,
        });
        return;
      }
      slug = requestedSlug;
    } else {
      slug = slugifyCouple(groomName, brideName, existingSlugs);
    }
    const now = new Date().toISOString();

    const rsvpQuestions = Array.isArray(b.rsvpQuestions)
      ? b.rsvpQuestions.map((q: unknown) => sanitizeString(q, 140)).filter(Boolean).slice(0, 4)
      : [];

    const inv: WeddingInvitation = {
      id: `winv-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      userId: req.weddingUserId!,
      templateId: template.id,
      templateSlug: template.slug,
      packageId: pkg.id,
      category: template.category,
      status: 'draft',
      weddingTitle: sanitizeString(b.weddingTitle, 140),
      groomName,
      brideName,
      groomPhoto: sanitizeSafeUrl(b.groomPhoto),
      bridePhoto: sanitizeSafeUrl(b.bridePhoto),
      couplePhoto: sanitizeSafeUrl(b.couplePhoto) || template.thumbnailUrl,
      secondaryPhoto: sanitizeSafeUrl(b.secondaryPhoto),
      groomParents: sanitizeString(b.groomParents, 180),
      brideParents: sanitizeString(b.brideParents, 180),
      familyMessage: sanitizeString(b.familyMessage, 600),
      familyDetails: parseFamilyDetails(b.familyDetails),
      bookletMode:
        b.bookletMode !== undefined
          ? Boolean(b.bookletMode)
          : Boolean(template.defaultBookletMode),
      traditionalMotif: VALID_TRADITIONAL_MOTIFS.includes(b.traditionalMotif)
        ? b.traditionalMotif
        : template.defaultMotif,
      ganeshVandana: sanitizeString(b.ganeshVandana, 400),
      closingBlessing: sanitizeString(b.closingBlessing, 400),
      guestAddressLine: sanitizeString(b.guestAddressLine, 160),
      hindiWritingStyle: VALID_HINDI_WRITING_STYLES.includes(b.hindiWritingStyle)
        ? b.hindiWritingStyle
        : undefined,
      weddingDate: sanitizeString(b.weddingDate, 20),
      weddingTime: sanitizeString(b.weddingTime, 30),
      weddingVenue: sanitizeString(b.weddingVenue, 220),
      venueCity: sanitizeString(b.venueCity, 120),
      googleMapsLink: sanitizeSafeUrl(b.googleMapsLink),
      venueDirections: sanitizeString(b.venueDirections, 320),
      events: parseEvents(b.events),
      galleryPhotos: parsePhotos(b.galleryPhotos),
      storyMilestones: parseStoryMilestones(b.storyMilestones),
      showGaneshVandana: b.showGaneshVandana !== undefined ? Boolean(b.showGaneshVandana) : true,
      language: VALID_LANGUAGES.includes(b.language) ? b.language : template.defaultLanguage,
      bilingualEnabled: Boolean(b.bilingualEnabled),
      invitationMessageEn: sanitizeString(b.invitationMessageEn, 450),
      invitationMessageHi: sanitizeString(b.invitationMessageHi, 450),
      greetingStyle: VALID_GREETING_STYLES.includes(b.greetingStyle)
        ? b.greetingStyle
        : b.language === 'Hindi'
          ? 'royal_hindi'
          : 'warm_english',
      themeColor: sanitizeHexColor(b.themeColor, template.primaryColor),
      typographyStyle: VALID_TYPOGRAPHIES.includes(b.typographyStyle) ? b.typographyStyle : 'editorial',
      backgroundStyle: VALID_BACKGROUNDS.includes(b.backgroundStyle) ? b.backgroundStyle : 'silk',
      openingStyle: VALID_OPENINGS.includes(b.openingStyle)
        ? b.openingStyle
        : template.defaultOpening || 'envelope',
      musicEnabled: b.musicEnabled !== undefined ? Boolean(b.musicEnabled) : true,
      musicTrack: sanitizeString(b.musicTrack, 80),
      musicUrl: sanitizeSafeUrl(b.musicUrl) || undefined,
      musicCustomTitle: sanitizeString(b.musicCustomTitle, 100) || undefined,
      musicVolume: Number(clampNumber(b.musicVolume, 0, 1, 0.65).toFixed(2)),
      musicStartSec: Math.round(clampNumber(b.musicStartSec, 0, 300, 0)),
      musicStartMode: VALID_MUSIC_START_MODES.includes(b.musicStartMode)
        ? b.musicStartMode
        : 'on_envelope_open',
      musicDurationSec: Math.round(clampNumber(b.musicDurationSec, 0, 600, 0)),
      templateMusicMap: parseTemplateMusicMap(b.templateMusicMap),
      textStyle: parseTextStyle(b.textStyle),
      defaultDisplayMode: VALID_DISPLAY_MODES.includes(b.defaultDisplayMode)
        ? b.defaultDisplayMode
        : 'digital',
      customPages: parseCustomPages(b.customPages),
      cardBorderStyle: VALID_CARD_BORDER_STYLES.includes(b.cardBorderStyle)
        ? b.cardBorderStyle
        : undefined,
      cardPaperTexture: VALID_CARD_PAPER_TEXTURES.includes(b.cardPaperTexture)
        ? b.cardPaperTexture
        : undefined,
      hindiHeadingPreset: VALID_HINDI_HEADING_PRESETS.includes(b.hindiHeadingPreset)
        ? b.hindiHeadingPreset
        : undefined,
      customMessage: sanitizeString(b.customMessage, 400),
      whatsappNumber: sanitizeString(b.whatsappNumber, 24),
      rsvpEnabled: b.rsvpEnabled !== undefined ? Boolean(b.rsvpEnabled) : pkg.allowRsvp,
      rsvpQuestions,
      guestWishesEnabled:
        b.guestWishesEnabled !== undefined ? Boolean(b.guestWishesEnabled) : pkg.allowGuestWishes,
      viewCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    wedding.invitations.unshift(inv);
    saveDb(db);
    res.status(201).json({ ok: true, invitation: inv });
  });

  app.put('/api/wedding/invitations/:id', requireCustomerAuth, (req: CustomerAuthedRequest, res) => {
    const db = getDb();
    const wedding = ensureWeddingStore(db);
    const idx = wedding.invitations.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Invitation not found.' });
      return;
    }
    const existing = wedding.invitations[idx];
    if (existing.userId !== req.weddingUserId) {
      res.status(403).json({ error: 'You do not have permission to edit this invitation.' });
      return;
    }

    const b = req.body || {};
    const tpl =
      wedding.templates.find((t) => t.id === b.templateId || t.slug === b.templateSlug) ||
      wedding.templates.find((t) => t.id === existing.templateId) ||
      wedding.templates[0];
    const pkg =
      wedding.packages.find((p) => p.id === b.packageId) ||
      wedding.packages.find((p) => p.id === existing.packageId) ||
      wedding.packages[0];

    let nextSlug = existing.slug;
    if (b.slug !== undefined) {
      const candidate = normalizeCustomSlug(b.slug);
      if (candidate.length >= 3 && candidate !== existing.slug.toLowerCase()) {
        const collision = wedding.invitations.some(
          (i) => i.id !== existing.id && i.slug.toLowerCase() === candidate
        );
        if (collision) {
          res.status(409).json({
            error: `The personalized URL /w/${candidate} is already in use. Please choose another.`,
          });
          return;
        }
        nextSlug = candidate;
      }
    }

    const updated: WeddingInvitation = {
      ...existing,
      slug: nextSlug,
      templateId: tpl.id,
      templateSlug: tpl.slug,
      category: tpl.category,
      packageId: pkg.id,
      weddingTitle:
        b.weddingTitle !== undefined ? sanitizeString(b.weddingTitle, 140) : existing.weddingTitle,
      groomName: b.groomName !== undefined ? sanitizeString(b.groomName, 80) || existing.groomName : existing.groomName,
      brideName: b.brideName !== undefined ? sanitizeString(b.brideName, 80) || existing.brideName : existing.brideName,
      groomPhoto: b.groomPhoto !== undefined ? sanitizeSafeUrl(b.groomPhoto) : existing.groomPhoto,
      bridePhoto: b.bridePhoto !== undefined ? sanitizeSafeUrl(b.bridePhoto) : existing.bridePhoto,
      couplePhoto: b.couplePhoto !== undefined ? sanitizeSafeUrl(b.couplePhoto) : existing.couplePhoto,
      secondaryPhoto:
        b.secondaryPhoto !== undefined ? sanitizeSafeUrl(b.secondaryPhoto) : existing.secondaryPhoto,
      groomParents: b.groomParents !== undefined ? sanitizeString(b.groomParents, 180) : existing.groomParents,
      brideParents: b.brideParents !== undefined ? sanitizeString(b.brideParents, 180) : existing.brideParents,
      familyMessage: b.familyMessage !== undefined ? sanitizeString(b.familyMessage, 600) : existing.familyMessage,
      familyDetails:
        b.familyDetails !== undefined ? parseFamilyDetails(b.familyDetails) : existing.familyDetails,
      bookletMode:
        b.bookletMode !== undefined ? Boolean(b.bookletMode) : existing.bookletMode,
      traditionalMotif:
        b.traditionalMotif !== undefined && VALID_TRADITIONAL_MOTIFS.includes(b.traditionalMotif)
          ? b.traditionalMotif
          : existing.traditionalMotif,
      ganeshVandana:
        b.ganeshVandana !== undefined ? sanitizeString(b.ganeshVandana, 400) : existing.ganeshVandana,
      closingBlessing:
        b.closingBlessing !== undefined ? sanitizeString(b.closingBlessing, 400) : existing.closingBlessing,
      guestAddressLine:
        b.guestAddressLine !== undefined ? sanitizeString(b.guestAddressLine, 160) : existing.guestAddressLine,
      hindiWritingStyle:
        b.hindiWritingStyle !== undefined && VALID_HINDI_WRITING_STYLES.includes(b.hindiWritingStyle)
          ? b.hindiWritingStyle
          : existing.hindiWritingStyle,
      weddingDate: b.weddingDate !== undefined ? sanitizeString(b.weddingDate, 20) : existing.weddingDate,
      weddingTime: b.weddingTime !== undefined ? sanitizeString(b.weddingTime, 30) : existing.weddingTime,
      weddingVenue: b.weddingVenue !== undefined ? sanitizeString(b.weddingVenue, 220) : existing.weddingVenue,
      venueCity: b.venueCity !== undefined ? sanitizeString(b.venueCity, 120) : existing.venueCity,
      googleMapsLink: b.googleMapsLink !== undefined ? sanitizeSafeUrl(b.googleMapsLink) : existing.googleMapsLink,
      venueDirections:
        b.venueDirections !== undefined ? sanitizeString(b.venueDirections, 320) : existing.venueDirections,
      events: b.events !== undefined ? parseEvents(b.events) : existing.events,
      galleryPhotos: b.galleryPhotos !== undefined ? parsePhotos(b.galleryPhotos) : existing.galleryPhotos,
      storyMilestones:
        b.storyMilestones !== undefined
          ? parseStoryMilestones(b.storyMilestones)
          : existing.storyMilestones,
      showGaneshVandana:
        b.showGaneshVandana !== undefined
          ? Boolean(b.showGaneshVandana)
          : existing.showGaneshVandana,
      language: VALID_LANGUAGES.includes(b.language) ? b.language : existing.language,
      bilingualEnabled:
        b.bilingualEnabled !== undefined ? Boolean(b.bilingualEnabled) : existing.bilingualEnabled,
      invitationMessageEn:
        b.invitationMessageEn !== undefined
          ? sanitizeString(b.invitationMessageEn, 450)
          : existing.invitationMessageEn,
      invitationMessageHi:
        b.invitationMessageHi !== undefined
          ? sanitizeString(b.invitationMessageHi, 450)
          : existing.invitationMessageHi,
      greetingStyle: VALID_GREETING_STYLES.includes(b.greetingStyle)
        ? b.greetingStyle
        : existing.greetingStyle,
      themeColor: b.themeColor !== undefined ? sanitizeHexColor(b.themeColor, existing.themeColor) : existing.themeColor,
      typographyStyle: VALID_TYPOGRAPHIES.includes(b.typographyStyle)
        ? b.typographyStyle
        : existing.typographyStyle || 'editorial',
      backgroundStyle: VALID_BACKGROUNDS.includes(b.backgroundStyle)
        ? b.backgroundStyle
        : existing.backgroundStyle || 'silk',
      openingStyle: VALID_OPENINGS.includes(b.openingStyle)
        ? b.openingStyle
        : existing.openingStyle || tpl.defaultOpening || 'envelope',
      musicEnabled: b.musicEnabled !== undefined ? Boolean(b.musicEnabled) : existing.musicEnabled,
      musicTrack: b.musicTrack !== undefined ? sanitizeString(b.musicTrack, 80) : existing.musicTrack,
      musicUrl:
        b.musicUrl !== undefined ? sanitizeSafeUrl(b.musicUrl) || undefined : existing.musicUrl,
      musicCustomTitle:
        b.musicCustomTitle !== undefined
          ? sanitizeString(b.musicCustomTitle, 100) || undefined
          : existing.musicCustomTitle,
      musicVolume:
        b.musicVolume !== undefined
          ? Number(clampNumber(b.musicVolume, 0, 1, 0.65).toFixed(2))
          : existing.musicVolume ?? 0.65,
      musicStartSec:
        b.musicStartSec !== undefined
          ? Math.round(clampNumber(b.musicStartSec, 0, 300, 0))
          : existing.musicStartSec ?? 0,
      musicStartMode:
        b.musicStartMode !== undefined && VALID_MUSIC_START_MODES.includes(b.musicStartMode)
          ? b.musicStartMode
          : existing.musicStartMode || 'on_envelope_open',
      musicDurationSec:
        b.musicDurationSec !== undefined
          ? Math.round(clampNumber(b.musicDurationSec, 0, 600, 0))
          : existing.musicDurationSec ?? 0,
      templateMusicMap:
        b.templateMusicMap !== undefined
          ? parseTemplateMusicMap(b.templateMusicMap)
          : existing.templateMusicMap,
      textStyle: b.textStyle !== undefined ? parseTextStyle(b.textStyle) : existing.textStyle,
      defaultDisplayMode:
        b.defaultDisplayMode !== undefined && VALID_DISPLAY_MODES.includes(b.defaultDisplayMode)
          ? b.defaultDisplayMode
          : existing.defaultDisplayMode,
      customPages:
        b.customPages !== undefined ? parseCustomPages(b.customPages) : existing.customPages,
      cardBorderStyle:
        b.cardBorderStyle !== undefined && VALID_CARD_BORDER_STYLES.includes(b.cardBorderStyle)
          ? b.cardBorderStyle
          : existing.cardBorderStyle,
      cardPaperTexture:
        b.cardPaperTexture !== undefined && VALID_CARD_PAPER_TEXTURES.includes(b.cardPaperTexture)
          ? b.cardPaperTexture
          : existing.cardPaperTexture,
      hindiHeadingPreset:
        b.hindiHeadingPreset !== undefined &&
        VALID_HINDI_HEADING_PRESETS.includes(b.hindiHeadingPreset)
          ? b.hindiHeadingPreset
          : existing.hindiHeadingPreset,
      customMessage: b.customMessage !== undefined ? sanitizeString(b.customMessage, 400) : existing.customMessage,
      whatsappNumber: b.whatsappNumber !== undefined ? sanitizeString(b.whatsappNumber, 24) : existing.whatsappNumber,
      rsvpEnabled: b.rsvpEnabled !== undefined ? Boolean(b.rsvpEnabled) : existing.rsvpEnabled,
      rsvpQuestions: Array.isArray(b.rsvpQuestions)
        ? b.rsvpQuestions.map((q: unknown) => sanitizeString(q, 140)).filter(Boolean).slice(0, 4)
        : existing.rsvpQuestions,
      guestWishesEnabled:
        b.guestWishesEnabled !== undefined ? Boolean(b.guestWishesEnabled) : existing.guestWishesEnabled,
      updatedAt: new Date().toISOString(),
    };

    wedding.invitations[idx] = updated;
    // Sync linked orders slug if slug changed
    if (nextSlug !== existing.slug) {
      wedding.orders.forEach((o) => {
        if (o.invitationId === existing.id) {
          o.invitationSlug = nextSlug;
        }
      });
    }
    saveDb(db);
    res.json({ ok: true, invitation: updated });
  });

  app.post('/api/wedding/orders', requireCustomerAuth, (req: CustomerAuthedRequest, res) => {
    const b = req.body || {};
    const db = getDb();
    const wedding = ensureWeddingStore(db);
    const user = wedding.users.find((u) => u.id === req.weddingUserId);
    if (!user) {
      res.status(401).json({ error: 'Customer account not found.' });
      return;
    }

    const inv = wedding.invitations.find(
      (i) => i.id === b.invitationId && i.userId === req.weddingUserId
    );
    if (!inv) {
      res.status(404).json({ error: 'Save your invitation draft before placing an order.' });
      return;
    }

    const pkg = wedding.packages.find((p) => p.id === (b.packageId || inv.packageId) && p.active);
    if (!pkg) {
      res.status(400).json({ error: 'Selected package is unavailable.' });
      return;
    }

    // Server-authoritative add-on calculation
    const requestedAddonIds: string[] = Array.isArray(b.addonIds)
      ? Array.from(new Set(b.addonIds.map((x: unknown) => sanitizeString(x, 60)).filter(Boolean)))
      : [];
    const activeAddons = (wedding.addons || []).filter((a) => a.active);
    const selectedAddons: WeddingOrderAddonItem[] = requestedAddonIds
      .map((aid) => activeAddons.find((a) => a.id === aid || a.slug === aid))
      .filter((a): a is WeddingAddon => Boolean(a))
      .map((a) => ({ id: a.id, name: a.name, priceInr: a.priceInr }));

    const addonsTotalInr = selectedAddons.reduce((sum, a) => sum + a.priceInr, 0);
    const extendedHostingAddon = selectedAddons.some((a) => a.id === 'wadd-extended-hosting');
    const totalDurationDays = pkg.durationDays + (extendedHostingAddon ? 180 : 0);
    const subtotalInr = pkg.priceInr + addonsTotalInr;

    // Server-authoritative coupon validation
    let couponCode = '';
    let discountInr = 0;
    if (b.couponCode) {
      const evalRes = evaluateCoupon(wedding.coupons || [], b.couponCode, subtotalInr);
      if (!evalRes.valid || !evalRes.coupon) {
        res.status(400).json({ error: evalRes.message });
        return;
      }
      couponCode = evalRes.coupon.code;
      discountInr = evalRes.discountInr;
      evalRes.coupon.usageCount = (evalRes.coupon.usageCount || 0) + 1;
    }

    const finalAmountInr = Math.max(0, subtotalInr - discountInr);

    const tpl =
      wedding.templates.find((t) => t.id === inv.templateId) || wedding.templates[0];
    const gateway: WeddingPaymentGateway =
      b.paymentGateway === 'razorpay' ? 'razorpay' : 'manual_upi';

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
    const orderNumber = `HKW-${dateStamp}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    inv.packageId = pkg.id;
    inv.status = 'pending_review';
    inv.updatedAt = now.toISOString();

    const order: WeddingOrder = {
      id: `word-${crypto.randomUUID().slice(0, 8)}`,
      orderNumber,
      userId: user.id,
      customerName: user.fullName,
      customerPhone: user.phone,
      customerEmail: user.email,
      invitationId: inv.id,
      invitationSlug: inv.slug,
      templateId: tpl.id,
      templateName: tpl.name,
      packageId: pkg.id,
      packageName: pkg.name,
      durationDays: totalDurationDays,
      addonIds: selectedAddons.map((a) => a.id),
      addons: selectedAddons,
      subtotalInr,
      couponCode: couponCode || undefined,
      discountInr: discountInr || undefined,
      amountInr: finalAmountInr, // Always server-authoritative package + add-ons - coupon
      paymentGateway: gateway,
      paymentStatus: 'unpaid',
      orderStatus: 'awaiting_payment',
      adminNotes: '',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    wedding.orders.unshift(order);
    addNotification(
      'quote',
      `New Wedding Invite Order ${orderNumber}`,
      `${user.fullName} ordered ${pkg.name} (${tpl.name}) for ₹${finalAmountInr}.`
    );
    saveDb(db);
    res.status(201).json({ ok: true, order, invitation: inv });
  });

  // Server-side Razorpay Order Initiation (only when env keys exist)
  app.post(
    '/api/wedding/orders/:id/razorpay-initiate',
    requireCustomerAuth,
    async (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const order = wedding.orders.find(
        (o) => o.id === req.params.id && o.userId === req.weddingUserId
      );
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const keyId = (process.env.RAZORPAY_KEY_ID || wedding.settings.razorpayKeyId || '').trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
      if (!wedding.settings.razorpayEnabled || !keyId || !keySecret) {
        res.status(503).json({
          error: 'Razorpay is not currently configured on the server. Please use the Manual UPI QR option.',
        });
        return;
      }

      try {
        const authBasic = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authBasic}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(order.amountInr * 100),
            currency: 'INR',
            receipt: order.orderNumber,
            notes: {
              orderId: order.id,
              invitationSlug: order.invitationSlug,
            },
          }),
        });
        const rzpJson = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
        if (!rzpRes.ok || !rzpJson.id) {
          res.status(502).json({
            error: rzpJson?.error?.description || 'Unable to initiate Razorpay checkout order.',
          });
          return;
        }

        const payment: WeddingPayment = {
          id: `wpay-${crypto.randomUUID().slice(0, 8)}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          userId: req.weddingUserId!,
          gateway: 'razorpay',
          amountInr: order.amountInr,
          currency: 'INR',
          transactionId: rzpJson.id,
          razorpayOrderId: rzpJson.id,
          status: 'unpaid',
          notes: 'Razorpay order initiated',
          createdAt: new Date().toISOString(),
        };
        wedding.payments.unshift(payment);
        saveDb(db);

        res.json({
          ok: true,
          keyId,
          razorpayOrderId: rzpJson.id,
          amountPaise: Math.round(order.amountInr * 100),
          currency: 'INR',
          orderNumber: order.orderNumber,
        });
      } catch {
        res.status(502).json({ error: 'Could not reach Razorpay API. Please use Manual UPI QR.' });
      }
    }
  );

  // Server-side Razorpay HMAC-SHA256 Signature Verification
  app.post(
    '/api/wedding/orders/:id/razorpay-verify',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const order = wedding.orders.find(
        (o) => o.id === req.params.id && o.userId === req.weddingUserId
      );
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
      if (!keySecret) {
        res.status(503).json({ error: 'Razorpay verification secret is not configured.' });
        return;
      }

      const b = req.body || {};
      const razorpayOrderId = sanitizeString(b.razorpay_order_id, 120);
      const razorpayPaymentId = sanitizeString(b.razorpay_payment_id, 120);
      const razorpaySignature = sanitizeString(b.razorpay_signature, 200);
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400).json({ error: 'Incomplete Razorpay payment verification payload.' });
        return;
      }

      const expectedSig = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      const a = Buffer.from(expectedSig, 'utf8');
      const c = Buffer.from(razorpaySignature, 'utf8');
      if (a.length !== c.length || !crypto.timingSafeEqual(a, c)) {
        res.status(400).json({ error: 'Payment signature verification failed.' });
        return;
      }

      const now = new Date().toISOString();
      order.paymentStatus = 'paid';
      order.orderStatus = wedding.settings.autoPublishOnVerifiedPayment ? 'published' : 'paid';
      order.updatedAt = now;

      let payRecord = wedding.payments.find(
        (p) => p.orderId === order.id && p.razorpayOrderId === razorpayOrderId
      );
      if (payRecord) {
        payRecord.razorpayPaymentId = razorpayPaymentId;
        payRecord.transactionId = razorpayPaymentId;
        payRecord.status = 'paid';
        payRecord.verifiedAt = now;
        payRecord.notes = 'Verified via server HMAC-SHA256 signature';
      } else {
        payRecord = {
          id: `wpay-${crypto.randomUUID().slice(0, 8)}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          userId: req.weddingUserId!,
          gateway: 'razorpay',
          amountInr: order.amountInr,
          currency: 'INR',
          transactionId: razorpayPaymentId,
          razorpayOrderId,
          razorpayPaymentId,
          status: 'paid',
          verifiedAt: now,
          notes: 'Verified via server HMAC-SHA256 signature',
          createdAt: now,
        };
        wedding.payments.unshift(payRecord);
      }

      if (wedding.settings.autoPublishOnVerifiedPayment) {
        const inv = wedding.invitations.find((i) => i.id === order.invitationId);
        if (inv) {
          const expIso = new Date(Date.now() + order.durationDays * 86400000).toISOString();
          inv.status = 'published';
          inv.publishedAt = now;
          inv.expiresAt = expIso;
          order.expiresAt = expIso;
        }
      }

      saveDb(db);
      res.json({ ok: true, order, payment: payRecord });
    }
  );

  // Manual UPI QR Payment Reference Submission (Awaiting Admin Verification — NEVER auto-marked paid)
  app.post(
    '/api/wedding/orders/:id/manual-upi',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const order = wedding.orders.find(
        (o) => o.id === req.params.id && o.userId === req.weddingUserId
      );
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }

      const b = req.body || {};
      const utr = sanitizeString(b.utrNumber, 40).replace(/[^a-zA-Z0-9_-]/g, '');
      const notes = sanitizeString(b.notes, 200);
      if (utr.length < 6) {
        res.status(400).json({ error: 'Please enter a valid UPI Transaction ID / UTR number (min 6 characters).' });
        return;
      }

      const now = new Date().toISOString();
      order.paymentGateway = 'manual_upi';
      order.paymentStatus = 'awaiting_verification';
      order.orderStatus = 'pending';
      order.updatedAt = now;

      const payment: WeddingPayment = {
        id: `wpay-${crypto.randomUUID().slice(0, 8)}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        userId: req.weddingUserId!,
        gateway: 'manual_upi',
        amountInr: order.amountInr,
        currency: 'INR',
        transactionId: utr,
        upiUtrNumber: utr,
        status: 'awaiting_verification',
        notes: notes || 'Customer submitted Manual UPI QR reference',
        createdAt: now,
      };
      wedding.payments.unshift(payment);
      addNotification(
        'enquiry',
        `UPI Payment Submitted (${order.orderNumber})`,
        `UTR ${utr} for ₹${order.amountInr} awaiting admin verification.`
      );
      saveDb(db);
      res.status(201).json({ ok: true, order, payment });
    }
  );

  // =========================================================================
  // 4B. PERSONALIZED GUEST INVITATION & REMINDER ROUTES (CUSTOMER AUTH)
  // =========================================================================

  function resolveOwnedInvitationForGuestFeature(
    wedding: WeddingDatabase,
    invitationId: string,
    userId: string
  ):
    | { ok: true; inv: WeddingInvitation; pkg: WeddingPackage | null; eligibility: { eligible: boolean; remindersEnabled: boolean; reason?: string } }
    | { ok: false; status: number; error: string } {
    const inv = wedding.invitations.find((i) => i.id === invitationId);
    if (!inv) return { ok: false, status: 404, error: 'Invitation not found.' };
    if (inv.userId !== userId) {
      return { ok: false, status: 403, error: 'You do not have permission to manage guests for this invitation.' };
    }
    const pkg = wedding.packages.find((p) => p.id === inv.packageId) || null;
    const eligibility = isPackageEligibleForPersonalizedGuests(wedding, pkg);
    return { ok: true, inv, pkg, eligibility };
  }

  function enrichGuestWithToken(wedding: WeddingDatabase, guest: WeddingGuest) {
    const activeToken = (wedding.guestTokens || []).find(
      (t) => t.guestId === guest.id && !t.revoked
    );
    const linkedRsvp = wedding.rsvps.find((r) => r.guestId === guest.id) || null;
    const pendingReminders = (wedding.reminders || [])
      .filter((r) => r.guestId === guest.id && r.status === 'pending')
      .sort((a, b) => `${a.reminderDate} ${a.reminderTime}`.localeCompare(`${b.reminderDate} ${b.reminderTime}`));
    return {
      ...guest,
      token: activeToken?.token || null,
      tokenRevoked: !activeToken,
      openCount: activeToken?.openCount || 0,
      lastOpenedAt: activeToken?.lastOpenedAt || null,
      linkedRsvp,
      nextReminderDate: pendingReminders[0]?.reminderDate || guest.reminderDate || null,
      pendingRemindersCount: pendingReminders.length,
    };
  }

  // List guests & reminders for an owned invitation
  app.get(
    '/api/wedding/invitations/:invitationId/guests',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const resolved = resolveOwnedInvitationForGuestFeature(
        wedding,
        sanitizeString(req.params.invitationId, 60),
        req.weddingUserId!
      );
      if (!resolved.ok) {
        res.status(resolved.status).json({ error: resolved.error });
        return;
      }

      const invGuests = (wedding.guests || [])
        .filter((g) => g.invitationId === resolved.inv.id && g.userId === req.weddingUserId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((g) => enrichGuestWithToken(wedding, g));

      const invReminders = (wedding.reminders || [])
        .filter((r) => r.invitationId === resolved.inv.id && r.userId === req.weddingUserId)
        .sort((a, b) => `${a.reminderDate} ${a.reminderTime}`.localeCompare(`${b.reminderDate} ${b.reminderTime}`));

      res.json({
        invitation: resolved.inv,
        pkg: resolved.pkg,
        eligibility: resolved.eligibility,
        guestConfig: wedding.settings.guestManagement || INITIAL_WEDDING_GUEST_CONFIG,
        guests: invGuests,
        reminders: invReminders,
      });
    }
  );

  // Add single guest + generate secure opaque token
  app.post(
    '/api/wedding/invitations/:invitationId/guests',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const resolved = resolveOwnedInvitationForGuestFeature(
        wedding,
        sanitizeString(req.params.invitationId, 60),
        req.weddingUserId!
      );
      if (!resolved.ok) {
        res.status(resolved.status).json({ error: resolved.error });
        return;
      }
      if (!resolved.eligibility.eligible) {
        res.status(403).json({ error: resolved.eligibility.reason || 'Package upgrade required.' });
        return;
      }

      const b = req.body || {};
      const guestName = sanitizeString(b.guestName, 120);
      if (guestName.length < 2) {
        res.status(400).json({ error: 'Please enter the guest name (minimum 2 characters).' });
        return;
      }
      const phoneCheck = normalizeIndianPhone(sanitizeString(b.whatsappNumber, 32));
      if (!phoneCheck) {
        res.status(400).json({
          error: 'Please enter a valid 10-digit Indian WhatsApp number (+91 supported).',
        });
        return;
      }

      const category: WeddingGuestCategory = VALID_GUEST_CATEGORIES.includes(b.category)
        ? b.category
        : 'family';
      const language: WeddingLanguage = VALID_LANGUAGES.includes(b.language)
        ? b.language
        : resolved.inv.language || 'Hindi';
      const greetingStyle: WeddingGreetingStyle = VALID_GREETING_STYLES.includes(b.greetingStyle)
        ? b.greetingStyle
        : language === 'Hindi'
          ? 'royal_hindi'
          : language === 'Hinglish'
            ? 'bilingual_grand'
            : 'warm_english';

      const validEventIds = new Set(resolved.inv.events.map((e) => e.id));
      const selectedEventIds = Array.isArray(b.selectedEventIds)
        ? b.selectedEventIds
            .map((id: unknown) => sanitizeString(id, 60))
            .filter((id: string) => validEventIds.has(id))
        : resolved.inv.events.map((e) => e.id);

      const invitationStatus: WeddingGuestInvitationStatus = VALID_GUEST_STATUSES.includes(
        b.invitationStatus
      )
        ? b.invitationStatus
        : 'ready';

      const now = new Date().toISOString();
      const guest: WeddingGuest = {
        id: `wgst-${crypto.randomUUID().slice(0, 8)}`,
        invitationId: resolved.inv.id,
        userId: req.weddingUserId!,
        guestName,
        familyName: sanitizeString(b.familyName, 120) || undefined,
        whatsappNumber: phoneCheck.display,
        address: sanitizeString(b.address, 260) || undefined,
        category,
        notes: sanitizeString(b.notes, 320) || undefined,
        language,
        greetingStyle,
        selectedEventIds,
        invitationStatus,
        rsvpStatus: 'pending',
        reminderDate: sanitizeString(b.reminderDate, 20) || undefined,
        createdAt: now,
        updatedAt: now,
      };

      const tokenRecord: WeddingGuestToken = {
        id: `wgtok-${crypto.randomUUID().slice(0, 8)}`,
        guestId: guest.id,
        invitationId: resolved.inv.id,
        token: generateSecureGuestToken(),
        revoked: false,
        openCount: 0,
        createdAt: now,
      };

      wedding.guests = wedding.guests || [];
      wedding.guestTokens = wedding.guestTokens || [];
      wedding.guests.unshift(guest);
      wedding.guestTokens.unshift(tokenRecord);
      saveDb(db);

      res.status(201).json({ ok: true, guest: enrichGuestWithToken(wedding, guest) });
    }
  );

  // Bulk CSV guest import (validated, sanitized, capped at 500 rows)
  app.post(
    '/api/wedding/invitations/:invitationId/guests/import-csv',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const resolved = resolveOwnedInvitationForGuestFeature(
        wedding,
        sanitizeString(req.params.invitationId, 60),
        req.weddingUserId!
      );
      if (!resolved.ok) {
        res.status(resolved.status).json({ error: resolved.error });
        return;
      }
      if (!resolved.eligibility.eligible) {
        res.status(403).json({ error: resolved.eligibility.reason || 'Package upgrade required.' });
        return;
      }

      const rawRows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 500) : [];
      if (rawRows.length === 0) {
        res.status(400).json({ error: 'No guest rows found to import.' });
        return;
      }

      wedding.guests = wedding.guests || [];
      wedding.guestTokens = wedding.guestTokens || [];
      const now = new Date().toISOString();
      const allEventIds = resolved.inv.events.map((e) => e.id);
      let importedCount = 0;
      let skippedCount = 0;

      for (const row of rawRows) {
        if (!row || typeof row !== 'object') {
          skippedCount += 1;
          continue;
        }
        const guestName = sanitizeString(row.guestName, 120);
        const phoneCheck = normalizeIndianPhone(sanitizeString(row.whatsappNumber, 32));
        if (guestName.length < 2 || !phoneCheck) {
          skippedCount += 1;
          continue;
        }
        const rawCat = sanitizeString(row.category, 24).toLowerCase() as WeddingGuestCategory;
        const category: WeddingGuestCategory = VALID_GUEST_CATEGORIES.includes(rawCat)
          ? rawCat
          : 'family';
        const rawLang = sanitizeString(row.language, 24) as WeddingLanguage;
        const language: WeddingLanguage = VALID_LANGUAGES.includes(rawLang)
          ? rawLang
          : resolved.inv.language || 'Hindi';

        const guest: WeddingGuest = {
          id: `wgst-${crypto.randomUUID().slice(0, 8)}`,
          invitationId: resolved.inv.id,
          userId: req.weddingUserId!,
          guestName,
          familyName: sanitizeString(row.familyName, 120) || undefined,
          whatsappNumber: phoneCheck.display,
          address: sanitizeString(row.address, 260) || undefined,
          category,
          notes: sanitizeString(row.notes, 320) || undefined,
          language,
          greetingStyle: language === 'Hindi' ? 'royal_hindi' : 'warm_english',
          selectedEventIds: allEventIds,
          invitationStatus: 'ready',
          rsvpStatus: 'pending',
          createdAt: now,
          updatedAt: now,
        };
        const tokenRecord: WeddingGuestToken = {
          id: `wgtok-${crypto.randomUUID().slice(0, 8)}`,
          guestId: guest.id,
          invitationId: resolved.inv.id,
          token: generateSecureGuestToken(),
          revoked: false,
          openCount: 0,
          createdAt: now,
        };
        wedding.guests.unshift(guest);
        wedding.guestTokens.unshift(tokenRecord);
        importedCount += 1;
      }

      saveDb(db);
      res.status(201).json({
        ok: true,
        importedCount,
        skippedCount,
        guests: wedding.guests
          .filter((g) => g.invitationId === resolved.inv.id && g.userId === req.weddingUserId)
          .map((g) => enrichGuestWithToken(wedding, g)),
      });
    }
  );

  // Update guest details or manual status tracking
  app.put(
    '/api/wedding/guests/:guestId',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const guest = (wedding.guests || []).find((g) => g.id === req.params.guestId);
      if (!guest) {
        res.status(404).json({ error: 'Guest not found.' });
        return;
      }
      if (guest.userId !== req.weddingUserId) {
        res.status(403).json({ error: 'Not authorized to update this guest.' });
        return;
      }

      const b = req.body || {};
      const now = new Date().toISOString();
      if (b.guestName !== undefined) {
        const clean = sanitizeString(b.guestName, 120);
        if (clean.length < 2) {
          res.status(400).json({ error: 'Guest name must be at least 2 characters.' });
          return;
        }
        guest.guestName = clean;
      }
      if (b.whatsappNumber !== undefined) {
        const phoneCheck = normalizeIndianPhone(sanitizeString(b.whatsappNumber, 32));
        if (!phoneCheck) {
          res.status(400).json({ error: 'Invalid Indian WhatsApp / mobile number.' });
          return;
        }
        guest.whatsappNumber = phoneCheck.display;
      }
      if (b.familyName !== undefined) guest.familyName = sanitizeString(b.familyName, 120) || undefined;
      if (b.address !== undefined) guest.address = sanitizeString(b.address, 260) || undefined;
      if (b.notes !== undefined) guest.notes = sanitizeString(b.notes, 320) || undefined;
      if (VALID_GUEST_CATEGORIES.includes(b.category)) guest.category = b.category;
      if (VALID_LANGUAGES.includes(b.language)) guest.language = b.language;
      if (VALID_GREETING_STYLES.includes(b.greetingStyle)) guest.greetingStyle = b.greetingStyle;
      if (Array.isArray(b.selectedEventIds)) {
        guest.selectedEventIds = b.selectedEventIds
          .map((id: unknown) => sanitizeString(id, 60))
          .filter(Boolean)
          .slice(0, 20);
      }
      if (VALID_GUEST_STATUSES.includes(b.invitationStatus)) {
        guest.invitationStatus = b.invitationStatus;
        if (b.invitationStatus === 'sent' && !guest.sentAt) {
          guest.sentAt = now;
        }
        if (b.invitationStatus === 'confirmed') {
          guest.rsvpStatus = 'confirmed';
          if (!guest.rsvpAt) guest.rsvpAt = now;
        } else if (b.invitationStatus === 'declined') {
          guest.rsvpStatus = 'declined';
          if (!guest.rsvpAt) guest.rsvpAt = now;
        }
      }
      if (b.manualDelivered !== undefined) {
        guest.manualDelivered = Boolean(b.manualDelivered);
      }
      if (VALID_GUEST_RSVP_STATUSES.includes(b.rsvpStatus)) {
        guest.rsvpStatus = b.rsvpStatus;
        if (b.rsvpStatus !== 'pending' && !guest.rsvpAt) {
          guest.rsvpAt = now;
        }
      }
      if (b.reminderDate !== undefined) {
        guest.reminderDate = sanitizeString(b.reminderDate, 20) || undefined;
      }
      guest.updatedAt = now;

      saveDb(db);
      res.json({ ok: true, guest: enrichGuestWithToken(wedding, guest) });
    }
  );

  // Delete guest + tokens + reminders
  app.delete(
    '/api/wedding/guests/:guestId',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const guest = (wedding.guests || []).find((g) => g.id === req.params.guestId);
      if (!guest) {
        res.status(404).json({ error: 'Guest not found.' });
        return;
      }
      if (guest.userId !== req.weddingUserId) {
        res.status(403).json({ error: 'Not authorized to delete this guest.' });
        return;
      }

      wedding.guests = (wedding.guests || []).filter((g) => g.id !== guest.id);
      wedding.guestTokens = (wedding.guestTokens || []).filter((t) => t.guestId !== guest.id);
      wedding.reminders = (wedding.reminders || []).filter((r) => r.guestId !== guest.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Rotate or revoke a guest's secure invitation link token
  app.post(
    '/api/wedding/guests/:guestId/token',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const guest = (wedding.guests || []).find((g) => g.id === req.params.guestId);
      if (!guest) {
        res.status(404).json({ error: 'Guest not found.' });
        return;
      }
      if (guest.userId !== req.weddingUserId) {
        res.status(403).json({ error: 'Not authorized to manage this guest token.' });
        return;
      }

      const action = req.body?.action === 'revoke' ? 'revoke' : 'rotate';
      const now = new Date().toISOString();
      wedding.guestTokens = wedding.guestTokens || [];
      wedding.guestTokens.forEach((t) => {
        if (t.guestId === guest.id && !t.revoked) {
          t.revoked = true;
          t.revokedAt = now;
        }
      });

      if (action === 'rotate') {
        const nextToken: WeddingGuestToken = {
          id: `wgtok-${crypto.randomUUID().slice(0, 8)}`,
          guestId: guest.id,
          invitationId: guest.invitationId,
          token: generateSecureGuestToken(),
          revoked: false,
          openCount: 0,
          createdAt: now,
        };
        wedding.guestTokens.unshift(nextToken);
      }

      saveDb(db);
      res.json({ ok: true, guest: enrichGuestWithToken(wedding, guest) });
    }
  );

  // Create single or bulk guest reminder tasks
  app.post(
    '/api/wedding/invitations/:invitationId/reminders',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const resolved = resolveOwnedInvitationForGuestFeature(
        wedding,
        sanitizeString(req.params.invitationId, 60),
        req.weddingUserId!
      );
      if (!resolved.ok) {
        res.status(resolved.status).json({ error: resolved.error });
        return;
      }
      if (!resolved.eligibility.remindersEnabled) {
        res.status(403).json({
          error:
            resolved.eligibility.reason ||
            'Guest Reminders are currently unavailable for this package.',
        });
        return;
      }

      const b = req.body || {};
      const guestIds: string[] = Array.isArray(b.guestIds)
        ? b.guestIds.map((id: unknown) => sanitizeString(id, 60)).filter(Boolean)
        : b.guestId
          ? [sanitizeString(b.guestId, 60)]
          : [];

      if (guestIds.length === 0) {
        res.status(400).json({ error: 'Select at least one guest for the reminder.' });
        return;
      }
      if (
        guestIds.length > 1 &&
        wedding.settings.guestManagement?.bulkRemindersEnabled === false
      ) {
        res.status(403).json({ error: 'Bulk reminder creation is currently disabled by Admin.' });
        return;
      }

      const reminderDate = sanitizeString(b.reminderDate, 20);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(reminderDate)) {
        res.status(400).json({ error: 'Please select a valid reminder date (YYYY-MM-DD).' });
        return;
      }
      const reminderTime = sanitizeString(b.reminderTime, 16) || '10:00';
      const reminderType: WeddingReminderType = VALID_REMINDER_TYPES.includes(b.reminderType)
        ? b.reminderType
        : 'rsvp_followup';
      const notes = sanitizeString(b.notes, 320);
      const messageTemplate = sanitizeString(b.message, 1200);
      const now = new Date().toISOString();

      wedding.reminders = wedding.reminders || [];
      const created: WeddingReminder[] = [];

      for (const gid of guestIds.slice(0, 200)) {
        const guest = (wedding.guests || []).find(
          (g) => g.id === gid && g.invitationId === resolved.inv.id && g.userId === req.weddingUserId
        );
        if (!guest) continue;
        const reminder: WeddingReminder = {
          id: `wrem-${crypto.randomUUID().slice(0, 8)}`,
          invitationId: resolved.inv.id,
          guestId: guest.id,
          userId: req.weddingUserId!,
          reminderType,
          reminderDate,
          reminderTime,
          notes: notes || undefined,
          message: messageTemplate,
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        };
        wedding.reminders.unshift(reminder);
        guest.reminderDate = reminderDate;
        if (guest.invitationStatus === 'sent' || guest.invitationStatus === 'ready') {
          guest.invitationStatus = 'reminder_pending';
        }
        guest.updatedAt = now;
        created.push(reminder);
      }

      if (created.length === 0) {
        res.status(404).json({ error: 'No matching guests found for this invitation.' });
        return;
      }

      saveDb(db);
      res.status(201).json({ ok: true, createdCount: created.length, reminders: created });
    }
  );

  // Update / reschedule / complete reminder
  app.put(
    '/api/wedding/reminders/:reminderId',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const reminder = (wedding.reminders || []).find((r) => r.id === req.params.reminderId);
      if (!reminder) {
        res.status(404).json({ error: 'Reminder not found.' });
        return;
      }
      if (reminder.userId !== req.weddingUserId) {
        res.status(403).json({ error: 'Not authorized to update this reminder.' });
        return;
      }

      const b = req.body || {};
      const now = new Date().toISOString();
      if (b.reminderDate && /^\d{4}-\d{2}-\d{2}$/.test(String(b.reminderDate))) {
        reminder.reminderDate = String(b.reminderDate);
      }
      if (b.reminderTime !== undefined) {
        reminder.reminderTime = sanitizeString(b.reminderTime, 16) || reminder.reminderTime;
      }
      if (VALID_REMINDER_TYPES.includes(b.reminderType)) reminder.reminderType = b.reminderType;
      if (b.notes !== undefined) reminder.notes = sanitizeString(b.notes, 320) || undefined;
      if (b.message !== undefined) reminder.message = sanitizeString(b.message, 1200);
      if (VALID_REMINDER_STATUSES.includes(b.status)) {
        reminder.status = b.status;
        if (b.status === 'completed') {
          reminder.completedAt = now;
        }
      }
      reminder.updatedAt = now;

      saveDb(db);
      res.json({ ok: true, reminder });
    }
  );

  app.delete(
    '/api/wedding/reminders/:reminderId',
    requireCustomerAuth,
    (req: CustomerAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const reminder = (wedding.reminders || []).find((r) => r.id === req.params.reminderId);
      if (!reminder) {
        res.status(404).json({ error: 'Reminder not found.' });
        return;
      }
      if (reminder.userId !== req.weddingUserId) {
        res.status(403).json({ error: 'Not authorized to delete this reminder.' });
        return;
      }
      wedding.reminders = (wedding.reminders || []).filter((r) => r.id !== reminder.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // =========================================================================
  // 5. ADMIN WEDDING MANAGEMENT ROUTES (/api/admin/wedding/*)
  // =========================================================================

  const requireWeddingAdmin: express.RequestHandler = (req: AdminAuthedRequest, res, next) => {
    const role = req.adminRole || 'super_admin';
    if (!['super_admin', 'admin', 'billing_operator'].includes(role)) {
      res.status(403).json({ error: 'Wedding administration requires Admin or Super Admin role.' });
      return;
    }
    next();
  };

  app.get('/api/admin/wedding/overview', requireAdminAuth, requireWeddingAdmin, (_req, res) => {
    const wedding = ensureWeddingStore(getDb());
    const safe = sanitizeWeddingForAdmin(wedding);
    const totalRevenue = safe.orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((acc, o) => acc + o.amountInr, 0);
    const stats = {
      totalOrders: safe.orders.length,
      paidOrders: safe.orders.filter((o) => o.paymentStatus === 'paid').length,
      totalCustomers: safe.users.length,
      totalInvitations: safe.invitations.filter((i) => !i.isDemo).length,
      publishedInvitations: safe.invitations.filter((i) => !i.isDemo && i.status === 'published').length,
      pendingOrders: safe.orders.filter((o) =>
        ['pending', 'awaiting_payment', 'processing', 'revision_requested'].includes(o.orderStatus)
      ).length,
      totalPayments: safe.payments.length,
      totalRevenue,
      totalRsvps: safe.rsvps.length,
      totalPersonalizedGuests: (wedding.guests || []).length,
      totalActiveReminders: (wedding.reminders || []).filter((r) => r.status === 'pending').length,
    };
    res.json({ stats, wedding: safe });
  });

  app.put(
    '/api/admin/wedding/orders/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const order = wedding.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: 'Wedding order not found.' });
        return;
      }

      const b = req.body || {};
      const now = new Date().toISOString();
      if (VALID_ORDER_STATUSES.includes(b.orderStatus)) {
        order.orderStatus = b.orderStatus;
      }
      if (VALID_PAYMENT_STATUSES.includes(b.paymentStatus)) {
        order.paymentStatus = b.paymentStatus;
        // Mirror payment status to latest payment record
        const latestPay = wedding.payments.find((p) => p.orderId === order.id);
        if (latestPay) {
          latestPay.status = b.paymentStatus;
          if (b.paymentStatus === 'paid' && !latestPay.verifiedAt) {
            latestPay.verifiedAt = now;
          }
        }
      }
      if (b.adminNotes !== undefined) {
        order.adminNotes = sanitizeString(b.adminNotes, 500);
      }

      const inv = wedding.invitations.find((i) => i.id === order.invitationId);
      if (inv) {
        if (order.orderStatus === 'published') {
          const expiresAt =
            b.expiresAt && typeof b.expiresAt === 'string'
              ? b.expiresAt
              : new Date(Date.now() + order.durationDays * 86400000).toISOString();
          inv.status = 'published';
          inv.publishedAt = inv.publishedAt || now;
          inv.expiresAt = expiresAt;
          order.expiresAt = expiresAt;
        } else if (order.orderStatus === 'expired') {
          inv.status = 'expired';
        } else if (order.orderStatus === 'cancelled') {
          inv.status = 'unpublished';
        }
        inv.updatedAt = now;
      }

      order.updatedAt = now;
      logActivity(
        req.adminUser || 'admin',
        'UPDATE_WEDDING_ORDER',
        'Wedding Orders',
        `Order ${order.orderNumber} -> status=${order.orderStatus}, payment=${order.paymentStatus}`,
        req
      );
      saveDb(db);
      res.json({ ok: true, order, invitation: inv || null });
    }
  );

  app.post(
    '/api/admin/wedding/invitations/:id/status',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const inv = wedding.invitations.find((i) => i.id === req.params.id);
      if (!inv) {
        res.status(404).json({ error: 'Invitation not found.' });
        return;
      }

      const b = req.body || {};
      const nextStatus: WeddingInvitationStatus = VALID_INVITE_STATUSES.includes(b.status)
        ? b.status
        : inv.status;
      const now = new Date().toISOString();
      inv.status = nextStatus;

      if (nextStatus === 'published') {
        const pkg = wedding.packages.find((p) => p.id === inv.packageId);
        const days = Number(b.durationDays) || pkg?.durationDays || 90;
        inv.publishedAt = inv.publishedAt || now;
        inv.expiresAt = new Date(Date.now() + days * 86400000).toISOString();
      }
      inv.updatedAt = now;

      // Sync linked order if present
      const linkedOrder = wedding.orders.find((o) => o.invitationId === inv.id);
      if (linkedOrder) {
        if (nextStatus === 'published') {
          linkedOrder.orderStatus = 'published';
          linkedOrder.expiresAt = inv.expiresAt;
        } else if (nextStatus === 'expired') {
          linkedOrder.orderStatus = 'expired';
        }
        linkedOrder.updatedAt = now;
      }

      logActivity(
        req.adminUser || 'admin',
        'UPDATE_WEDDING_INVITE',
        'Wedding Invitations',
        `Invitation /invite/${inv.slug} -> ${nextStatus}`,
        req
      );
      saveDb(db);
      res.json({ ok: true, invitation: inv });
    }
  );

  // Template Management CRUD
  app.post(
    '/api/admin/wedding/templates',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const name = sanitizeString(b.name, 100);
      if (!name) {
        res.status(400).json({ error: 'Template name is required.' });
        return;
      }
      const slugRaw = (sanitizeString(b.slug, 80) || name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      const baseSlug = (slugRaw || `custom-${Date.now()}`) as WeddingTemplateSlug;
      const now = new Date().toISOString();
      const tpl: WeddingTemplate = {
        id: `wtpl-${crypto.randomUUID().slice(0, 8)}`,
        slug: baseSlug,
        name,
        category: VALID_CATEGORIES.includes(b.category) ? b.category : 'hindu',
        tier: VALID_TIERS.includes(b.tier) ? b.tier : 'premium',
        featured: Boolean(b.featured),
        active: b.active !== false,
        tagline: sanitizeString(b.tagline, 180) || 'Bespoke digital wedding invitation',
        description: sanitizeString(b.description, 400),
        layoutStyle: sanitizeString(b.layoutStyle, 100) || 'Custom Editorial Layout',
        primaryColor: sanitizeHexColor(b.primaryColor, '#7F1D1D'),
        secondaryColor: sanitizeHexColor(b.secondaryColor, '#D4AF37'),
        canvasColor: sanitizeHexColor(b.canvasColor, '#FFF9F2'),
        textColor: sanitizeHexColor(b.textColor, '#2B0D0D'),
        thumbnailUrl: sanitizeSafeUrl(b.thumbnailUrl) || wedding.templates[0]?.thumbnailUrl || '',
        blessingText: sanitizeString(b.blessingText, 160) || 'With Blessings',
        defaultLanguage: VALID_LANGUAGES.includes(b.defaultLanguage) ? b.defaultLanguage : 'English',
        sections: {
          openingScreen: true,
          countdown: true,
          couplePhotos: true,
          events: true,
          venueMap: true,
          gallery: true,
          rsvp: true,
          guestWishes: true,
          qrCode: true,
        },
        sortOrder: wedding.templates.length + 1,
        createdAt: now,
        updatedAt: now,
      };
      wedding.templates.push(tpl);
      logActivity(req.adminUser || 'admin', 'CREATE_WEDDING_TEMPLATE', 'Wedding Templates', tpl.name, req);
      saveDb(db);
      res.status(201).json({ ok: true, template: tpl });
    }
  );

  app.put(
    '/api/admin/wedding/templates/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find((t) => t.id === req.params.id);
      if (!tpl) {
        res.status(404).json({ error: 'Template not found.' });
        return;
      }
      const b = req.body || {};
      if (b.name !== undefined) tpl.name = sanitizeString(b.name, 100) || tpl.name;
      if (VALID_CATEGORIES.includes(b.category)) tpl.category = b.category;
      if (VALID_TIERS.includes(b.tier)) tpl.tier = b.tier;
      if (b.featured !== undefined) tpl.featured = Boolean(b.featured);
      if (b.active !== undefined) tpl.active = Boolean(b.active);
      if (b.badge !== undefined && VALID_BADGES.includes(b.badge)) tpl.badge = b.badge;
      if (b.defaultOpening !== undefined && VALID_OPENINGS.includes(b.defaultOpening)) {
        tpl.defaultOpening = b.defaultOpening;
      }
      if (b.tagline !== undefined) tpl.tagline = sanitizeString(b.tagline, 180);
      if (b.description !== undefined) tpl.description = sanitizeString(b.description, 400);
      if (b.primaryColor !== undefined) tpl.primaryColor = sanitizeHexColor(b.primaryColor, tpl.primaryColor);
      if (b.secondaryColor !== undefined) tpl.secondaryColor = sanitizeHexColor(b.secondaryColor, tpl.secondaryColor);
      if (b.thumbnailUrl !== undefined) tpl.thumbnailUrl = sanitizeSafeUrl(b.thumbnailUrl) || tpl.thumbnailUrl;
      if (b.blessingText !== undefined) tpl.blessingText = sanitizeString(b.blessingText, 160);
      tpl.updatedAt = new Date().toISOString();

      logActivity(req.adminUser || 'admin', 'UPDATE_WEDDING_TEMPLATE', 'Wedding Templates', tpl.name, req);
      saveDb(db);
      res.json({ ok: true, template: tpl });
    }
  );

  app.delete(
    '/api/admin/wedding/templates/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const existing = wedding.templates.find((t) => t.id === req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Template not found.' });
        return;
      }
      wedding.templates = wedding.templates.filter((t) => t.id !== req.params.id);
      logActivity(req.adminUser || 'admin', 'DELETE_WEDDING_TEMPLATE', 'Wedding Templates', existing.name, req);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Configurable Pricing Packages CRUD
  app.post(
    '/api/admin/wedding/packages',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const name = sanitizeString(b.name, 60);
      if (!name) {
        res.status(400).json({ error: 'Package name is required.' });
        return;
      }
      const slug = normalizeCustomSlug(b.slug || name) || `plan-${Date.now()}`;
      const pkg: WeddingPackage = {
        id: `wpkg-${crypto.randomUUID().slice(0, 8)}`,
        slug,
        name,
        subtitle: sanitizeString(b.subtitle, 160),
        priceInr: Math.max(0, Math.round(Number(b.priceInr) || 0)),
        durationDays: Math.max(1, Math.round(Number(b.durationDays) || 90)),
        popular: Boolean(b.popular),
        active: b.active !== false,
        features: Array.isArray(b.features)
          ? b.features.map((f: unknown) => sanitizeString(f, 120)).filter(Boolean).slice(0, 14)
          : [],
        allowGallery: b.allowGallery !== false,
        allowCountdown: b.allowCountdown !== false,
        allowMaps: b.allowMaps !== false,
        allowQr: b.allowQr !== false,
        allowWhatsappShare: true,
        allowRsvp: Boolean(b.allowRsvp),
        allowGuestWishes: Boolean(b.allowGuestWishes),
        allowPersonalizedGuests: Boolean(b.allowPersonalizedGuests),
        allowGuestReminders: Boolean(b.allowGuestReminders),
        maxEvents: Math.max(1, Math.round(Number(b.maxEvents) || 8)),
        maxGalleryPhotos: Math.max(0, Math.round(Number(b.maxGalleryPhotos) || 10)),
        sortOrder: wedding.packages.length + 1,
      };
      wedding.packages.push(pkg);
      logActivity(req.adminUser || 'admin', 'CREATE_WEDDING_PACKAGE', 'Wedding Pricing', pkg.name, req);
      saveDb(db);
      res.status(201).json({ ok: true, pkg });
    }
  );

  app.put(
    '/api/admin/wedding/packages/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const pkg = wedding.packages.find((p) => p.id === req.params.id);
      if (!pkg) {
        res.status(404).json({ error: 'Package not found.' });
        return;
      }
      const b = req.body || {};
      if (b.name !== undefined) pkg.name = sanitizeString(b.name, 60) || pkg.name;
      if (b.subtitle !== undefined) pkg.subtitle = sanitizeString(b.subtitle, 160);
      if (b.priceInr !== undefined) pkg.priceInr = Math.max(0, Math.round(Number(b.priceInr) || 0));
      if (b.durationDays !== undefined) pkg.durationDays = Math.max(1, Math.round(Number(b.durationDays) || 30));
      if (b.popular !== undefined) pkg.popular = Boolean(b.popular);
      if (b.active !== undefined) pkg.active = Boolean(b.active);
      if (Array.isArray(b.features)) {
        pkg.features = b.features
          .map((f: unknown) => sanitizeString(f, 120))
          .filter(Boolean)
          .slice(0, 14);
      }
      if (b.allowGallery !== undefined) pkg.allowGallery = Boolean(b.allowGallery);
      if (b.allowCountdown !== undefined) pkg.allowCountdown = Boolean(b.allowCountdown);
      if (b.allowMaps !== undefined) pkg.allowMaps = Boolean(b.allowMaps);
      if (b.allowQr !== undefined) pkg.allowQr = Boolean(b.allowQr);
      if (b.allowRsvp !== undefined) pkg.allowRsvp = Boolean(b.allowRsvp);
      if (b.allowGuestWishes !== undefined) pkg.allowGuestWishes = Boolean(b.allowGuestWishes);
      if (b.allowPersonalizedGuests !== undefined) {
        pkg.allowPersonalizedGuests = Boolean(b.allowPersonalizedGuests);
        const cfg = wedding.settings.guestManagement || { ...INITIAL_WEDDING_GUEST_CONFIG };
        const set = new Set(cfg.eligiblePackageIds || []);
        if (pkg.allowPersonalizedGuests) set.add(pkg.id);
        else set.delete(pkg.id);
        cfg.eligiblePackageIds = Array.from(set);
        wedding.settings.guestManagement = cfg;
      }
      if (b.allowGuestReminders !== undefined) {
        pkg.allowGuestReminders = Boolean(b.allowGuestReminders);
      }
      if (b.maxEvents !== undefined) pkg.maxEvents = Math.max(1, Math.round(Number(b.maxEvents) || 3));
      if (b.maxGalleryPhotos !== undefined) {
        pkg.maxGalleryPhotos = Math.max(0, Math.round(Number(b.maxGalleryPhotos) || 0));
      }

      logActivity(
        req.adminUser || 'admin',
        'UPDATE_WEDDING_PACKAGE',
        'Wedding Pricing',
        `${pkg.name} -> ₹${pkg.priceInr} / ${pkg.durationDays} days`,
        req
      );
      saveDb(db);
      res.json({ ok: true, pkg });
    }
  );

  app.delete(
    '/api/admin/wedding/packages/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      if (wedding.packages.length <= 1) {
        res.status(400).json({ error: 'At least one pricing package must remain active.' });
        return;
      }
      wedding.packages = wedding.packages.filter((p) => p.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Configurable Add-ons CRUD
  app.post(
    '/api/admin/wedding/addons',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const name = sanitizeString(b.name, 100);
      if (!name) {
        res.status(400).json({ error: 'Add-on name is required.' });
        return;
      }
      const validCats = ['design', 'content', 'hosting', 'media'] as const;
      const category = validCats.includes(b.category) ? b.category : 'design';
      const addon: WeddingAddon = {
        id: `wadd-${crypto.randomUUID().slice(0, 8)}`,
        slug: normalizeCustomSlug(b.slug || name) || `addon-${Date.now()}`,
        name,
        description: sanitizeString(b.description, 260),
        priceInr: Math.max(0, Math.round(Number(b.priceInr) || 0)),
        category,
        active: b.active !== false,
        sortOrder: (wedding.addons?.length || 0) + 1,
      };
      wedding.addons = wedding.addons || [];
      wedding.addons.push(addon);
      logActivity(req.adminUser || 'admin', 'CREATE_WEDDING_ADDON', 'Wedding Add-ons', addon.name, req);
      saveDb(db);
      res.status(201).json({ ok: true, addon });
    }
  );

  app.put(
    '/api/admin/wedding/addons/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const addon = (wedding.addons || []).find((a) => a.id === req.params.id);
      if (!addon) {
        res.status(404).json({ error: 'Add-on not found.' });
        return;
      }
      const b = req.body || {};
      if (b.name !== undefined) addon.name = sanitizeString(b.name, 100) || addon.name;
      if (b.description !== undefined) addon.description = sanitizeString(b.description, 260);
      if (b.priceInr !== undefined) addon.priceInr = Math.max(0, Math.round(Number(b.priceInr) || 0));
      if (b.active !== undefined) addon.active = Boolean(b.active);
      saveDb(db);
      res.json({ ok: true, addon });
    }
  );

  app.delete(
    '/api/admin/wedding/addons/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.addons = (wedding.addons || []).filter((a) => a.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Coupons CRUD
  app.post(
    '/api/admin/wedding/coupons',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const code = sanitizeString(b.code, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (code.length < 3) {
        res.status(400).json({ error: 'Coupon code must be at least 3 alphanumeric characters.' });
        return;
      }
      wedding.coupons = wedding.coupons || [];
      if (wedding.coupons.some((c) => c.code.toUpperCase() === code)) {
        res.status(409).json({ error: 'A coupon with this code already exists.' });
        return;
      }
      const coupon: WeddingCoupon = {
        id: `wcpn-${crypto.randomUUID().slice(0, 8)}`,
        code,
        description: sanitizeString(b.description, 160),
        discountType: b.discountType === 'flat' ? 'flat' : 'percent',
        discountValue: Math.max(1, Math.round(Number(b.discountValue) || 10)),
        minOrderInr: Math.max(0, Math.round(Number(b.minOrderInr) || 0)),
        maxDiscountInr: b.maxDiscountInr ? Math.max(0, Math.round(Number(b.maxDiscountInr))) : undefined,
        active: b.active !== false,
        expiresAt: b.expiresAt ? sanitizeString(b.expiresAt, 40) : undefined,
        usageCount: 0,
      };
      wedding.coupons.unshift(coupon);
      logActivity(req.adminUser || 'admin', 'CREATE_WEDDING_COUPON', 'Wedding Coupons', coupon.code, req);
      saveDb(db);
      res.status(201).json({ ok: true, coupon });
    }
  );

  app.put(
    '/api/admin/wedding/coupons/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const coupon = (wedding.coupons || []).find((c) => c.id === req.params.id);
      if (!coupon) {
        res.status(404).json({ error: 'Coupon not found.' });
        return;
      }
      const b = req.body || {};
      if (b.description !== undefined) coupon.description = sanitizeString(b.description, 160);
      if (b.discountType === 'flat' || b.discountType === 'percent') coupon.discountType = b.discountType;
      if (b.discountValue !== undefined) coupon.discountValue = Math.max(1, Math.round(Number(b.discountValue) || 1));
      if (b.minOrderInr !== undefined) coupon.minOrderInr = Math.max(0, Math.round(Number(b.minOrderInr) || 0));
      if (b.active !== undefined) coupon.active = Boolean(b.active);
      saveDb(db);
      res.json({ ok: true, coupon });
    }
  );

  app.delete(
    '/api/admin/wedding/coupons/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.coupons = (wedding.coupons || []).filter((c) => c.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Genuine Testimonials CRUD (Strictly admin-managed, empty by default)
  app.post(
    '/api/admin/wedding/testimonials',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const coupleName = sanitizeString(b.coupleName, 100);
      const quote = sanitizeString(b.quote, 420);
      if (!coupleName || !quote) {
        res.status(400).json({ error: 'Couple name and genuine quote are required.' });
        return;
      }
      const item: WeddingTestimonial = {
        id: `wtest-${crypto.randomUUID().slice(0, 8)}`,
        coupleName,
        city: sanitizeString(b.city, 80),
        templateName: sanitizeString(b.templateName, 80),
        quote,
        rating: Math.max(1, Math.min(5, Math.round(Number(b.rating) || 5))),
        active: b.active !== false,
        createdAt: new Date().toISOString(),
      };
      wedding.testimonials = wedding.testimonials || [];
      wedding.testimonials.unshift(item);
      saveDb(db);
      res.status(201).json({ ok: true, testimonial: item });
    }
  );

  app.put(
    '/api/admin/wedding/testimonials/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const item = (wedding.testimonials || []).find((t) => t.id === req.params.id);
      if (!item) {
        res.status(404).json({ error: 'Testimonial not found.' });
        return;
      }
      const b = req.body || {};
      if (b.coupleName !== undefined) item.coupleName = sanitizeString(b.coupleName, 100) || item.coupleName;
      if (b.city !== undefined) item.city = sanitizeString(b.city, 80);
      if (b.quote !== undefined) item.quote = sanitizeString(b.quote, 420);
      if (b.active !== undefined) item.active = Boolean(b.active);
      saveDb(db);
      res.json({ ok: true, testimonial: item });
    }
  );

  app.delete(
    '/api/admin/wedding/testimonials/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.testimonials = (wedding.testimonials || []).filter((t) => t.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // FAQs CRUD
  app.post(
    '/api/admin/wedding/faqs',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const question = sanitizeString(b.question, 200);
      const answer = sanitizeString(b.answer, 600);
      if (!question || !answer) {
        res.status(400).json({ error: 'Question and answer are required.' });
        return;
      }
      const faq: WeddingFaq = {
        id: `wfaq-${crypto.randomUUID().slice(0, 8)}`,
        question,
        answer,
        active: b.active !== false,
        sortOrder: (wedding.faqs?.length || 0) + 1,
      };
      wedding.faqs = wedding.faqs || [];
      wedding.faqs.push(faq);
      saveDb(db);
      res.status(201).json({ ok: true, faq });
    }
  );

  app.put(
    '/api/admin/wedding/faqs/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const faq = (wedding.faqs || []).find((f) => f.id === req.params.id);
      if (!faq) {
        res.status(404).json({ error: 'FAQ not found.' });
        return;
      }
      const b = req.body || {};
      if (b.question !== undefined) faq.question = sanitizeString(b.question, 200) || faq.question;
      if (b.answer !== undefined) faq.answer = sanitizeString(b.answer, 600) || faq.answer;
      if (b.active !== undefined) faq.active = Boolean(b.active);
      saveDb(db);
      res.json({ ok: true, faq });
    }
  );

  app.delete(
    '/api/admin/wedding/faqs/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.faqs = (wedding.faqs || []).filter((f) => f.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Category Toggle / Edit
  app.put(
    '/api/admin/wedding/categories/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const cat = wedding.categories.find((c) => c.id === req.params.id);
      if (!cat) {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      const b = req.body || {};
      if (b.name !== undefined) cat.name = sanitizeString(b.name, 80) || cat.name;
      if (b.tagline !== undefined) cat.tagline = sanitizeString(b.tagline, 180);
      if (b.active !== undefined) cat.active = Boolean(b.active);
      saveDb(db);
      res.json({ ok: true, category: cat });
    }
  );

  // Guest Wish & RSVP Moderation
  app.delete(
    '/api/admin/wedding/wishes/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.guestMessages = wedding.guestMessages.filter((m) => m.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/wedding/rsvps/:id',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      wedding.rsvps = wedding.rsvps.filter((r) => r.id !== req.params.id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Wedding Module & Landing Settings
  app.put(
    '/api/admin/wedding/settings',
    requireAdminAuth,
    requireWeddingAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      if (b.brandTitle !== undefined) wedding.settings.brandTitle = sanitizeString(b.brandTitle, 140);
      if (b.whatsappNumber !== undefined) wedding.settings.whatsappNumber = sanitizeString(b.whatsappNumber, 30);
      if (b.supportEmail !== undefined) wedding.settings.supportEmail = sanitizeString(b.supportEmail, 140);
      if (b.upiId !== undefined) wedding.settings.upiId = sanitizeString(b.upiId, 100);
      if (b.upiPayeeName !== undefined) wedding.settings.upiPayeeName = sanitizeString(b.upiPayeeName, 100);
      if (b.razorpayEnabled !== undefined) wedding.settings.razorpayEnabled = Boolean(b.razorpayEnabled);
      if (b.razorpayKeyId !== undefined) wedding.settings.razorpayKeyId = sanitizeString(b.razorpayKeyId, 100);
      if (b.manualUpiEnabled !== undefined) wedding.settings.manualUpiEnabled = Boolean(b.manualUpiEnabled);
      if (b.autoPublishOnVerifiedPayment !== undefined) {
        wedding.settings.autoPublishOnVerifiedPayment = Boolean(b.autoPublishOnVerifiedPayment);
      }
      if (b.defaultExpiryGraceDays !== undefined) {
        wedding.settings.defaultExpiryGraceDays = Math.max(
          0,
          Math.min(90, Math.round(Number(b.defaultExpiryGraceDays) || 0))
        );
      }
      if (b.publicBaseUrl !== undefined) {
        wedding.settings.publicBaseUrl = sanitizeSafeUrl(b.publicBaseUrl) || wedding.settings.publicBaseUrl;
      }
      if (b.guestManagement && typeof b.guestManagement === 'object') {
        const cur = wedding.settings.guestManagement || { ...INITIAL_WEDDING_GUEST_CONFIG };
        const gm = b.guestManagement as Partial<WeddingGuestManagementSettings>;
        const eligiblePackageIds = Array.isArray(gm.eligiblePackageIds)
          ? gm.eligiblePackageIds.map((id) => sanitizeString(id, 60)).filter(Boolean)
          : cur.eligiblePackageIds;
        const enabledLanguages = Array.isArray(gm.enabledLanguages)
          ? gm.enabledLanguages.filter((l): l is WeddingLanguage => VALID_LANGUAGES.includes(l))
          : cur.enabledLanguages;

        wedding.settings.guestManagement = {
          personalizedInvitesEnabled:
            gm.personalizedInvitesEnabled !== undefined
              ? Boolean(gm.personalizedInvitesEnabled)
              : cur.personalizedInvitesEnabled,
          eligiblePackageIds,
          rsvpGlobalEnabled:
            gm.rsvpGlobalEnabled !== undefined
              ? Boolean(gm.rsvpGlobalEnabled)
              : cur.rsvpGlobalEnabled,
          reminderSystemEnabled:
            gm.reminderSystemEnabled !== undefined
              ? Boolean(gm.reminderSystemEnabled)
              : cur.reminderSystemEnabled,
          bulkRemindersEnabled:
            gm.bulkRemindersEnabled !== undefined
              ? Boolean(gm.bulkRemindersEnabled)
              : cur.bulkRemindersEnabled,
          enabledLanguages: enabledLanguages.length > 0 ? enabledLanguages : ['English', 'Hindi'],
          defaultWhatsappMessageHi:
            gm.defaultWhatsappMessageHi !== undefined
              ? sanitizeString(gm.defaultWhatsappMessageHi, 1200) || cur.defaultWhatsappMessageHi
              : cur.defaultWhatsappMessageHi,
          defaultWhatsappMessageEn:
            gm.defaultWhatsappMessageEn !== undefined
              ? sanitizeString(gm.defaultWhatsappMessageEn, 1200) || cur.defaultWhatsappMessageEn
              : cur.defaultWhatsappMessageEn,
          defaultReminderMessageHi:
            gm.defaultReminderMessageHi !== undefined
              ? sanitizeString(gm.defaultReminderMessageHi, 1200) || cur.defaultReminderMessageHi
              : cur.defaultReminderMessageHi,
          defaultReminderMessageEn:
            gm.defaultReminderMessageEn !== undefined
              ? sanitizeString(gm.defaultReminderMessageEn, 1200) || cur.defaultReminderMessageEn
              : cur.defaultReminderMessageEn,
        };

        // Keep package flags synced with eligiblePackageIds
        wedding.packages.forEach((p) => {
          const isElig = eligiblePackageIds.includes(p.id) || eligiblePackageIds.includes(p.slug);
          p.allowPersonalizedGuests = isElig;
          if (!isElig) {
            p.allowGuestReminders = false;
          } else if (p.allowGuestReminders === undefined) {
            p.allowGuestReminders = true;
          }
        });
      }
      if (b.landing && typeof b.landing === 'object') {
        const currentLanding = wedding.settings.landing || { ...INITIAL_WEDDING_LANDING_SETTINGS };
        wedding.settings.landing = {
          heroHeadline:
            b.landing.heroHeadline !== undefined
              ? sanitizeString(b.landing.heroHeadline, 140) || currentLanding.heroHeadline
              : currentLanding.heroHeadline,
          heroSubheadline:
            b.landing.heroSubheadline !== undefined
              ? sanitizeString(b.landing.heroSubheadline, 240) || currentLanding.heroSubheadline
              : currentLanding.heroSubheadline,
          deliveryTimeline:
            b.landing.deliveryTimeline !== undefined
              ? sanitizeString(b.landing.deliveryTimeline, 300)
              : currentLanding.deliveryTimeline,
          editingPolicy:
            b.landing.editingPolicy !== undefined
              ? sanitizeString(b.landing.editingPolicy, 300)
              : currentLanding.editingPolicy,
          hostingPolicy:
            b.landing.hostingPolicy !== undefined
              ? sanitizeString(b.landing.hostingPolicy, 300)
              : currentLanding.hostingPolicy,
          refundPolicySummary:
            b.landing.refundPolicySummary !== undefined
              ? sanitizeString(b.landing.refundPolicySummary, 300)
              : currentLanding.refundPolicySummary,
          finalCtaHeadline:
            b.landing.finalCtaHeadline !== undefined
              ? sanitizeString(b.landing.finalCtaHeadline, 140)
              : currentLanding.finalCtaHeadline,
          finalCtaSubheadline:
            b.landing.finalCtaSubheadline !== undefined
              ? sanitizeString(b.landing.finalCtaSubheadline, 260)
              : currentLanding.finalCtaSubheadline,
        };
      }

      logActivity(
        req.adminUser || 'admin',
        'UPDATE_WEDDING_SETTINGS',
        'Wedding Settings',
        'Updated Digital Wedding Invitations settings',
        req
      );
      saveDb(db);
      res.json({ ok: true, settings: wedding.settings });
    }
  );

  // =========================================================================
  // 8. ADMIN TEMPLATE CODE STUDIO (FULL CODE CONTROL, VERSIONING & ASSETS)
  // =========================================================================

  const VALID_CODE_TEMPLATE_TYPES: WeddingTemplateCodeType[] = [
    'digital_website',
    'printable_pdf',
    'png_jpg_card',
    'hybrid_qr',
  ];
  const VALID_CODE_ASSET_FOLDERS: WeddingTemplateCodeAssetFolder[] = [
    'music',
    'images',
    'videos',
    'ornaments',
    'fonts',
  ];

  const templateAssetsRootDir = path.resolve(uploadsDir, 'wedding-templates');
  if (!fs.existsSync(templateAssetsRootDir)) {
    fs.mkdirSync(templateAssetsRootDir, { recursive: true });
  }

  // Strict Admin-Only + Same-Origin CSRF check for Template Code Studio
  const requireCodeStudioAdmin: express.RequestHandler = (req: AdminAuthedRequest, res, next) => {
    const role = req.adminRole || '';
    if (role !== 'super_admin' && role !== 'admin') {
      res.status(403).json({
        error: 'Template Code Studio access is restricted strictly to Super Admin and Admin accounts.',
      });
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const origin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
      const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
      if (origin && host) {
        try {
          const originHost = new URL(origin).host.toLowerCase();
          if (originHost !== host) {
            res.status(403).json({ error: 'Cross-origin Code Studio write request blocked.' });
            return;
          }
        } catch {
          res.status(403).json({ error: 'Invalid request origin header.' });
          return;
        }
      }
    }
    next();
  };

  function sanitizeSvgMarkup(rawSvg: string): string {
    return rawSvg
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript\s*:/gi, '')
      .slice(0, 260000);
  }

  function sanitizeCodeFilesPayload(
    raw: unknown,
    fallback: WeddingTemplateCodeFiles
  ): WeddingTemplateCodeFiles {
    const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    const take = (key: keyof WeddingTemplateCodeFiles, maxLen = 280000): string => {
      const val = src[key];
      if (typeof val !== 'string') return fallback[key];
      return val.slice(0, maxLen);
    };
    return {
      indexHtml: take('indexHtml', 300000),
      stylesCss: take('stylesCss', 300000),
      animationsCss: take('animationsCss', 200000),
      scriptJs: take('scriptJs', 220000),
      templateJson: take('templateJson', 100000),
      ornamentsSvg: sanitizeSvgMarkup(take('ornamentsSvg', 260000)),
    };
  }

  function detectCodeAssetBuffer(
    buf: Buffer,
    folder: WeddingTemplateCodeAssetFolder,
    declaredMime: string
  ): { mime: string; ext: string; sanitizedBuffer?: Buffer } | null {
    if (buf.length === 0) return null;

    if (folder === 'images') {
      if (buf.length > 5 * 1024 * 1024) return null;
      const img = detectImageTypeFromBuffer(buf);
      return img ? { mime: img.mime, ext: img.ext } : null;
    }

    if (folder === 'ornaments') {
      if (buf.length > 2 * 1024 * 1024) return null;
      const img = detectImageTypeFromBuffer(buf);
      if (img && (img.ext === 'png' || img.ext === 'webp')) {
        return { mime: img.mime, ext: img.ext };
      }
      const text = buf.toString('utf8').trim();
      if (
        (declaredMime.includes('svg') || text.startsWith('<svg') || text.startsWith('<?xml')) &&
        /<svg[\s>]/i.test(text)
      ) {
        const cleanSvg = sanitizeSvgMarkup(text);
        return {
          mime: 'image/svg+xml',
          ext: 'svg',
          sanitizedBuffer: Buffer.from(cleanSvg, 'utf8'),
        };
      }
      return null;
    }

    if (folder === 'music') {
      if (buf.length > 6 * 1024 * 1024) return null;
      const aud = detectAudioTypeFromBuffer(buf);
      return aud ? { mime: aud.mime, ext: aud.ext } : null;
    }

    if (folder === 'videos') {
      if (buf.length > 8 * 1024 * 1024 || buf.length < 12) return null;
      // MP4 ISO Base Media container
      if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
        return { mime: 'video/mp4', ext: 'mp4' };
      }
      // WebM EBML header: 1A 45 DF A3
      if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
        return { mime: 'video/webm', ext: 'webm' };
      }
      return null;
    }

    if (folder === 'fonts') {
      if (buf.length > 4 * 1024 * 1024 || buf.length < 4) return null;
      const sig = buf.subarray(0, 4).toString('ascii');
      if (sig === 'wOF2') return { mime: 'font/woff2', ext: 'woff2' };
      if (sig === 'wOFF') return { mime: 'font/woff', ext: 'woff' };
      if (sig === 'OTTO') return { mime: 'font/otf', ext: 'otf' };
      if (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) {
        return { mime: 'font/ttf', ext: 'ttf' };
      }
      return null;
    }

    return null;
  }

  function ensureCodeProjectForTemplate(
    wedding: WeddingDatabase,
    tpl: WeddingTemplate,
    actor: string
  ): WeddingTemplateCodeProject {
    wedding.templateCodeProjects = wedding.templateCodeProjects || [];
    let project = wedding.templateCodeProjects.find(
      (p) => p.templateId === tpl.id || p.id === tpl.codeProjectId
    );
    if (!project) {
      const now = new Date().toISOString();
      const templateType = tpl.templateType || inferTemplateCodeType(tpl);
      const starterFiles = generateStarterCodeFiles(tpl, templateType);
      project = {
        id: `wcode-${crypto.randomUUID().slice(0, 8)}`,
        templateId: tpl.id,
        templateSlug: tpl.slug,
        name: tpl.name,
        templateType,
        status: 'draft',
        activeVersion: 0,
        draftFiles: starterFiles,
        publishedFiles: undefined,
        assets: [],
        versions: [
          {
            versionNumber: 1,
            status: 'draft',
            notes: 'Initial starter template scaffold generated from studio metadata',
            createdBy: actor,
            createdAt: now,
            files: { ...starterFiles },
            assets: [],
          },
        ],
        createdAt: now,
        updatedAt: now,
        updatedBy: actor,
      };
      wedding.templateCodeProjects.push(project);
      tpl.codeProjectId = project.id;
      tpl.templateType = templateType;
    }
    return project;
  }

  // 8.1 List all templates + Code Studio project summaries
  app.get(
    '/api/admin/wedding/code-studio/projects',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (_req: AdminAuthedRequest, res) => {
      const wedding = ensureWeddingStore(getDb());
      const projectByTemplateId = new Map(
        (wedding.templateCodeProjects || []).map((p) => [p.templateId, p])
      );
      const items = wedding.templates
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((tpl) => {
          const proj = projectByTemplateId.get(tpl.id);
          return {
            templateId: tpl.id,
            templateSlug: tpl.slug,
            name: tpl.name,
            hindiName: tpl.hindiName || '',
            category: tpl.category,
            collection: tpl.collection || 'classic',
            templateType: proj?.templateType || tpl.templateType || inferTemplateCodeType(tpl),
            active: tpl.active,
            featured: tpl.featured,
            codeStudioEnabled: Boolean(tpl.codeStudioEnabled),
            hasCodeProject: Boolean(proj),
            publishedVersion: proj?.activeVersion || 0,
            versionsCount: proj?.versions?.length || 0,
            assetsCount: proj?.assets?.length || 0,
            lastPublishedAt: proj?.publishedAt || null,
            updatedAt: proj?.updatedAt || null,
            primaryColor: tpl.primaryColor,
            secondaryColor: tpl.secondaryColor,
            thumbnailUrl: tpl.thumbnailUrl,
          };
        });
      res.json({ ok: true, items });
    }
  );

  // 8.2 Get or auto-initialize a template's full Code Studio project
  app.get(
    '/api/admin/wedding/code-studio/projects/:templateId',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const hadProject = Boolean(
        (wedding.templateCodeProjects || []).find((p) => p.templateId === tpl.id)
      );
      const project = ensureCodeProjectForTemplate(wedding, tpl, req.adminUser || 'admin');
      if (!hadProject) {
        saveDb(db);
      }
      res.json({ ok: true, template: tpl, project });
    }
  );

  // 8.3 Create brand-new code template, clone existing, or import JSON source package
  app.post(
    '/api/admin/wedding/code-studio/projects',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const b = req.body || {};
      const mode: 'new' | 'clone' | 'import' =
        b.mode === 'clone' || b.mode === 'import' ? b.mode : 'new';

      const name = sanitizeString(b.name, 90);
      if (name.length < 2) {
        res.status(400).json({ error: 'Template name is required (minimum 2 characters).' });
        return;
      }

      const rawSlug = normalizeCustomSlug(b.slug || name);
      if (!rawSlug || rawSlug.length < 2) {
        res.status(400).json({ error: 'Valid template slug is required.' });
        return;
      }
      let finalSlug = rawSlug;
      if (wedding.templates.some((t) => t.slug === finalSlug)) {
        finalSlug = `${rawSlug}-${crypto.randomBytes(2).toString('hex')}`;
      }

      const category: WeddingCategorySlug = VALID_CATEGORIES.includes(b.category || b.categorySlug)
        ? ((b.category || b.categorySlug) as WeddingCategorySlug)
        : 'hindu';
      const tier: WeddingPackageTier = VALID_TIERS.includes(b.tier) ? b.tier : 'royal';
      const templateType: WeddingTemplateCodeType = VALID_CODE_TEMPLATE_TYPES.includes(b.templateType)
        ? b.templateType
        : 'digital_website';
      const primaryColor = sanitizeHexColor(b.primaryColor, '#6E1324');
      const secondaryColor = sanitizeHexColor(b.secondaryColor || b.accentColor, '#D4AF37');
      const canvasColor = sanitizeHexColor(b.canvasColor || b.backgroundColor, '#1D080E');
      const textColor = sanitizeHexColor(
        b.textColor,
        templateType === 'printable_pdf' || templateType === 'png_jpg_card' ? '#2A1412' : '#FAF3E6'
      );
      const now = new Date().toISOString();
      const actor = req.adminUser || 'admin';

      let baseTemplate: WeddingTemplate | undefined;
      if (mode === 'clone' && b.sourceTemplateId) {
        baseTemplate = wedding.templates.find(
          (t) => t.id === b.sourceTemplateId || t.slug === b.sourceTemplateId
        );
      }

      const newTemplate: WeddingTemplate = {
        id: `wtpl-${crypto.randomUUID().slice(0, 8)}`,
        slug: finalSlug as WeddingTemplateSlug,
        name,
        hindiName: sanitizeString(b.hindiName, 90) || baseTemplate?.hindiName || '',
        category,
        tier,
        collection:
          templateType === 'printable_pdf' || templateType === 'png_jpg_card'
            ? 'indian_local_print'
            : 'interactive_website',
        templateType,
        tagline:
          sanitizeString(b.tagline, 180) ||
          baseTemplate?.tagline ||
          'Custom coded luxury wedding invitation template.',
        description:
          sanitizeString(b.description, 400) ||
          baseTemplate?.description ||
          'Built with HK Computers Admin Template Code Studio.',
        layoutStyle: baseTemplate?.layoutStyle || 'code_studio_custom',
        thumbnailUrl:
          sanitizeSafeUrl(b.thumbnailUrl) ||
          baseTemplate?.thumbnailUrl ||
          '/assets/aistudio/file_000000009bf482088705eb484a1fab1a_0ad47594.png',
        primaryColor,
        secondaryColor,
        canvasColor,
        textColor,
        blessingText:
          sanitizeString(b.blessingText, 120) ||
          baseTemplate?.blessingText ||
          '॥ श्री गणेशाय नमः ॥',
        badge: 'New Design',
        styleTags: ['royal', 'modern'],
        defaultOpening: baseTemplate?.defaultOpening || 'envelope',
        supportedOpenings: ['envelope', 'royal_door', 'gold_foil', 'scroll'],
        highlights: ['Custom HTML/CSS/JS', '3D & Foil Effects', 'Exact Print Export'],
        defaultLanguage: VALID_LANGUAGES.includes(b.defaultLanguage)
          ? b.defaultLanguage
          : baseTemplate?.defaultLanguage || 'English',
        featured: Boolean(b.featured),
        active: b.active !== false,
        sortOrder: wedding.templates.length + 1,
        sections: {
          openingScreen: true,
          countdown: true,
          couplePhotos: true,
          events: true,
          venueMap: true,
          gallery: true,
          rsvp: true,
          guestWishes: true,
          qrCode: true,
        },
        codeStudioEnabled: false,
        codeVersion: 0,
        createdAt: now,
        updatedAt: now,
      };

      let starterFiles = generateStarterCodeFiles(newTemplate, templateType);
      let clonedAssets: WeddingTemplateCodeAsset[] = [];

      if (mode === 'clone' && baseTemplate) {
        const sourceProject = ensureCodeProjectForTemplate(wedding, baseTemplate, actor);
        const srcFiles = sourceProject.publishedFiles || sourceProject.draftFiles;
        const parsedJson = parseTemplateJsonSafe(srcFiles.templateJson);
        const updatedJsonObj = {
          ...(parsedJson.config || {}),
          name: newTemplate.name,
          slug: newTemplate.slug,
          category: newTemplate.category,
          templateType,
        };
        starterFiles = {
          ...srcFiles,
          templateJson: JSON.stringify(updatedJsonObj, null, 2),
        };
        clonedAssets = (sourceProject.assets || []).map((a) => ({
          ...a,
          id: `wasset-${crypto.randomUUID().slice(0, 8)}`,
        }));
      } else if (mode === 'import' && b.files && typeof b.files === 'object') {
        starterFiles = sanitizeCodeFilesPayload(b.files, starterFiles);
      }

      const project: WeddingTemplateCodeProject = {
        id: `wcode-${crypto.randomUUID().slice(0, 8)}`,
        templateId: newTemplate.id,
        templateSlug: newTemplate.slug,
        name: newTemplate.name,
        templateType,
        status: 'draft',
        activeVersion: 0,
        draftFiles: starterFiles,
        publishedFiles: undefined,
        assets: clonedAssets,
        versions: [
          {
            versionNumber: 1,
            status: 'draft',
            notes:
              mode === 'clone'
                ? `Cloned from ${baseTemplate?.name || 'existing template'}`
                : mode === 'import'
                  ? 'Imported from JSON template source package'
                  : `Created new ${templateType} template in Code Studio`,
            createdBy: actor,
            createdAt: now,
            files: { ...starterFiles },
            assets: [...clonedAssets],
          },
        ],
        createdAt: now,
        updatedAt: now,
        updatedBy: actor,
      };

      newTemplate.codeProjectId = project.id;
      newTemplate.customizableSchema = extractCustomizableSchema(starterFiles.templateJson);

      wedding.templates.unshift(newTemplate);
      wedding.templateCodeProjects = wedding.templateCodeProjects || [];
      wedding.templateCodeProjects.unshift(project);

      logActivity(
        actor,
        'CREATE_CODE_TEMPLATE',
        'Template Code Studio',
        `${mode.toUpperCase()} template ${newTemplate.name} (${newTemplate.slug})`,
        req
      );
      saveDb(db);
      res.status(201).json({ ok: true, template: newTemplate, project });
    }
  );

  // 8.4 Save draft code files (with optional version snapshot)
  app.put(
    '/api/admin/wedding/code-studio/projects/:templateId/draft',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const b = req.body || {};

      const nextFiles = sanitizeCodeFilesPayload(b.files, project.draftFiles);
      if (VALID_CODE_TEMPLATE_TYPES.includes(b.templateType)) {
        project.templateType = b.templateType;
        tpl.templateType = b.templateType;
      }

      const now = new Date().toISOString();
      project.draftFiles = nextFiles;
      project.updatedAt = now;
      project.updatedBy = actor;

      const createSnapshot = b.createSnapshot !== false;
      if (createSnapshot) {
        const nextVersionNumber =
          project.versions.reduce((max, v) => Math.max(max, v.versionNumber), 0) + 1;
        project.versions.unshift({
          versionNumber: nextVersionNumber,
          status: 'draft',
          notes:
            sanitizeString(b.note || b.notes, 200) ||
            `Draft saved (${new Date(now).toLocaleTimeString()})`,
          createdBy: actor,
          createdAt: now,
          files: { ...nextFiles },
          assets: [...project.assets],
        });
        if (project.versions.length > 35) {
          project.versions = project.versions.slice(0, 35);
        }
      }

      logActivity(
        actor,
        'SAVE_CODE_TEMPLATE_DRAFT',
        'Template Code Studio',
        `Saved draft for ${tpl.name} (${tpl.slug})`,
        req
      );
      saveDb(db);
      res.json({ ok: true, template: tpl, project });
    }
  );

  // 8.5 Publish draft to live marketplace & customer builder (with automatic backup)
  app.post(
    '/api/admin/wedding/code-studio/projects/:templateId/publish',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const b = req.body || {};

      const filesToPublish = b.files
        ? sanitizeCodeFilesPayload(b.files, project.draftFiles)
        : { ...project.draftFiles };

      const parsedJson = parseTemplateJsonSafe(filesToPublish.templateJson);
      if (parsedJson.error || !parsedJson.config) {
        res.status(400).json({
          error: `Cannot publish: template.json is invalid (${parsedJson.error || 'Malformed JSON'}).`,
        });
        return;
      }

      const now = new Date().toISOString();
      let maxVer = project.versions.reduce((max, v) => Math.max(max, v.versionNumber), 0);

      // Automatic backup of currently published version before overwriting
      if (project.publishedFiles && project.activeVersion > 0) {
        maxVer += 1;
        project.versions.unshift({
          versionNumber: maxVer,
          status: 'backup',
          notes: `Auto-backup of live v${project.activeVersion} before publishing update`,
          createdBy: actor,
          createdAt: now,
          files: { ...project.publishedFiles },
          assets: [...project.assets],
        });
      }

      maxVer += 1;
      const newLiveVersion = (project.activeVersion || 0) + 1;
      project.draftFiles = { ...filesToPublish };
      project.publishedFiles = { ...filesToPublish };
      project.activeVersion = newLiveVersion;
      project.status = 'published';
      project.publishedAt = now;
      project.updatedAt = now;
      project.updatedBy = actor;

      const meta = parsedJson.config;
      if (VALID_CODE_TEMPLATE_TYPES.includes(b.templateType)) {
        project.templateType = b.templateType;
      } else if (
        meta.templateType &&
        VALID_CODE_TEMPLATE_TYPES.includes(meta.templateType)
      ) {
        project.templateType = meta.templateType;
      }

      project.versions.unshift({
        versionNumber: maxVer,
        status: 'published',
        notes: sanitizeString(b.note || b.notes, 200) || `Published live release v${newLiveVersion}`,
        createdBy: actor,
        createdAt: now,
        files: { ...filesToPublish },
        assets: [...project.assets],
      });
      if (project.versions.length > 40) {
        project.versions = project.versions.slice(0, 40);
      }

      // Sync safe metadata from template.json back to WeddingTemplate without breaking slugs/IDs
      if (typeof meta.name === 'string' && meta.name.trim().length >= 2) {
        tpl.name = sanitizeString(meta.name, 90);
        project.name = tpl.name;
      }
      if (meta.category && VALID_CATEGORIES.includes(meta.category)) {
        tpl.category = meta.category;
      }
      if (meta.tier && VALID_TIERS.includes(meta.tier)) {
        tpl.tier = meta.tier;
      }
      if (typeof meta.primaryColor === 'string') {
        tpl.primaryColor = sanitizeHexColor(meta.primaryColor, tpl.primaryColor);
      }
      if (typeof meta.secondaryColor === 'string') {
        tpl.secondaryColor = sanitizeHexColor(meta.secondaryColor, tpl.secondaryColor);
      }
      if (typeof meta.canvasColor === 'string') {
        tpl.canvasColor = sanitizeHexColor(meta.canvasColor, tpl.canvasColor);
      }
      if (typeof meta.textColor === 'string') {
        tpl.textColor = sanitizeHexColor(meta.textColor, tpl.textColor);
      }
      tpl.templateType = project.templateType;
      tpl.codeStudioEnabled = true;
      tpl.codeProjectId = project.id;
      tpl.codeVersion = newLiveVersion;
      tpl.customizableSchema = extractCustomizableSchema(filesToPublish.templateJson);
      tpl.updatedAt = now;

      logActivity(
        actor,
        'PUBLISH_CODE_TEMPLATE',
        'Template Code Studio',
        `Published ${tpl.name} (${tpl.slug}) live release v${newLiveVersion}`,
        req
      );
      saveDb(db);
      res.json({ ok: true, template: tpl, project });
    }
  );

  // 8.6 Rollback to any previous version (either restore to draft or publish immediately)
  app.post(
    '/api/admin/wedding/code-studio/projects/:templateId/rollback',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const b = req.body || {};
      const targetVersionNumber = Number(b.versionNumber);
      const publishNow = Boolean(b.publishNow);

      const target = project.versions.find((v) => v.versionNumber === targetVersionNumber);
      if (!target) {
        res.status(404).json({ error: 'Target template version not found.' });
        return;
      }

      const now = new Date().toISOString();
      let maxVer = project.versions.reduce((max, v) => Math.max(max, v.versionNumber), 0);

      // Backup current state before rollback
      if (publishNow && project.publishedFiles) {
        maxVer += 1;
        project.versions.unshift({
          versionNumber: maxVer,
          status: 'backup',
          notes: `Auto-backup before rollback to snapshot #${target.versionNumber}`,
          createdBy: actor,
          createdAt: now,
          files: { ...project.publishedFiles },
          assets: [...project.assets],
        });
      }

      project.draftFiles = { ...target.files };
      project.updatedAt = now;
      project.updatedBy = actor;

      maxVer += 1;
      if (publishNow) {
        const nextLiveVer = (project.activeVersion || 0) + 1;
        project.publishedFiles = { ...target.files };
        project.activeVersion = nextLiveVer;
        project.status = 'published';
        project.publishedAt = now;
        tpl.codeStudioEnabled = true;
        tpl.codeVersion = nextLiveVer;
        tpl.customizableSchema = extractCustomizableSchema(target.files.templateJson);
        tpl.updatedAt = now;
      }

      const rollbackRecord: WeddingTemplateCodeVersion = {
        versionNumber: maxVer,
        status: publishNow ? 'published' : 'draft',
        notes: `Rolled back ${publishNow ? 'live & draft' : 'draft'} to snapshot #${target.versionNumber}`,
        createdBy: actor,
        createdAt: now,
        files: { ...target.files },
        assets: [...project.assets],
      };
      project.versions.unshift(rollbackRecord);

      logActivity(
        actor,
        'ROLLBACK_CODE_TEMPLATE',
        'Template Code Studio',
        `Rolled back ${tpl.name} to snapshot #${target.versionNumber} (publishNow=${publishNow})`,
        req
      );
      saveDb(db);
      res.json({ ok: true, template: tpl, project });
    }
  );

  // 8.7 Toggle live Code Studio override on/off (allows reverting an existing built-in template safely)
  app.post(
    '/api/admin/wedding/code-studio/projects/:templateId/toggle-code-mode',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const enabled = Boolean(req.body?.enabled);
      if (enabled && !project.publishedFiles) {
        res.status(400).json({ error: 'Publish this code project first before activating live code mode.' });
        return;
      }
      tpl.codeStudioEnabled = enabled;
      tpl.updatedAt = new Date().toISOString();
      logActivity(
        actor,
        'TOGGLE_CODE_TEMPLATE_MODE',
        'Template Code Studio',
        `${enabled ? 'Enabled' : 'Disabled'} live Code Studio renderer for ${tpl.name}`,
        req
      );
      saveDb(db);
      res.json({ ok: true, template: tpl, project });
    }
  );

  // 8.8 Secure Multi-Type Template Asset Upload (images, ornaments/SVG, music, videos, fonts)
  app.post(
    '/api/admin/wedding/code-studio/projects/:templateId/assets',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const b = req.body || {};
      const folder: WeddingTemplateCodeAssetFolder = VALID_CODE_ASSET_FOLDERS.includes(b.folder)
        ? b.folder
        : 'images';
      const dataUrl = typeof b.dataUrl === 'string' ? b.dataUrl : '';
      const rawName = sanitizeString(b.name, 80) || 'asset';
      const replaceAssetId = sanitizeString(b.replaceAssetId, 60);

      const match = /^data:([a-z0-9.+\-\/]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Invalid base64 data URL payload.' });
        return;
      }

      const declaredMime = match[1].toLowerCase();
      const rawBuffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
      const detected = detectCodeAssetBuffer(rawBuffer, folder, declaredMime);
      if (!detected) {
        res.status(400).json({
          error: `Unsupported or oversized file for assets/${folder}/. Check file signature and size limits (Images ≤ 5MB, Ornaments ≤ 2MB, Music ≤ 6MB, Video ≤ 8MB, Fonts ≤ 4MB).`,
        });
        return;
      }

      const finalBuffer = detected.sanitizedBuffer || rawBuffer;
      const safeSlug = normalizeCustomSlug(tpl.slug) || 'template';
      const baseLabel =
        rawName
          .replace(/\.[^.]+$/, '')
          .toLowerCase()
          .replace(/[^a-z0-9_-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40) || 'asset';
      const diskFilename = `${baseLabel}-${crypto.randomBytes(5).toString('hex')}.${detected.ext}`;

      const targetDir = path.resolve(templateAssetsRootDir, safeSlug, folder);
      if (!targetDir.startsWith(templateAssetsRootDir + path.sep)) {
        res.status(400).json({ error: 'Invalid asset folder destination.' });
        return;
      }
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      const destPath = path.resolve(targetDir, diskFilename);
      if (!destPath.startsWith(targetDir + path.sep)) {
        res.status(400).json({ error: 'Invalid asset filename.' });
        return;
      }

      fs.writeFileSync(destPath, finalBuffer);

      const publicUrl = `/uploads/wedding-templates/${safeSlug}/${folder}/${diskFilename}`;
      const now = new Date().toISOString();
      const logicalName = `${baseLabel}.${detected.ext}`;

      let assetRecord: WeddingTemplateCodeAsset;
      const existingIdx = replaceAssetId
        ? project.assets.findIndex((a) => a.id === replaceAssetId)
        : -1;

      if (existingIdx >= 0) {
        const old = project.assets[existingIdx];
        if (old.url.startsWith('/uploads/wedding-templates/')) {
          const oldRel = old.url.replace(/^\/uploads\/wedding-templates\//, '');
          const oldPath = path.resolve(templateAssetsRootDir, oldRel);
          if (oldPath.startsWith(templateAssetsRootDir + path.sep) && fs.existsSync(oldPath)) {
            try {
              fs.unlinkSync(oldPath);
            } catch {
              // Non-fatal cleanup
            }
          }
        }
        assetRecord = {
          ...old,
          folder,
          name: old.name,
          url: publicUrl,
          mime: detected.mime,
          sizeBytes: finalBuffer.length,
          uploadedAt: now,
        };
        project.assets[existingIdx] = assetRecord;
      } else {
        assetRecord = {
          id: `wasset-${crypto.randomUUID().slice(0, 8)}`,
          folder,
          name: logicalName,
          url: publicUrl,
          mime: detected.mime,
          sizeBytes: finalBuffer.length,
          uploadedAt: now,
        };
        project.assets.unshift(assetRecord);
      }
      project.updatedAt = now;
      project.updatedBy = actor;

      logActivity(
        actor,
        'UPLOAD_CODE_TEMPLATE_ASSET',
        'Template Code Studio',
        `Uploaded ${folder}/${assetRecord.name} (${finalBuffer.length} bytes) to ${tpl.slug}`,
        req
      );
      saveDb(db);
      res.status(201).json({ ok: true, asset: assetRecord, assets: project.assets });
    }
  );

  // 8.9 Delete Template Asset (with safe confined file cleanup)
  app.delete(
    '/api/admin/wedding/code-studio/projects/:templateId/assets/:assetId',
    requireAdminAuth,
    requireCodeStudioAdmin,
    (req: AdminAuthedRequest, res) => {
      const db = getDb();
      const wedding = ensureWeddingStore(db);
      const tpl = wedding.templates.find(
        (t) => t.id === req.params.templateId || t.slug === req.params.templateId
      );
      if (!tpl) {
        res.status(404).json({ error: 'Wedding template not found.' });
        return;
      }
      const actor = req.adminUser || 'admin';
      const project = ensureCodeProjectForTemplate(wedding, tpl, actor);
      const asset = project.assets.find((a) => a.id === req.params.assetId);
      if (!asset) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }

      if (asset.url.startsWith('/uploads/wedding-templates/')) {
        const rel = asset.url.replace(/^\/uploads\/wedding-templates\//, '');
        const resolved = path.resolve(templateAssetsRootDir, rel);
        if (resolved.startsWith(templateAssetsRootDir + path.sep) && fs.existsSync(resolved)) {
          try {
            fs.unlinkSync(resolved);
          } catch {
            // Non-fatal
          }
        }
      }

      project.assets = project.assets.filter((a) => a.id !== req.params.assetId);
      project.updatedAt = new Date().toISOString();
      project.updatedBy = actor;

      logActivity(
        actor,
        'DELETE_CODE_TEMPLATE_ASSET',
        'Template Code Studio',
        `Deleted asset ${asset.folder}/${asset.name} from ${tpl.slug}`,
        req
      );
      saveDb(db);
      res.json({ ok: true, assets: project.assets });
    }
  );
}
