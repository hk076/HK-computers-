import type {
  WeddingGreetingStyle,
  WeddingGuestCategory,
  WeddingGuestInvitationStatus,
  WeddingLanguage,
  WeddingReminderType,
} from '../types/wedding.ts';

export type StudioUiLang = 'en' | 'hi';

export interface BilingualPair {
  en: string;
  hi: string;
}

/**
 * Editable Studio UI dictionary (Hindi & English).
 * Avoids unreliable runtime machine translation and supports crisp Devanagari typography.
 */
export const WEDDING_STUDIO_DICT = {
  // Navigation & Back controls
  back: { en: 'Back', hi: 'वापस जाएं' },
  backToStudio: { en: 'Back to Wedding Studio', hi: 'वेडिंग स्टूडियो पर वापस जाएं' },
  backToTemplates: { en: 'Back to Templates', hi: 'टेम्पलेट्स पर वापस जाएं' },
  backToCustomize: { en: 'Back to Customize', hi: 'कस्टमाइज़ पर वापस जाएं' },
  backToPreview: { en: 'Back to Preview', hi: 'प्रीव्यू पर वापस जाएं' },
  backToPackages: { en: 'Back to Packages', hi: 'पैकेज चुनने पर वापस जाएं' },
  backToDashboard: { en: 'Back to Dashboard', hi: 'डैशबोर्ड पर वापस जाएं' },
  backToInvitations: { en: 'Back to My Invitations', hi: 'मेरे निमंत्रणों पर वापस जाएं' },
  previousStep: { en: 'Previous Step', hi: 'पिछला चरण' },
  nextStep: { en: 'Next Step', hi: 'अगला चरण' },
  weddingStudio: { en: 'Wedding Studio', hi: 'वेडिंग स्टूडियो' },
  myDashboard: { en: 'My Dashboard', hi: 'मेरा डैशबोर्ड' },
  builderTitle: { en: 'Invitation Studio Builder', hi: 'विवाह निमंत्रण स्टूडियो बिल्डर' },
  guestManagement: { en: 'Personalized Guest Invitations', hi: 'व्यक्तिगत अतिथि निमंत्रण' },
  remindersTitle: { en: 'Guest Reminders', hi: 'अतिथि रिमाइंडर' },

  // Language switcher
  languageLabel: { en: 'Language', hi: 'भाषा' },
  hindiOption: { en: 'हिंदी', hi: 'हिंदी' },
  englishOption: { en: 'ENGLISH', hi: 'ENGLISH' },
  bilingualOption: { en: 'Bilingual (हिंदी + EN)', hi: 'द्विभाषी (हिंदी + EN)' },

  // Hero & Landing
  heroHeadline: {
    en: 'Your Wedding. Your Story. Beautifully Invited.',
    hi: 'आपकी शादी। आपकी कहानी। भव्य डिजिटल निमंत्रण।',
  },
  heroSubheadline: {
    en: 'Create a beautiful digital wedding invitation that your loved ones will remember.',
    hi: 'एक सुंदर और यादगार डिजिटल विवाह निमंत्रण बनाएं जिसे आपके अपने हमेशा याद रखें।',
  },
  createInvitationCta: { en: 'Create Your Invitation', hi: 'अपना निमंत्रण बनाएं' },
  exploreDesignsCta: { en: 'Explore Designs', hi: 'डिज़ाइन देखें' },
  watchDemoCta: { en: 'Watch Demo', hi: 'डेमो देखें' },
  myPortalCta: { en: 'My Invitations Portal', hi: 'मेरे निमंत्रण पोर्टल' },

  // Landing sections
  howItWorksKicker: { en: 'How It Works', hi: 'यह कैसे काम करता है' },
  howItWorksTitle: {
    en: 'From Template Choice to WhatsApp Sharing in 4 Simple Steps',
    hi: '4 आसान चरणों में टेम्पलेट से व्हाट्सएप शेयरिंग तक',
  },
  marketplaceKicker: { en: 'Premium Template Marketplace', hi: 'प्रीमियम टेम्पलेट कलेक्शन' },
  marketplaceTitle: {
    en: '15 Handcrafted Cultural & Editorial Wedding Suites',
    hi: '15 विशेष सांस्कृतिक एवं रॉयल विवाह निमंत्रण डिज़ाइन',
  },
  searchTemplatesPlaceholder: {
    en: 'Search royal, floral, nikah, Christian, minimal...',
    hi: 'रॉयल, फ्लोरल, निकाह, हिंदू, मिनिमल खोजें...',
  },
  pricingKicker: { en: 'Transparent Pricing Packages', hi: 'पारदर्शी पैकेज और मूल्य' },
  pricingTitle: {
    en: 'Choose the Perfect Digital Wedding Package',
    hi: 'अपनी शादी के लिए सही डिजिटल पैकेज चुनें',
  },
  faqKicker: { en: 'Frequently Asked Questions', hi: 'अक्सर पूछे जाने वाले प्रश्न' },
  faqTitle: {
    en: 'Everything Families Ask Before Ordering',
    hi: 'ऑर्डर करने से पहले परिवारों के प्रमुख सवाल',
  },

  // Builder Steps
  step1Short: { en: 'Template', hi: 'टेम्पलेट' },
  step1Title: { en: 'Choose Template', hi: 'टेम्पलेट चुनें' },
  step2Short: { en: 'Couple', hi: 'वर-वधू' },
  step2Title: { en: 'Couple Details', hi: 'वर-वधू विवरण' },
  step3Short: { en: 'Family', hi: 'परिवार' },
  step3Title: { en: 'Family Details', hi: 'परिवार एवं संदेश' },
  step4Short: { en: 'Events', hi: 'कार्यक्रम' },
  step4Title: { en: 'Wedding Events', hi: 'विवाह कार्यक्रम' },
  step5Short: { en: 'Venue', hi: 'स्थान' },
  step5Title: { en: 'Venue & Maps', hi: 'विवाह स्थल और मैप' },
  step6Short: { en: 'Photos', hi: 'फोटो' },
  step6Title: { en: 'Photos & Gallery', hi: 'फोटो गैलरी' },
  step7Short: { en: 'Style & Lang', hi: 'भाषा व शैली' },
  step7Title: { en: 'Language, Opening & Style', hi: 'भाषा, ओपनिंग एनिमेशन व शैली' },
  step8Short: { en: 'RSVP', hi: 'RSVP' },
  step8Title: { en: 'RSVP & Guest Controls', hi: 'RSVP और अतिथि सेटिंग्स' },
  step9Short: { en: 'Preview', hi: 'प्रीव्यू' },
  step9Title: { en: 'Live Preview', hi: 'लाइव प्रीव्यू' },
  step10Short: { en: 'Checkout', hi: 'पैकेज व भुगतान' },
  step10Title: { en: 'Package, Add-ons & Payment', hi: 'पैकेज, ऐड-ऑन और भुगतान' },

  // Builder common actions
  saveDraft: { en: 'Save Draft', hi: 'ड्राफ्ट सहेजें' },
  saving: { en: 'Saving...', hi: 'सहेजा जा रहा है...' },
  fullPreview: { en: 'Full Preview', hi: 'पूरा प्रीव्यू' },
  replayOpening: { en: 'Replay Opening', hi: 'ओपनिंग दोबारा देखें' },
  customizeThisDesign: { en: 'Customize This Design', hi: 'इस डिज़ाइन को कस्टमाइज़ करें' },
  livePreviewPane: { en: 'Live Preview', hi: 'लाइव प्रीव्यू' },
  editPane: { en: 'Edit Details', hi: 'विवरण संपादित करें' },

  // Checkout & Packages
  selectPackageHeading: { en: 'Select Your Package', hi: 'अपना पैकेज चुनें' },
  selectAddonsHeading: { en: 'Optional Studio Add-ons', hi: 'वैकल्पिक स्टूडियो ऐड-ऑन' },
  applyCoupon: { en: 'Apply Coupon', hi: 'कूपन लागू करें' },
  placeOrder: { en: 'Confirm & Proceed to Payment', hi: 'ऑर्डर कन्फर्म करें और भुगतान करें' },
  changePackageOrAddons: {
    en: 'Back to Package & Add-ons',
    hi: 'पैकेज और ऐड-ऑन बदलने के लिए वापस जाएं',
  },

  // Customer Dashboard
  portalSubtitle: { en: 'Customer Wedding Studio Portal', hi: 'ग्राहक विवाह निमंत्रण पोर्टल' },
  createNewInvite: { en: 'Create New Invitation', hi: 'नया निमंत्रण बनाएं' },
  signInTitle: { en: 'Sign In to My Invitations', hi: 'अपने निमंत्रण पोर्टल में साइन इन करें' },
  registerTitle: { en: 'Create Customer Account', hi: 'नया ग्राहक खाता बनाएं' },
  signIn: { en: 'Sign In', hi: 'साइन इन' },
  register: { en: 'Register', hi: 'पंजीकरण करें' },
  signOut: { en: 'Sign Out', hi: 'साइन आउट' },
  refresh: { en: 'Refresh', hi: 'रिफ्रेश' },
  myInvitationsTab: { en: 'My Invitations', hi: 'मेरे निमंत्रण' },
  guestsTab: { en: 'Guest Invitations', hi: 'अतिथि निमंत्रण' },
  remindersTab: { en: 'Reminders', hi: 'रिमाइंडर' },
  ordersTab: { en: 'My Orders', hi: 'मेरे ऑर्डर' },
  rsvpsTab: { en: 'RSVPs & Wishes', hi: 'RSVP एवं शुभकामनाएँ' },

  // Guest Manager buttons & sections
  addGuestBtn: { en: '+ ADD GUEST', hi: '+ अतिथि जोड़ें' },
  sendInvitationsBtn: { en: 'SEND INVITATIONS', hi: 'निमंत्रण भेजें' },
  remindGuestsBtn: { en: 'REMIND GUESTS', hi: 'रिमाइंडर भेजें' },
  viewRsvpBtn: { en: 'VIEW RSVP', hi: 'RSVP देखें' },
  importCsvBtn: { en: 'Import CSV', hi: 'CSV इम्पोर्ट' },
  exportCsvBtn: { en: 'Export CSV', hi: 'CSV एक्सपोर्ट' },
  sendOnWhatsapp: { en: 'Send Invitation on WhatsApp', hi: 'व्हाट्सएप पर निमंत्रण भेजें' },
  sendReminderOnWhatsapp: { en: 'Send Reminder on WhatsApp', hi: 'व्हाट्सएप पर रिमाइंडर भेजें' },
  markAsSent: { en: 'Mark as Sent', hi: 'भेजा गया चिह्नित करें' },
  markAsDelivered: { en: 'Mark Delivered (Manual)', hi: 'डिलीवर चिह्नित करें' },
  markRsvpReceived: { en: 'Mark RSVP Received', hi: 'RSVP प्राप्त चिह्नित करें' },
  copyLink: { en: 'Copy Link', hi: 'लिंक कॉपी करें' },
  copied: { en: 'Copied', hi: 'कॉपी हो गया' },
  previewPersonalized: { en: 'Preview Card', hi: 'प्रीव्यू देखें' },
  addReminder: { en: 'Add Reminder', hi: 'रिमाइंडर जोड़ें' },
  rotateLink: { en: 'Regenerate Secure Link', hi: 'नया सुरक्षित लिंक बनाएं' },
  revokeLink: { en: 'Revoke Link', hi: 'लिंक रद्द करें' },

  // Validation & Notices
  errorRequiredFields: {
    en: 'Please fill in all required fields.',
    hi: 'कृपया सभी आवश्यक जानकारी भरें।',
  },
  errorInvalidPhone: {
    en: 'Please enter a valid 10-digit Indian mobile / WhatsApp number (+91 supported).',
    hi: 'कृपया मान्य 10 अंकों का भारतीय मोबाइल / व्हाट्सएप नंबर दर्ज करें (+91 समर्थित)।',
  },
  whatsappManualNotice: {
    en: 'WhatsApp opens with your personalized message pre-filled. Please review, press Send in WhatsApp, and then mark the guest as Sent here.',
    hi: 'आपका व्यक्तिगत संदेश तैयार होकर व्हाट्सएप में खुलेगा। कृपया व्हाट्सएप में संदेश भेजें और फिर यहाँ "भेजा गया" चिह्नित करें।',
  },
  whatsappConfirmNote: {
    en: 'WhatsApp opens with your personalized message pre-filled. Please review, send in WhatsApp, then mark the guest as Sent.',
    hi: 'आपका व्यक्तिगत संदेश व्हाट्सएप में पहले से भरकर खुलेगा। कृपया व्हाट्सएप में भेजें और यहाँ "भेजा गया" चिह्नित करें।',
  },

  // Landing & Studio Navigation aliases
  navStudio: { en: 'Wedding Studio', hi: 'वेडिंग स्टूडियो' },
  navTemplates: { en: 'Templates', hi: 'टेम्पलेट्स' },
  navOpenings: { en: 'Openings', hi: 'ओपनिंग्स' },
  navDemos: { en: 'Live Demos', hi: 'लाइव डेमो' },
  navPricing: { en: 'Packages', hi: 'पैकेज' },
  navFaq: { en: 'FAQ', hi: 'सवाल-जवाब' },
  navDashboard: { en: 'My Dashboard', hi: 'मेरा डैशबोर्ड' },
  startCreating: { en: 'Create Invitation', hi: 'निमंत्रण बनाएं' },
  templatesEyebrow: { en: 'Premium Template Marketplace', hi: 'प्रीमियम टेम्पलेट कलेक्शन' },
  templatesHeading: {
    en: 'Handcrafted Indian & Modern Wedding Suites',
    hi: 'विशेष सांस्कृतिक एवं रॉयल विवाह निमंत्रण डिज़ाइन',
  },
  templatesSub: {
    en: 'Explore 15 distinct layouts — filter by culture, preview on mobile or desktop, and customize in Hindi or English.',
    hi: '15 अनूठे डिज़ाइन देखें — संस्कृति के अनुसार चुनें, मोबाइल प्रीव्यू देखें और हिंदी या अंग्रेज़ी में कस्टमाइज़ करें।',
  },
  searchPlaceholder: {
    en: 'Search royal, floral, nikah, Christian, minimal...',
    hi: 'रॉयल, फ्लोरल, निकाह, हिंदू, मिनिमल खोजें...',
  },
  pricingEyebrow: { en: 'Transparent Wedding Packages', hi: 'पारदर्शी पैकेज और मूल्य' },
  pricingHeading: {
    en: 'Choose the Right Digital Wedding Package',
    hi: 'अपनी शादी के लिए सही डिजिटल पैकेज चुनें',
  },
  pricingSub: {
    en: 'One-time transparent pricing with instant previews. Upgrade to Royal or Luxury for Personalized Guest Cards & Reminders.',
    hi: 'एकमुश्त पारदर्शी मूल्य। व्यक्तिगत अतिथि कार्ड और रिमाइंडर के लिए रॉयल या लक्ज़री पैकेज चुनें।',
  },
  faqEyebrow: { en: 'Frequently Asked Questions', hi: 'अक्सर पूछे जाने वाले प्रश्न' },
  faqHeading: {
    en: 'Everything Families Ask Before Ordering',
    hi: 'ऑर्डर करने से पहले परिवारों के प्रमुख सवाल',
  },

  // Builder & Step aliases
  stepTemplate: { en: 'Select Template', hi: 'टेम्पलेट चुनें' },
  stepCustomize: { en: 'Customize', hi: 'कस्टमाइज़' },
  stepPreview: { en: 'Preview', hi: 'प्रीव्यू' },
  stepCheckout: { en: 'Package & Checkout', hi: 'पैकेज और भुगतान' },
  preview: { en: 'Preview', hi: 'प्रीव्यू' },
  previous: { en: 'Back', hi: 'पीछे' },
  next: { en: 'Next Step', hi: 'अगला चरण' },
  close: { en: 'Close', hi: 'बंद करें' },
  inviteLanguageLabel: { en: 'Invitation Card Language', hi: 'निमंत्रण कार्ड की भाषा' },
  bilingualToggle: {
    en: 'Enable Bilingual Mode (Hindi + English switcher on live card)',
    hi: 'द्विभाषी मोड सक्षम करें (लाइव कार्ड पर हिंदी + अंग्रेज़ी स्विचर)',
  },
  englishMessageLabel: { en: 'English Invitation Message', hi: 'अंग्रेज़ी निमंत्रण संदेश' },
  hindiMessageLabel: { en: 'Hindi Invitation Message (हिंदी संदेश)', hi: 'हिंदी निमंत्रण संदेश' },
  greetingStyleLabel: {
    en: 'Personalized Guest Greeting Style (Royal / Luxury)',
    hi: 'व्यक्तिगत अतिथि संबोधन शैली (रॉयल / लक्ज़री)',
  },

  // Customer Dashboard & Guest Manager aliases
  dashTitle: { en: 'My Wedding Studio Portal', hi: 'मेरा विवाह निमंत्रण पोर्टल' },
  dashWelcome: {
    en: 'Manage your wedding invitations, personalized guest cards, reminders, orders, and RSVPs.',
    hi: 'अपने विवाह निमंत्रण, व्यक्तिगत अतिथि कार्ड, रिमाइंडर, ऑर्डर और RSVP यहाँ प्रबंधित करें।',
  },
  dashSignIn: { en: 'Sign In', hi: 'साइन इन करें' },
  dashRegister: { en: 'Create Account', hi: 'नया खाता बनाएं' },
  createNewInvitation: { en: 'Create New Invitation', hi: 'नया निमंत्रण बनाएं' },
  tabInvitations: { en: 'My Invitations', hi: 'मेरे निमंत्रण' },
  tabGuests: { en: 'Guest Invitations', hi: 'अतिथि निमंत्रण' },
  tabReminders: { en: 'Reminders', hi: 'रिमाइंडर' },
  tabOrders: { en: 'My Orders', hi: 'मेरे ऑर्डर' },
  tabRsvps: { en: 'RSVPs & Wishes', hi: 'RSVP एवं शुभकामनाएँ' },
  manageGuests: { en: 'Manage Guests', hi: 'अतिथि प्रबंधित करें' },
  guestsTitle: { en: 'Personalized Guest Invitations', hi: 'व्यक्तिगत अतिथि निमंत्रण' },
  guestsLockedTitle: {
    en: 'Unlock Personalized Guest Cards & WhatsApp Reminders',
    hi: 'व्यक्तिगत अतिथि कार्ड और रिमाइंडर अनलॉक करें',
  },
  guestsLockedDesc: {
    en: 'Create individual cards bearing every guest’s name (e.g. आदरणीय श्री रमेश शर्मा जी), private invitation links, CSV guest import, and follow-up reminders with our Royal or Luxury package.',
    hi: 'रॉयल या लक्ज़री पैकेज के साथ हर अतिथि के नाम वाला विशेष कार्ड (जैसे: आदरणीय श्री रमेश शर्मा जी), सुरक्षित व्यक्तिगत लिंक, CSV इम्पोर्ट और रिमाइंडर सुविधा पाएं।',
  },
  upgradeToRoyal: { en: 'Upgrade to Royal / Luxury', hi: 'रॉयल / लक्ज़री में अपग्रेड करें' },
  addGuest: { en: '+ ADD GUEST', hi: '+ अतिथि जोड़ें' },
  sendInvitations: { en: 'SEND INVITATIONS', hi: 'निमंत्रण भेजें' },
  remindGuests: { en: 'REMIND GUESTS', hi: 'रिमाइंडर भेजें' },
  viewRsvp: { en: 'VIEW RSVP', hi: 'RSVP देखें' },
  importCsv: { en: 'Import CSV', hi: 'CSV इम्पोर्ट' },
  exportCsv: { en: 'Export CSV', hi: 'CSV एक्सपोर्ट' },
  remindersToday: { en: "Today's Reminders", hi: 'आज के रिमाइंडर' },
  remindersOverdue: { en: 'Overdue', hi: 'बकाया (Overdue)' },
  remindersUpcoming: { en: 'Upcoming', hi: 'आगामी' },
  remindersCompleted: { en: 'Completed', hi: 'पूर्ण' },
  openWhatsApp: { en: 'Open WhatsApp', hi: 'व्हाट्सएप खोलें' },
  markSent: { en: 'Mark as Sent', hi: 'भेजा गया चिह्नित करें' },
  markCompleted: { en: 'Mark Completed', hi: 'पूर्ण चिह्नित करें' },
  reschedule: { en: 'Reschedule', hi: 'समय बदलें' },
} as const;

