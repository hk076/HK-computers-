export type WeddingCategorySlug = 'hindu' | 'muslim' | 'christian' | 'other';

export type WeddingTemplateSlug =
  // Hindu (5)
  | 'royal-red-gold'
  | 'traditional-ganesh-blessings'
  | 'floral-elegance'
  | 'minimal-modern'
  | 'rajwada-royal-wedding'
  // Real Indian Printed Wedding Card Inspired Collection (5)
  | 'shubh-vivah-patrika'
  | 'rajwadi-kankotri'
  | 'malwi-mangal-patrika'
  | 'mayur-shehnai-booklet'
  | 'swarna-mandala-parinay'
  // Interactive Cinematic Wedding Website Collection (5)
  | 'royal-maroon-envelope'
  | 'floral-ivory-luxury'
  | 'royal-palace-wedding'
  | 'modern-minimal-wedding'
  | 'cinematic-story-wedding'
  // Authentic Indian Local Printed Wedding Card Collection (10)
  | 'local-black-gold-royal'
  | 'local-maroon-floral'
  | 'local-cream-gold-royal'
  | 'local-red-gold-traditional'
  | 'local-printing-press'
  | 'local-multipage-royal-booklet'
  | 'local-cream-floral-family'
  | 'local-royal-palace-mandap'
  | 'local-hindi-typography-card'
  | 'local-custom-family-card'
  // Muslim (5)
  | 'emerald-nikah'
  | 'crescent-gold'
  | 'floral-nikah'
  | 'arabesque-elegance'
  | 'noor'
  // Christian (5)
  | 'ivory-garden'
  | 'midnight-elegance'
  | 'white-roses'
  | 'beach-wedding'
  | 'modern-vows';

export interface WeddingStoryMilestone {
  id: string;
  year: string;
  title: string;
  titleHi?: string;
  description: string;
  descriptionHi?: string;
  photoUrl?: string;
}

export type WeddingTraditionalMotif =
  | 'ganesh'
  | 'kalash'
  | 'peacock'
  | 'shehnai'
  | 'mandala'
  | 'couple_illustration'
  | 'floral_toran';

export type WeddingHindiWritingStyle =
  | 'paramparik'
  | 'dharmik'
  | 'rajasthani'
  | 'malwi'
  | 'adhunik'
  | 'shahi'
  | 'saral_bhavpurn';

export interface WeddingFamilyDetails {
  groomGrandparents?: string;
  brideGrandparents?: string;
  groomParents?: string;
  brideParents?: string;
  groomSiblings?: string;
  brideSiblings?: string;
  relativesVineet?: string;
  darshanabhilashi?: string;
  balAagrah?: string;
  familyInviteLine?: string;
  contactPersons?: string;
}

export type WeddingPackageTier = 'basic' | 'premium' | 'royal' | 'luxury';

export type WeddingOrderStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'paid'
  | 'processing'
  | 'revision_requested'
  | 'approved'
  | 'published'
  | 'expired'
  | 'cancelled';

export type WeddingPaymentStatus =
  | 'unpaid'
  | 'awaiting_verification'
  | 'paid'
  | 'failed'
  | 'refunded';

export type WeddingInvitationStatus =
  | 'draft'
  | 'pending_review'
  | 'published'
  | 'expired'
  | 'unpublished';

export type WeddingPaymentGateway = 'razorpay' | 'manual_upi';

export type WeddingLanguage = 'English' | 'Hindi' | 'Hinglish' | 'Urdu + English';

export type WeddingOpeningStyle =
  | 'envelope'
  | 'royal_door'
  | 'scroll'
  | 'floral'
  | 'ring'
  | 'curtain'
  | 'palace'
  | 'gold_foil'
  | 'book';

export type WeddingTypographyStyle = 'editorial' | 'royal' | 'modern' | 'script';