export type StudioDictKey = keyof typeof WEDDING_STUDIO_DICT;

export function wt(key: StudioDictKey, lang: StudioUiLang): string {
  const entry = WEDDING_STUDIO_DICT[key];
  return lang === 'hi' ? entry.hi : entry.en;
}

/**
 * Invitation Content Translations (used inside WeddingInvitationRenderer & Opening Screen)
 */
export interface InvitationContentStrings {
  cordiallyInviteDefault: string;
  weddingInvitationBadge: string;
  groomLabel: string;
  brideLabel: string;
  sonOf: string;
  daughterOf: string;
  familyTitle: string;
  groomFamily: string;
  brideFamily: string;
  countingDown: string;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  celebrationBegins: string;
  eventsKicker: string;
  eventsHeading: string;
  dressCode: string;
  venueKicker: string;
  venueHeading: string;
  openMaps: string;
  directionsLabel: string;
  galleryKicker: string;
  galleryHeading: string;
  rsvpKicker: string;
  rsvpHeading: string;
  rsvpSubtext: string;
  rsvpNamePlaceholder: string;
  rsvpPhonePlaceholder: string;
  rsvpGuestsLabel: string;
  rsvpAttending: string;
  rsvpMaybe: string;
  rsvpNotAttending: string;
  rsvpSelectEvents: string;
  rsvpMessagePlaceholder: string;
  rsvpSubmit: string;
  rsvpSubmitting: string;
  rsvpSuccess: string;
  wishesKicker: string;
  wishesHeading: string;
  wishesNamePlaceholder: string;
  wishesMessagePlaceholder: string;
  wishesSubmit: string;
  wishesEmpty: string;
  shareKicker: string;
  shareHeading: string;
  shareOnWhatsapp: string;
  copyInviteLink: string;
  downloadQr: string;
  saveTheDate: string;
  openInvitationBtn: string;
  tapToOpen: string;
  personallyPreparedFor: string;
  withFamilyText: string;
  alreadyRsvpedNote: string;
  contactHost: string;
  // Extended invitation section labels
  hinduTitle: string;
  nikahTitle: string;
  christianTitle: string;
  guestWelcomeEyebrow: string;
  countdownHeading: string;
  countdownArrived: string;
  mins: string;
  secs: string;
  eventsEyebrow: string;
  venueEyebrow: string;
  galleryEyebrow: string;
  rsvpSubtitle: string;
  rsvpNameLabel: string;
  rsvpPhoneLabel: string;
  rsvpEventsPrompt: string;
  rsvpNoteLabel: string;
  rsvpNotePlaceholder: string;
  wishNamePlaceholder: string;
  wishMessagePlaceholder: string;
  wishPosting: string;
  wishSubmit: string;
  shareWhatsApp: string;
  copyLink: string;
  linkCopied: string;
  scanQrHeading: string;
  scanQrDesc: string;
  craftedBy: string;
}