export type WeddingTextPresetId =
  | 'royal-gold-3d'
  | 'classic-maroon'
  | 'ivory-engraved'
  | 'metallic-silver'
  | 'copper-royal'
  | 'floral-romantic'
  | 'elegant-hindi'
  | 'modern-minimal'
  | 'cinematic-glow'
  | 'traditional-wedding';

export type WeddingTextFinish =
  | 'solid'
  | 'gradient'
  | 'gold_foil'
  | 'silver_foil'
  | 'copper_foil';

export type WeddingTextEffect3D =
  | 'none'
  | 'emboss'
  | 'engraved'
  | 'extruded_3d'
  | 'double_shadow'
  | 'glow'
  | 'outline';

export type WeddingTextAnimation =
  | 'none'
  | 'shimmer'
  | 'light_sweep'
  | 'float'
  | 'fade'
  | 'typewriter'
  | 'reveal'
  | 'slide'
  | 'letter_by_letter';

export interface WeddingTextStyleConfig {
  presetId?: WeddingTextPresetId;
  fontFamilyEn?: string;
  fontFamilyHi?: string;
  fontSizeScale?: number; // 0.8 to 1.35
  color?: string;
  gradientTo?: string;
  finish?: WeddingTextFinish;
  effect3d?: WeddingTextEffect3D;
  extrusionDepth?: number; // 1 to 5 (readable safe range)
  shadowIntensity?: number; // 0 to 100
  glowColor?: string;
  outlineColor?: string;
  letterSpacingEm?: number; // -0.02 to 0.2
  lineHeight?: number; // 0.95 to 1.6
  align?: 'left' | 'center' | 'right';
  rotationDeg?: number; // -6 to 6
  opacity?: number; // 0.65 to 1
  animation?: WeddingTextAnimation;
}

export type WeddingMusicStartMode = 'on_envelope_open' | 'manual_only' | 'on_scroll';

export interface WeddingTemplateMusicSetting {
  enabled: boolean;
  trackId: string;
  customMusicUrl?: string;
  customMusicTitle?: string;
  volume?: number; // 0 to 1
  startAtSec?: number; // 0 to 300
  startMode?: WeddingMusicStartMode;
  durationSec?: number; // 0 = continuous loop
}

export type WeddingBackgroundStyle =
  | 'silk'
  | 'parchment'
  | 'botanical'
  | 'starlight'
  | 'minimal';

export type WeddingTemplateBadge = 'Trending' | 'Best Seller' | 'New Design' | '';