export const INVITATION_STRINGS_EN: InvitationContentStrings = {
  cordiallyInviteDefault: 'We cordially invite you to celebrate our wedding.',
  weddingInvitationBadge: 'Wedding Invitation',
  groomLabel: 'The Groom',
  brideLabel: 'The Bride',
  sonOf: 'Son of',
  daughterOf: 'Daughter of',
  familyTitle: 'With Blessings of Both Families',
  groomFamily: "Groom's Family",
  brideFamily: "Bride's Family",
  countingDown: 'Counting Down to Forever',
  days: 'Days',
  hours: 'Hours',
  minutes: 'Minutes',
  seconds: 'Seconds',
  celebrationBegins: 'The Auspicious Celebration Has Begun',
  eventsKicker: 'Wedding Itinerary',
  eventsHeading: 'Ceremonies & Celebrations',
  dressCode: 'Dress Code',
  venueKicker: 'Venue & Directions',
  venueHeading: 'Where We Celebrate',
  openMaps: 'Open in Google Maps',
  directionsLabel: 'Arrival & Parking Note',
  galleryKicker: 'Precious Moments',
  galleryHeading: 'Our Photo Gallery',
  rsvpKicker: 'Kindly Respond',
  rsvpHeading: 'Confirm Your Presence',
  rsvpSubtext: 'Let our families know which ceremonies you will grace with your blessings.',
  rsvpNamePlaceholder: 'Your Full Name *',
  rsvpPhonePlaceholder: 'WhatsApp / Mobile Number (optional)',
  rsvpGuestsLabel: 'Number of Guests',
  rsvpAttending: 'Joyfully Attending',
  rsvpMaybe: 'Tentative',
  rsvpNotAttending: 'Regretfully Unable',
  rsvpSelectEvents: 'Ceremonies You Plan to Attend',
  rsvpMessagePlaceholder: 'Blessings, arrival note, or dietary preferences (optional)',
  rsvpSubmit: 'Send RSVP Confirmation',
  rsvpSubmitting: 'Submitting...',
  rsvpSuccess: 'Thank you! Your RSVP has been recorded with love.',
  wishesKicker: 'Blessings Wall',
  wishesHeading: 'Leave Your Wishes for the Couple',
  wishesNamePlaceholder: 'Your Name *',
  wishesMessagePlaceholder: 'Write a warm wedding blessing for the couple...',
  wishesSubmit: 'Post Blessing',
  wishesEmpty: 'Be the first to share a blessing for the couple.',
  shareKicker: 'Share & Save',
  shareHeading: 'Share This Invitation',
  shareOnWhatsapp: 'Share on WhatsApp',
  copyInviteLink: 'Copy Invitation Link',
  downloadQr: 'Download QR Code',
  saveTheDate: 'Save The Date',
  openInvitationBtn: 'Open Invitation',
  tapToOpen: 'Tap to open your invitation',
  personallyPreparedFor: 'Specially Prepared Invitation For',
  withFamilyText: 'With Family',
  alreadyRsvpedNote: 'We have received your RSVP response — thank you for blessing us!',
  contactHost: 'Contact Family on WhatsApp',
  hinduTitle: 'Shubh Vivah Invitation',
  nikahTitle: 'Nikah & Walima Invitation',
  christianTitle: 'Holy Matrimony Invitation',
  guestWelcomeEyebrow: 'Specially Prepared For',
  countdownHeading: 'Counting Down to Forever',
  countdownArrived: 'The Auspicious Celebration Has Begun',
  mins: 'Mins',
  secs: 'Secs',
  eventsEyebrow: 'Wedding Itinerary',
  venueEyebrow: 'Venue & Directions',
  galleryEyebrow: 'Precious Moments',
  rsvpSubtitle: 'Let our families know which ceremonies you will grace with your blessings.',
  rsvpNameLabel: 'Your Full Name *',
  rsvpPhoneLabel: 'WhatsApp / Mobile Number',
  rsvpEventsPrompt: 'Ceremonies You Plan to Attend',
  rsvpNoteLabel: 'Blessings or Note',
  rsvpNotePlaceholder: 'Blessings, arrival note, or dietary preferences (optional)',
  wishNamePlaceholder: 'Your Name *',
  wishMessagePlaceholder: 'Write a warm wedding blessing for the couple...',
  wishPosting: 'Posting...',
  wishSubmit: 'Post Blessing',
  shareWhatsApp: 'Share on WhatsApp',
  copyLink: 'Copy Invitation Link',
  linkCopied: 'Link Copied!',
  scanQrHeading: 'Scan Invitation QR',
  scanQrDesc: 'Scan with any phone camera to open this digital wedding invitation.',
  craftedBy: 'Crafted by HK COMPUTERS Wedding Studio',
};

export const INVITATION_STRINGS_HI: InvitationContentStrings = {
  cordiallyInviteDefault: 'आपको हमारे विवाह समारोह में सादर आमंत्रित करते हैं।',
  weddingInvitationBadge: 'शुभ विवाह निमंत्रण',
  groomLabel: 'चिरंजीव (वर)',
  brideLabel: 'आयुष्मती (वधू)',
  sonOf: 'सुपुत्र',
  daughterOf: 'सुपुत्री',
  familyTitle: 'स्नेहिल परिवारजन एवं आशीर्वाद',
  groomFamily: 'वर पक्ष परिवार',
  brideFamily: 'वधू पक्ष परिवार',
  countingDown: 'शुभ मुहूर्त की उल्टी गिनती',
  days: 'दिन',
  hours: 'घंटे',
  minutes: 'मिनट',
  seconds: 'सेकंड',
  celebrationBegins: 'शुभ विवाह समारोह प्रारंभ हो चुका है',
  eventsKicker: 'मांगलिक कार्यक्रम',
  eventsHeading: 'विवाह एवं उत्सव की रूपरेखा',
  dressCode: 'परिधान शैली',
  venueKicker: 'विवाह स्थल एवं मार्ग',
  venueHeading: 'समारोह स्थल',
  openMaps: 'गूगल मैप पर रास्ता देखें',
  directionsLabel: 'पहुँचने व पार्किंग की जानकारी',
  galleryKicker: 'मधुर स्मृतियाँ',
  galleryHeading: 'हमारी फोटो गैलरी',
  rsvpKicker: 'कृपया उपस्थिति सूचित करें',
  rsvpHeading: 'अपनी उपस्थिति की पुष्टि करें',
  rsvpSubtext: 'कृपया बताएं कि आप किन-किन मांगलिक कार्यक्रमों में पधार रहे हैं।',
  rsvpNamePlaceholder: 'आपका शुभ नाम *',
  rsvpPhonePlaceholder: 'व्हाट्सएप / मोबाइल नंबर (वैकल्पिक)',
  rsvpGuestsLabel: 'अतिथियों की संख्या',
  rsvpAttending: 'सहर्ष पधारेंगे',
  rsvpMaybe: 'संभावित',
  rsvpNotAttending: 'असमर्थ रहेंगे',
  rsvpSelectEvents: 'आप किन कार्यक्रमों में शामिल होंगे?',
  rsvpMessagePlaceholder: 'शुभकामना संदेश या आगमन की जानकारी (वैकल्पिक)',
  rsvpSubmit: 'उपस्थिति की पुष्टि भेजें',
  rsvpSubmitting: 'भेजा जा रहा है...',
  rsvpSuccess: 'धन्यवाद! आपकी उपस्थिति की पुष्टि ससम्मान दर्ज कर ली गई है।',
  wishesKicker: 'आशीर्वाद एवं शुभकामनाएँ',
  wishesHeading: 'वर-वधू के लिए अपना आशीर्वाद लिखें',
  wishesNamePlaceholder: 'आपका नाम *',
  wishesMessagePlaceholder: 'नवदंपति के लिए अपना मधुर आशीर्वाद लिखें...',
  wishesSubmit: 'आशीर्वाद भेजें',
  wishesEmpty: 'वर-वधू को पहला आशीर्वाद भेजने वाले बनें।',
  shareKicker: 'निमंत्रण साझा करें',
  shareHeading: 'अपनों के साथ साझा करें',
  shareOnWhatsapp: 'व्हाट्सएप पर साझा करें',
  copyInviteLink: 'निमंत्रण लिंक कॉपी करें',
  downloadQr: 'QR कोड डाउनलोड करें',
  saveTheDate: 'शुभ तिथि सुरक्षित करें',
  openInvitationBtn: 'निमंत्रण खोलें',
  tapToOpen: 'निमंत्रण देखने के लिए टैप करें',
  personallyPreparedFor: 'विशेष स्नेह निमंत्रण',
  withFamilyText: 'सपरिवार सादर आमंत्रित',
  alreadyRsvpedNote: 'आपकी उपस्थिति की पुष्टि प्राप्त हो चुकी है — आपका हार्दिक धन्यवाद!',
  contactHost: 'परिवार से व्हाट्सएप पर संपर्क करें',
  hinduTitle: 'शुभ विवाह निमंत्रण',
  nikahTitle: 'दावत-ए-निकाह व वलीमा',
  christianTitle: 'पवित्र विवाह निमंत्रण',
  guestWelcomeEyebrow: 'विशेष स्नेह निमंत्रण',
  countdownHeading: 'शुभ मुहूर्त की उल्टी गिनती',
  countdownArrived: 'शुभ विवाह समारोह प्रारंभ हो चुका है',
  mins: 'मिनट',
  secs: 'सेकंड',
  eventsEyebrow: 'मांगलिक कार्यक्रम',
  venueEyebrow: 'विवाह स्थल एवं मार्ग',
  galleryEyebrow: 'मधुर स्मृतियाँ',
  rsvpSubtitle: 'कृपया बताएं कि आप किन-किन मांगलिक कार्यक्रमों में पधार रहे हैं।',
  rsvpNameLabel: 'आपका शुभ नाम *',
  rsvpPhoneLabel: 'व्हाट्सएप / मोबाइल नंबर',
  rsvpEventsPrompt: 'आप किन कार्यक्रमों में शामिल होंगे?',
  rsvpNoteLabel: 'शुभकामना या विशेष संदेश',
  rsvpNotePlaceholder: 'शुभकामना संदेश या आगमन की जानकारी (वैकल्पिक)',
  wishNamePlaceholder: 'आपका नाम *',
  wishMessagePlaceholder: 'नवदंपति के लिए अपना मधुर आशीर्वाद लिखें...',
  wishPosting: 'भेजा जा रहा है...',
  wishSubmit: 'आशीर्वाद भेजें',
  shareWhatsApp: 'व्हाट्सएप पर साझा करें',
  copyLink: 'निमंत्रण लिंक कॉपी करें',
  linkCopied: 'लिंक कॉपी हो गया!',
  scanQrHeading: 'निमंत्रण QR कोड स्कैन करें',
  scanQrDesc: 'अपने फोन कैमरे से स्कैन कर यह डिजिटल विवाह निमंत्रण खोलें।',
  craftedBy: 'HK COMPUTERS वेडिंग स्टूडियो द्वारा निर्मित',
};