export interface WeddingCategory {
  id: string;
  slug: WeddingCategorySlug;
  name: string;
  hindiName: string;
  tagline: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface WeddingTemplateSectionConfig {
  openingScreen: boolean;
  countdown: boolean;
  couplePhotos: boolean;
  events: boolean;
  venueMap: boolean;
  gallery: boolean;
  rsvp: boolean;
  guestWishes: boolean;
  qrCode: boolean;
}

export type WeddingStyleTag =
  | 'royal'
  | 'floral'
  | 'minimal'
  | 'seasonal'
  | 'traditional'
  | 'modern'
  | 'trending'
  | 'new'
  | 'bestseller'
  | 'indian_heritage'
  | 'interactive_website'
  | 'indian_local_print';

export type WeddingDisplayMode = 'digital' | 'print';

export type WeddingCardBorderStyle =
  | 'double_gold_foil'
  | 'mughal_jharokha'
  | 'printing_press_double'
  | 'floral_botanical'
  | 'lotus_embossed'
  | 'mandap_temple'
  | 'minimal_hairline';

export type WeddingCardPaperTexture =
  | 'obsidian_velvet'
  | 'maroon_brocade'
  | 'handmade_cream'
  | 'vermilion_silk'
  | 'ivory_linen'
  | 'press_cotton'
  | 'royal_parchment';

export type WeddingCardPageType =
  | 'cover'
  | 'ganesh'
  | 'couple'
  | 'events'
  | 'haldi'
  | 'mehendi'
  | 'baraat'
  | 'ceremony'
  | 'preetibhoj'
  | 'family'
  | 'venue'
  | 'closing'
  | 'custom';

export type WeddingHindiHeadingPresetId =
  | 'shubh-vivah'
  | 'mangal-parinay'
  | 'vivahotsav'
  | 'shubh-lagna'
  | 'preetibhoj'
  | 'baraat'
  | 'sadar-aamantran';

export interface WeddingCardPage {
  id: string;
  pageNumber?: number;
  type: WeddingCardPageType;
  title: string;
  titleHi?: string;
  heading?: string;
  subtitle?: string;
  body?: string;
  footerNote?: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  borderStyle?: WeddingCardBorderStyle;
  paperTexture?: WeddingCardPaperTexture;
  motif?: WeddingTraditionalMotif | 'none';
  imageUrl?: string;
  fontFamilyHi?: string;
  fontFamilyEn?: string;
  textEffect?: WeddingTextEffect3D;
  textFinish?: WeddingTextFinish;
  enabled?: boolean;
}

export type WeddingTemplateCodeType =
  | 'digital_website'
  | 'printable_pdf'
  | 'png_jpg_card'
  | 'hybrid_qr';

export type WeddingTemplateCodeAssetFolder =
  | 'music'
  | 'images'
  | 'videos'
  | 'ornaments'
  | 'fonts';

export interface WeddingTemplateCustomizableSchema {
  bride_name: boolean;
  groom_name: boolean;
  wedding_date: boolean;
  wedding_time?: boolean;
  venue: boolean;
  venue_city?: boolean;
  family_details: boolean;
  events?: boolean;
  photos: boolean;
  music: boolean;
  text_color: boolean;
  font_style: boolean;
  animations: boolean;
  rsvp?: boolean;
  qr_code?: boolean;
}

export interface WeddingTemplateAudioSceneConfig {
  scene: 'global' | 'opening' | 'card_reveal' | 'events' | 'gallery' | 'rsvp';
  trackId?: string;
  audioUrl?: string;
  volume?: number; // 0 to 1
  loop?: boolean;
  fadeInMs?: number; // default 3000
  fadeOutMs?: number; // default 450
  startAtSec?: number;
}

export interface WeddingTemplateCodeAsset {
  id: string;
  name: string;
  folder: WeddingTemplateCodeAssetFolder;
  url: string;
  mime: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface WeddingTemplateCodeFiles {
  indexHtml: string;
  stylesCss: string;
  animationsCss: string;
  scriptJs: string;
  templateJson: string;
  ornamentsSvg: string;
}

export interface WeddingTemplateCodeVersion {
  versionNumber: number;
  createdAt: string;
  createdBy: string;
  notes: string;
  status: 'draft' | 'published' | 'backup';
  files: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
}

export interface WeddingTemplateCodeProject {
  id: string;
  templateId: string;
  templateSlug: string;
  name: string;
  templateType: WeddingTemplateCodeType;
  status: 'draft' | 'published';
  activeVersion: number;
  draftFiles: WeddingTemplateCodeFiles;
  publishedFiles?: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
  versions: WeddingTemplateCodeVersion[];
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  publishedAt?: string;
}

export interface WeddingTemplatePublishedCode {
  templateType: WeddingTemplateCodeType;
  versionNumber: number;
  files: WeddingTemplateCodeFiles;
  assets: WeddingTemplateCodeAsset[];
  publishedAt?: string;
}

export interface WeddingTemplate {
  id: string;
  slug: WeddingTemplateSlug;
  name: string;
  hindiName?: string;
  collection?: 'classic' | 'indian_heritage' | 'interactive_website' | 'indian_local_print';
  templateType?: WeddingTemplateCodeType;
  codeStudioEnabled?: boolean;
  codeProjectId?: string;
  codeVersion?: number;
  customizableSchema?: WeddingTemplateCustomizableSchema;
  publishedCode?: WeddingTemplatePublishedCode;
  category: WeddingCategorySlug;
  tier: WeddingPackageTier;
  featured: boolean;
  active: boolean;
  badge?: WeddingTemplateBadge;
  styleTags?: WeddingStyleTag[];
  defaultOpening?: WeddingOpeningStyle;
  supportedOpenings?: WeddingOpeningStyle[];
  defaultMotif?: WeddingTraditionalMotif;
  defaultBookletMode?: boolean;
  artworkUrl?: string;
  highlights?: string[];
  tagline: string;
  description: string;
  layoutStyle: string;
  primaryColor: string;
  secondaryColor: string;
  canvasColor: string;
  textColor: string;
  thumbnailUrl: string;
  blessingText: string;
  defaultLanguage: WeddingLanguage;
  sections: WeddingTemplateSectionConfig;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface WeddingPackage {
  id: string;
  slug: WeddingPackageTier | string;
  name: string;
  subtitle: string;
  priceInr: number;
  durationDays: number;
  popular: boolean;
  active: boolean;
  features: string[];
  allowGallery: boolean;
  allowCountdown: boolean;
  allowMaps: boolean;
  allowQr: boolean;
  allowWhatsappShare: boolean;
  allowRsvp: boolean;
  allowGuestWishes: boolean;
  allowPersonalizedGuests?: boolean;
  allowGuestReminders?: boolean;
  maxEvents: number;
  maxGalleryPhotos: number;
  sortOrder: number;
}

export interface WeddingAddon {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceInr: number;
  category: 'design' | 'content' | 'hosting' | 'media';
  active: boolean;
  sortOrder: number;
}

export interface WeddingCoupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderInr: number;
  maxDiscountInr?: number;
  active: boolean;
  expiresAt?: string;
  usageCount: number;
}

export interface WeddingTestimonial {
  id: string;
  coupleName: string;
  city: string;
  templateName: string;
  quote: string;
  rating: number;
  active: boolean;
  createdAt: string;
}

export interface WeddingFaq {
  id: string;
  question: string;
  answer: string;
  active: boolean;
  sortOrder: number;
}

export interface WeddingLandingSettings {
  heroHeadline: string;
  heroSubheadline: string;
  deliveryTimeline: string;
  editingPolicy: string;
  hostingPolicy: string;
  refundPolicySummary: string;
  finalCtaHeadline: string;
  finalCtaSubheadline: string;
}

export interface WeddingEvent {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  dressCode?: string;
  icon?: string;
  imageUrl?: string;
  sortOrder: number;
}

export interface WeddingPhoto {
  id: string;
  url: string;
  caption: string;
  sortOrder: number;
}

export interface WeddingInvitation {
  id: string;
  slug: string;
  userId: string;
  templateId: string;
  templateSlug: WeddingTemplateSlug;
  packageId: string;
  category: WeddingCategorySlug;
  status: WeddingInvitationStatus;
  // Couple
  weddingTitle?: string;
  groomName: string;
  brideName: string;
  groomPhoto: string;
  bridePhoto: string;
  couplePhoto: string;
  secondaryPhoto?: string;
  // Family
  groomParents: string;
  brideParents: string;
  familyMessage: string;
  familyDetails?: WeddingFamilyDetails;
  // Traditional Indian Patrika, Local Printed Card & Multi-Page Booklet Options
  bookletMode?: boolean;
  defaultDisplayMode?: WeddingDisplayMode;
  customPages?: WeddingCardPage[];
  cardBorderStyle?: WeddingCardBorderStyle;
  cardPaperTexture?: WeddingCardPaperTexture;
  hindiHeadingPreset?: WeddingHindiHeadingPresetId;
  traditionalMotif?: WeddingTraditionalMotif;
  ganeshVandana?: string;
  closingBlessing?: string;
  guestAddressLine?: string;
  hindiWritingStyle?: WeddingHindiWritingStyle;
  // Wedding Core
  weddingDate: string;
  weddingTime: string;
  weddingVenue: string;
  venueCity: string;
  googleMapsLink: string;
  venueDirections?: string;
  // Events, Story & Gallery
  events: WeddingEvent[];
  storyMilestones?: WeddingStoryMilestone[];
  galleryPhotos: WeddingPhoto[];
  // Personalization
  language: WeddingLanguage;
  bilingualEnabled?: boolean;
  invitationMessageEn?: string;
  invitationMessageHi?: string;
  greetingStyle?: WeddingGreetingStyle;
  themeColor: string;
  typographyStyle?: WeddingTypographyStyle;
  textStyle?: WeddingTextStyleConfig;
  backgroundStyle?: WeddingBackgroundStyle;
  openingStyle?: WeddingOpeningStyle;
  showGaneshVandana?: boolean;
  musicEnabled?: boolean;
  musicTrack?: string;
  musicUrl?: string;
  musicCustomTitle?: string;
  musicVolume?: number; // 0 to 1
  musicStartSec?: number; // 0 to 300
  musicStartMode?: WeddingMusicStartMode;
  musicDurationSec?: number; // 0 = continuous loop
  templateMusicMap?: Record<string, WeddingTemplateMusicSetting>;
  customMessage: string;
  whatsappNumber: string;
  // Feature Toggles
  rsvpEnabled: boolean;
  rsvpQuestions?: string[];
  guestWishesEnabled: boolean;
  isDemo?: boolean;
  // Lifecycle
  viewCount: number;
  publishedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeddingOrderAddonItem {
  id: string;
  name: string;
  priceInr: number;
}

export interface WeddingOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  invitationId: string;
  invitationSlug: string;
  templateId: string;
  templateName: string;
  packageId: string;
  packageName: string;
  durationDays: number;
  addonIds?: string[];
  addons?: WeddingOrderAddonItem[];
  subtotalInr?: number;
  couponCode?: string;
  discountInr?: number;
  amountInr: number;
  paymentGateway: WeddingPaymentGateway;
  paymentStatus: WeddingPaymentStatus;
  orderStatus: WeddingOrderStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export interface WeddingPayment {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  gateway: WeddingPaymentGateway;
  amountInr: number;
  currency: string;
  transactionId: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  upiUtrNumber?: string;
  status: WeddingPaymentStatus;
  verifiedAt?: string;
  notes: string;
  createdAt: string;
}

export interface WeddingRsvp {
  id: string;
  invitationId: string;
  guestId?: string;
  guestTokenId?: string;
  guestName: string;
  guestPhone?: string;
  guestCount: number;
  attendance: 'attending' | 'not_attending' | 'maybe';
  selectedEvents?: string[];
  customAnswers?: Record<string, string>;
  message: string;
  createdAt: string;
}

export type WeddingGuestCategory = 'family' | 'friends' | 'relatives' | 'business' | 'other';

export type WeddingGuestInvitationStatus =
  | 'not_sent'
  | 'ready'
  | 'sent'
  | 'rsvp_received'
  | 'confirmed'
  | 'declined'
  | 'reminder_pending';

export type WeddingGuestRsvpStatus = 'pending' | 'confirmed' | 'declined' | 'maybe';

export type WeddingGreetingStyle =
  | 'royal_hindi'
  | 'warm_english'
  | 'bilingual_grand'
  | 'minimal_editorial';

export type WeddingReminderType =
  | 'invitation_followup'
  | 'rsvp_followup'
  | 'event_reminder'
  | 'custom';

export type WeddingReminderStatus = 'pending' | 'completed' | 'cancelled';

export interface WeddingGuest {
  id: string;
  invitationId: string;
  userId: string;
  guestName: string;
  familyName?: string;
  whatsappNumber: string;
  address?: string;
  category: WeddingGuestCategory;
  notes?: string;
  language: WeddingLanguage;
  greetingStyle?: WeddingGreetingStyle;
  selectedEventIds: string[];
  invitationStatus: WeddingGuestInvitationStatus;
  manualDelivered?: boolean;
  sentAt?: string;
  rsvpStatus: WeddingGuestRsvpStatus;
  rsvpGuestCount?: number;
  rsvpAt?: string;
  reminderDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeddingGuestToken {
  id: string;
  guestId: string;
  invitationId: string;
  token: string;
  revoked: boolean;
  openCount: number;
  lastOpenedAt?: string;
  createdAt: string;
  revokedAt?: string;
}

export interface WeddingReminder {
  id: string;
  invitationId: string;
  guestId: string;
  userId: string;
  reminderType: WeddingReminderType;
  reminderDate: string; // YYYY-MM-DD
  reminderTime: string; // HH:mm
  notes?: string;
  message: string;
  status: WeddingReminderStatus;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Public-safe projection of a personalized guest returned when opening
 * /w/:slug?guest=<token>. Strictly excludes phone, address, notes, and PII.
 */
export interface PublicPersonalizedGuest {
  displayName: string;
  familyName?: string;
  greetingStyle: WeddingGreetingStyle;
  language: WeddingLanguage;
  selectedEventIds: string[];
  rsvpStatus: WeddingGuestRsvpStatus;
  token: string;
}

export interface WeddingGuestManagementSettings {
  personalizedInvitesEnabled: boolean;
  eligiblePackageIds: string[];
  rsvpGlobalEnabled: boolean;
  reminderSystemEnabled: boolean;
  bulkRemindersEnabled: boolean;
  enabledLanguages: WeddingLanguage[];
  defaultWhatsappMessageHi: string;
  defaultWhatsappMessageEn: string;
  defaultReminderMessageHi: string;
  defaultReminderMessageEn: string;
}

export interface WeddingGuestMessage {
  id: string;
  invitationId: string;
  guestName: string;
  message: string;
  approved: boolean;
  createdAt: string;
}

export interface WeddingCustomerUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface WeddingSettings {
  brandTitle: string;
  whatsappNumber: string;
  supportEmail: string;
  upiId: string;
  upiPayeeName: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  manualUpiEnabled: boolean;
  autoPublishOnVerifiedPayment: boolean;
  defaultExpiryGraceDays: number;
  currencySymbol: string;
  publicBaseUrl: string;
  landing?: WeddingLandingSettings;
  guestManagement?: WeddingGuestManagementSettings;
}

export interface WeddingDatabase {
  categories: WeddingCategory[];
  templates: WeddingTemplate[];
  packages: WeddingPackage[];
  addons?: WeddingAddon[];
  coupons?: WeddingCoupon[];
  testimonials?: WeddingTestimonial[];
  faqs?: WeddingFaq[];
  users: WeddingCustomerUser[];
  invitations: WeddingInvitation[];
  orders: WeddingOrder[];
  payments: WeddingPayment[];
  rsvps: WeddingRsvp[];
  guestMessages: WeddingGuestMessage[];
  guests?: WeddingGuest[];
  guestTokens?: WeddingGuestToken[];
  reminders?: WeddingReminder[];
  templateCodeProjects?: WeddingTemplateCodeProject[];
  settings: WeddingSettings;
}

export interface PublicWeddingCatalogPayload {
  categories: WeddingCategory[];
  templates: WeddingTemplate[];
  packages: WeddingPackage[];
  addons?: WeddingAddon[];
  testimonials?: WeddingTestimonial[];
  faqs?: WeddingFaq[];
  demoInvitations: WeddingInvitation[];
  settings: {
    brandTitle: string;
    whatsappNumber: string;
    supportEmail: string;
    upiId: string;
    upiPayeeName: string;
    razorpayEnabled: boolean;
    razorpayKeyId: string;
    manualUpiEnabled: boolean;
    currencySymbol: string;
    landing?: WeddingLandingSettings;
    guestManagement?: WeddingGuestManagementSettings;
  };
}

export interface PublicWeddingInvitePayload {
  invitation: WeddingInvitation;
  template: WeddingTemplate;
  pkg: WeddingPackage | null;
  guestMessages: WeddingGuestMessage[];
  rsvpCount: number;
  expired: boolean;
  whatsappSupport: string;
  personalizedGuest?: PublicPersonalizedGuest | null;
  guestTokenInvalid?: boolean;
}