export function resolveInvitationLocale(language?: WeddingLanguage | StudioUiLang): 'en' | 'hi' | 'bilingual' {
  if (!language) return 'en';
  if (language === 'hi' || language === 'Hindi') return 'hi';
  if (language === 'Hinglish') return 'bilingual';
  return 'en';
}

export function getInvitationStrings(mode: 'en' | 'hi' | 'bilingual'): InvitationContentStrings {
  if (mode === 'hi') return INVITATION_STRINGS_HI;
  if (mode === 'bilingual') {
    return {
      ...INVITATION_STRINGS_EN,
      weddingInvitationBadge: 'शुभ विवाह निमंत्रण · Wedding Invitation',
      cordiallyInviteDefault:
        'आपको हमारे विवाह समारोह में सादर आमंत्रित करते हैं। · We cordially invite you to celebrate our wedding.',
      familyTitle: 'स्नेहिल परिवारजन · With Blessings of Both Families',
      countingDown: 'शुभ मुहूर्त · Counting Down to Forever',
      eventsHeading: 'मांगलिक कार्यक्रम · Ceremonies & Celebrations',
      venueHeading: 'समारोह स्थल · Where We Celebrate',
      galleryHeading: 'मधुर स्मृतियाँ · Our Photo Gallery',
      rsvpHeading: 'अपनी उपस्थिति की पुष्टि करें · Confirm Your Presence',
      wishesHeading: 'आशीर्वाद एवं शुभकामनाएँ · Leave Your Wishes',
      shareHeading: 'निमंत्रण साझा करें · Share This Invitation',
      openMaps: 'गूगल मैप देखें · Open in Google Maps',
      openInvitationBtn: 'निमंत्रण खोलें · Open Invitation',
      personallyPreparedFor: 'विशेष स्नेह निमंत्रण · Specially Prepared For',
      withFamilyText: 'सपरिवार सादर आमंत्रित · With Family',
    };
  }
  return INVITATION_STRINGS_EN;
}

/**
 * Generates an editorial personalized guest greeting based on guest name,
 * optional family name, greeting style, and display language.
 * Accepts either an options object or positional (guestName, style, locale, familyName).
 */
export function formatPersonalizedGreeting(
  paramsOrName:
    | {
        guestName: string;
        familyName?: string;
        style?: WeddingGreetingStyle;
        locale: 'en' | 'hi' | 'bilingual';
      }
    | string,
  styleArg?: WeddingGreetingStyle,
  localeArg?: 'en' | 'hi' | 'bilingual',
  familyArg?: string
): {
  eyebrow: string;
  headline: string;
  subline: string;
  primary: string;
  secondary: string;
} {
  const params =
    typeof paramsOrName === 'string'
      ? {
          guestName: paramsOrName,
          familyName: familyArg,
          style: styleArg,
          locale: localeArg || 'en',
        }
      : paramsOrName;

  const rawName = (params.guestName || '').trim();
  const family = (params.familyName || '').trim();
  const style =
    params.style ||
    (params.locale === 'hi'
      ? 'royal_hindi'
      : params.locale === 'bilingual'
        ? 'bilingual_grand'
        : 'warm_english');

  const alreadyHasHonorific =
    /^(श्री|श्रीमती|आदरणीय|डॉ|डॉ\.|श्रीयुत|mr\.|mrs\.|ms\.|dr\.|shri|smt\.?)/i.test(rawName);
  const alreadyHasJi = /\s*जी$/u.test(rawName);

  const hindiAddress = `${alreadyHasHonorific ? rawName : `श्री ${rawName}`}${alreadyHasJi ? '' : ' जी'}`;
  const cleanEnglishName = rawName;

  if (style === 'royal_hindi' || (params.locale === 'hi' && style !== 'warm_english')) {
    const headline = `आदरणीय ${hindiAddress}`;
    const subline = family
      ? `${family} · सपरिवार सादर आमंत्रित हैं`
      : 'सपरिवार हमारे विवाह समारोह में सादर आमंत्रित हैं';
    return {
      eyebrow: 'विशेष स्नेह निमंत्रण',
      headline,
      subline,
      primary: headline,
      secondary: subline,
    };
  }

  if (style === 'bilingual_grand' || params.locale === 'bilingual') {
    const headline = `आदरणीय ${hindiAddress}`;
    const subline = family
      ? `Dear ${cleanEnglishName} (${family}) · With Family / सपरिवार`
      : `Dear ${cleanEnglishName} · Cordially Invited With Family`;
    return {
      eyebrow: 'विशेष निमंत्रण · Personal Invitation',
      headline,
      subline,
      primary: headline,
      secondary: subline,
    };
  }

  if (style === 'minimal_editorial') {
    const subline = family ? `${family} · Cordially Invited` : 'Warmly Invited With Family';
    return {
      eyebrow: 'Personally Prepared For',
      headline: cleanEnglishName,
      subline,
      primary: cleanEnglishName,
      secondary: subline,
    };
  }

  const headline = `Dear ${cleanEnglishName}`;
  const subline = family
    ? `${family} · We warmly invite you and your family`
    : 'We warmly invite you and your family to bless our celebration';
  return {
    eyebrow: 'Specially Prepared Wedding Invitation For',
    headline,
    subline,
    primary: headline,
    secondary: subline,
  };
}

export const GUEST_CATEGORY_LABELS: Record<WeddingGuestCategory, BilingualPair> = {
  family: { en: 'Family', hi: 'परिवार' },
  friends: { en: 'Friends', hi: 'मित्र' },
  relatives: { en: 'Relatives', hi: 'रिश्तेदार' },
  business: { en: 'Business', hi: 'व्यापार / सहकर्मी' },
  other: { en: 'Other', hi: 'अन्य' },
};

export const GUEST_STATUS_LABELS: Record<WeddingGuestInvitationStatus, BilingualPair> = {
  not_sent: { en: 'Not Sent', hi: 'नहीं भेजा गया' },
  ready: { en: 'Ready', hi: 'तैयार' },
  sent: { en: 'Sent', hi: 'भेजा गया' },
  rsvp_received: { en: 'RSVP Received', hi: 'RSVP प्राप्त' },
  confirmed: { en: 'Confirmed', hi: 'पुष्ट (Confirmed)' },
  declined: { en: 'Declined', hi: 'असमर्थ (Declined)' },
  reminder_pending: { en: 'Reminder Pending', hi: 'रिमाइंडर शेष' },
};

export const REMINDER_TYPE_LABELS: Record<WeddingReminderType, BilingualPair> = {
  invitation_followup: { en: 'Invitation Follow-up', hi: 'निमंत्रण फॉलो-अप' },
  rsvp_followup: { en: 'RSVP Follow-up', hi: 'RSVP फॉलो-अप' },
  event_reminder: { en: 'Event Reminder', hi: 'कार्यक्रम रिमाइंडर' },
  custom: { en: 'Custom Reminder', hi: 'कस्टम रिमाइंडर' },
};

export const DEFAULT_WHATSAPP_INVITE_HI = `नमस्कार [GUEST_NAME] जी 🙏

हमें आपको हमारे विवाह समारोह में आमंत्रित करते हुए अत्यंत खुशी हो रही है।

आपके लिए विशेष रूप से तैयार किया गया हमारा डिजिटल विवाह निमंत्रण यहाँ देखें:

[PERSONALIZED_INVITATION_LINK]

सादर,
[COUPLE_NAME]`;

export const DEFAULT_WHATSAPP_INVITE_EN = `Namaste [GUEST_NAME] 🙏

We are delighted to cordially invite you and your family to celebrate our wedding.

Please view your personally prepared digital wedding invitation here:

[PERSONALIZED_INVITATION_LINK]

Warm regards,
[COUPLE_NAME]`;

export const DEFAULT_REMINDER_MESSAGE_HI = `नमस्कार [GUEST_NAME] जी 🙏

आपको हमारे विवाह समारोह का निमंत्रण भेजा गया था।

आपकी उपस्थिति हमारे लिए खुशी का अवसर होगी। कृपया अपनी उपस्थिति की पुष्टि कर दें।

[PERSONALIZED_INVITATION_LINK]

सादर,
[COUPLE_NAME]`;

export const DEFAULT_REMINDER_MESSAGE_EN = `Dear [GUEST_NAME],

We would be delighted to have you join us for our wedding celebration.

Please let us know if you will be attending.

Your personalized invitation:

[PERSONALIZED_INVITATION_LINK]

Warm regards,
[COUPLE_NAME]`;

export const DEFAULT_WHATSAPP_REMINDER_HI = DEFAULT_REMINDER_MESSAGE_HI;
export const DEFAULT_WHATSAPP_REMINDER_EN = DEFAULT_REMINDER_MESSAGE_EN;

export function interpolateGuestMessage(
  template: string,
  vars: {
    guestName: string;
    invitationLink: string;
    coupleName: string;
    familyName?: string;
    weddingDate?: string;
    weddingVenue?: string;
  }
): string {
  return template
    .replace(/\[GUEST_NAME\]|\[GUEST NAME\]/gi, vars.guestName)
    .replace(
      /\[PERSONALIZED_INVITATION_LINK\]|\[PERSONALIZED INVITATION LINK\]|\[INVITATION_LINK\]|\[INVITATION LINK\]/gi,
      vars.invitationLink
    )
    .replace(/\[COUPLE_NAME\]|\[COUPLE \/ FAMILY NAME\]|\[COUPLE NAME\]/gi, vars.coupleName)
    .replace(/\[FAMILY_NAME\]/gi, vars.familyName || vars.coupleName)
    .replace(/\[WEDDING_DATE\]/gi, vars.weddingDate || '')
    .replace(/\[WEDDING_VENUE\]/gi, vars.weddingVenue || '');
}

/**
 * Validates and normalizes Indian phone numbers (supports 10-digit, 0-prefixed, 91-prefixed, +91-prefixed).
 * Returns canonical "+91XXXXXXXXXX" and waDigits "91XXXXXXXXXX", or null if invalid.
 */
export function normalizeIndianPhone(raw: string): { display: string; waDigits: string } | null {
  const digits = (raw || '').replace(/\D/g, '');
  let core = digits;
  if (core.length === 12 && core.startsWith('91')) {
    core = core.slice(2);
  } else if (core.length === 11 && core.startsWith('0')) {
    core = core.slice(1);
  }
  if (core.length === 10 && /^[6-9]\d{9}$/.test(core)) {
    return { display: `+91 ${core.slice(0, 5)} ${core.slice(5)}`, waDigits: `91${core}` };
  }
  // Also allow international 10-15 digit numbers if explicitly prefixed with country code
  if (digits.length >= 10 && digits.length <= 15) {
    return { display: `+${digits}`, waDigits: digits };
  }
  return null;
}

export function buildWhatsAppShareUrl(phoneRaw: string, message: string): string {
  const normalized = normalizeIndianPhone(phoneRaw);
  const waDigits = normalized ? normalized.waDigits : (phoneRaw || '').replace(/\D/g, '');
  return waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}
