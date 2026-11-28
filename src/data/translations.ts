import type { Lang } from '../types/cms.ts';

export const UI_TEXT = {
  brand: {
    tagline: {
      en: 'WE DESIGN · WE DEVELOP · WE DELIVER',
      hi: 'हम डिज़ाइन करते हैं · हम विकसित करते हैं · हम डिलीवर करते हैं',
    },
  },
  nav: {
    services: { en: 'Services', hi: 'सेवाएं' },
    portfolio: { en: 'Portfolio', hi: 'पोर्टफोलियो' },
    blog: { en: 'Blog', hi: 'ब्लॉग' },
    about: { en: 'About', hi: 'हमारे बारे में' },
    contact: { en: 'Contact', hi: 'संपर्क' },
    founder: { en: 'Founder', hi: 'संस्थापक' },
    caseStudies: { en: 'Case Studies', hi: 'केस स्टडीज' },
    faq: { en: 'FAQ', hi: 'सामान्य प्रश्न' },
    testimonials: { en: 'Testimonials', hi: 'ग्राहक अनुभव' },
    quote: { en: 'Request Quote', hi: 'कोटेशन लें' },
    admin: { en: 'Admin Panel', hi: 'एडमिन पैनल' },
    home: { en: 'Home', hi: 'होम' },
  },
  common: {
    callNow: { en: 'Call Now', hi: 'कॉल करें' },
    whatsapp: { en: 'WhatsApp Us', hi: 'WhatsApp करें' },
    whatsappEnquiry: { en: 'WhatsApp Enquiry', hi: 'WhatsApp पूछताछ' },
    getQuote: { en: 'Get Quote', hi: 'कोटेशन लें' },
    contactUs: { en: 'Contact Us', hi: 'संपर्क करें' },
    readMore: { en: 'Read Details', hi: 'विस्तार से देखें' },
    viewService: { en: 'View Service Details', hi: 'सेवा का विवरण देखें' },
    allCategories: { en: 'All', hi: 'सभी' },
    searchPlaceholder: { en: 'Search articles, services...', hi: 'लेख या सेवाएं खोजें...' },
    backToHome: { en: 'Return to Home', hi: 'होम पेज पर जाएं' },
    backToServices: { en: 'All Services', hi: 'सभी सेवाएं' },
    backToBlog: { en: 'All Articles', hi: 'सभी लेख' },
    backToPortfolio: { en: 'All Projects', hi: 'सभी प्रोजेक्ट्स' },
    minRead: { en: 'min read', hi: 'मिनट पठन' },
    shareArticle: { en: 'Share Article', hi: 'लेख साझा करें' },
    tableOfContents: { en: 'Table of Contents', hi: 'विषय-सूची' },
    relatedServices: { en: 'Related Services', hi: 'संबंधित सेवाएं' },
    relatedPosts: { en: 'Related Articles', hi: 'संबंधित लेख' },
    languageLabel: { en: 'Language', hi: 'भाषा' },
    submit: { en: 'Submit', hi: 'जमा करें' },
    submitting: { en: 'Submitting...', hi: 'भेजा जा रहा है...' },
    nextStep: { en: 'Continue', hi: 'आगे बढ़ें' },
    prevStep: { en: 'Back', hi: 'पीछे जाएं' },
    privacyPolicy: { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
    termsConditions: { en: 'Terms & Conditions', hi: 'नियम और शर्तें' },
    disclaimer: { en: 'Disclaimer', hi: 'अस्वीकरण' },
  },
  search: {
    placeholder: {
      en: 'Search services, blog, work...',
      hi: 'सेवाएं, ब्लॉग या कार्य खोजें...',
    },
    shortPlaceholder: {
      en: 'Search...',
      hi: 'खोजें...',
    },
    ariaLabel: {
      en: 'Search services, blog posts, and portfolio',
      hi: 'सेवाएं, ब्लॉग लेख और पोर्टफोलियो खोजें',
    },
    openSearch: {
      en: 'Open search',
      hi: 'खोज खोलें',
    },
    closeSearch: {
      en: 'Close search',
      hi: 'खोज बंद करें',
    },
    clearSearch: {
      en: 'Clear search',
      hi: 'खोज साफ़ करें',
    },
    all: { en: 'All', hi: 'सभी' },
    services: { en: 'Services', hi: 'सेवाएं' },
    blog: { en: 'Blog Posts', hi: 'ब्लॉग लेख' },
    portfolio: { en: 'Portfolio', hi: 'पोर्टफोलियो' },
    quickAccess: {
      en: 'Popular Services & Latest Guides',
      hi: 'प्रमुख सेवाएं और ताज़ा गाइड',
    },
    noResultsTitle: {
      en: 'No matching results found',
      hi: 'कोई मिलता-जुलता परिणाम नहीं मिला',
    },
    noResultsDesc: {
      en: 'Try another keyword or browse our services and consultation options.',
      hi: 'कोई अन्य शब्द खोजें या हमारी सभी सेवाएं और परामर्श विकल्प देखें।',
    },
    askTeam: {
      en: 'Request Custom Consultation',
      hi: 'कस्टम परामर्श लें',
    },
    resultsCount: {
      en: 'results',
      hi: 'परिणाम',
    },
    navigateHint: {
      en: 'Use ↑↓ to navigate, Enter to open',
      hi: '↑↓ से चुनें, Enter से खोलें',
    },
  },
  quoteOptions: {
    budgets: [
      { value: 'Under ₹10,000', en: 'Under ₹10,000', hi: '₹10,000 से कम' },
      { value: '₹10,000 – ₹25,000', en: '₹10,000 – ₹25,000', hi: '₹10,000 – ₹25,000' },
      { value: '₹25,000 – ₹50,000', en: '₹25,000 – ₹50,000', hi: '₹25,000 – ₹50,000' },
      { value: '₹50,000 – ₹1,00,000', en: '₹50,000 – ₹1,00,000', hi: '₹50,000 – ₹1,00,000' },
      { value: 'Above ₹1,00,000', en: 'Above ₹1,00,000', hi: '₹1,00,000 से अधिक' },
    ],
    timelines: [
      { value: 'Immediate (1–7 days)', en: 'Immediate (1–7 days)', hi: 'तुरंत (1–7 दिन)' },
      { value: '2–3 Weeks', en: '2–3 Weeks', hi: '2–3 सप्ताह' },
      { value: '1 Month', en: '1 Month', hi: '1 माह' },
      { value: '1–3 Months', en: '1–3 Months', hi: '1–3 माह' },
    ],
  },
  categories: {
    'Web & Software': { en: 'Web & Software', hi: 'वेब और सॉफ्टवेयर' },
    'Mobile & Apps': { en: 'Mobile & Apps', hi: 'मोबाइल ऐप्स' },
    'Growth & Marketing': { en: 'Growth & Marketing', hi: 'ग्रोथ और मार्केटिंग' },
    'Hardware & IT': { en: 'Hardware & IT', hi: 'हार्डवेयर और IT' },
    'Industry Solutions': { en: 'Industry Solutions', hi: 'उद्योग समाधान' },
    'Business Websites': { en: 'Business Websites', hi: 'बिज़नेस वेबसाइट्स' },
    'E-Commerce': { en: 'E-Commerce', hi: 'ई-कॉमर्स' },
    Hotel: { en: 'Hotel & Resort', hi: 'होटल व रिसॉर्ट' },
    Agriculture: { en: 'Agriculture', hi: 'कृषि व्यवसाय' },
    Education: { en: 'Education', hi: 'शिक्षा संस्थान' },
    Software: { en: 'Software', hi: 'सॉफ्टवेयर' },
    'Mobile Apps': { en: 'Mobile Apps', hi: 'मोबाइल ऐप्स' },
    'Website Development': { en: 'Website Development', hi: 'वेबसाइट डेवलपमेंट' },
    WordPress: { en: 'WordPress', hi: 'वर्डप्रेस' },
    SEO: { en: 'SEO', hi: 'SEO' },
    'Digital Marketing': { en: 'Digital Marketing', hi: 'डिजिटल मार्केटिंग' },
    'Computer Tips': { en: 'Computer Tips', hi: 'कंप्यूटर टिप्स' },
    'Laptop Tips': { en: 'Laptop Tips', hi: 'लैपटॉप टिप्स' },
    'Data Recovery': { en: 'Data Recovery', hi: 'डेटा रिकवरी' },
    'AI & Technology': { en: 'AI & Technology', hi: 'AI व तकनीक' },
    'Business Technology': { en: 'Business Technology', hi: 'बिज़नेस टेक्नोलॉजी' },
  } as Record<string, { en: string; hi: string }>,
  whyChoose: [
    {
      num: '01',
      title: { en: 'Walk-In Shop & Local Ujjain Support', hi: 'रूणिजा में दुकान और लोकल सपोर्ट' },
      desc: {
        en: 'Visit our Runija counter or call for on-site visits across Badnagar, Ujjain, and Nagda—direct talk with the team, no middlemen.',
        hi: 'रूणिजा स्थित हमारी दुकान पर आएं या बड़नगर, उज्जैन व नागदा में लोकल विज़िट के लिए कॉल करें—बिना किसी बिचौलिए के सीधी बात।',
      },
    },
    {
      num: '02',
      title: { en: 'Clear Hindi & English Setup', hi: 'सरल हिंदी और अंग्रेजी अनुभव' },
      desc: {
        en: 'Websites, billing software, and staff training delivered cleanly in both English and natural Hindi so everyone can use them easily.',
        hi: 'वेबसाइट, बिलिंग सॉफ्टवेयर और स्टाफ ट्रेनिंग—सब कुछ आसान हिंदी और अंग्रेजी दोनों में ताकि हर कोई आराम से काम कर सके।',
      },
    },
    {
      num: '03',
      title: { en: 'Written Rates & Full Ownership', hi: 'स्पष्ट दरें और पूरा नियंत्रण' },
      desc: {
        en: 'Fixed pricing before work begins, proper GST billing, clean fast websites, and full ownership of your domain and data.',
        hi: 'काम शुरू होने से पहले साफ कीमत, पक्का GST बिल, तेज़ वेबसाइट और आपके डोमेन व डेटा पर आपका पूरा अधिकार।',
      },
    },
    {
      num: '04',
      title: { en: 'Websites, Billing, Hardware & CCTV Together', hi: 'वेबसाइट, बिलिंग, रिपेयर और CCTV एक साथ' },
      desc: {
        en: 'From business websites, GST billing software, and local SEO to laptop repair, SSD upgrades, and CCTV cameras—one reliable local partner.',
        hi: 'बिज़नेस वेबसाइट, GST बिलिंग और Google Maps से लेकर लैपटॉप रिपेयर, SSD अपग्रेड और CCTV कैमरे तक—एक ही भरोसेमंद दुकान।',
      },
    },
  ],
  industries: [
    {
      num: '01',
      title: { en: 'Schools & Coaching Institutes', hi: 'स्कूल और कोचिंग संस्थान' },
      desc: {
        en: 'Admissions, fee management, report cards, notices, and bilingual institutional websites.',
        hi: 'एडमिशन, फीस प्रबंधन, रिपोर्ट कार्ड, नोटिस और द्विभाषी संस्थान वेबसाइट्स।',
      },
      slug: 'school-management-software',
    },
    {
      num: '02',
      title: { en: 'Hotels, Resorts & Marriage Gardens', hi: 'होटल, रिसॉर्ट और मैरिज गार्डन' },
      desc: {
        en: 'Direct booking websites, room tariffs, banquet showcases, and Google Maps visibility.',
        hi: 'सीधी बुकिंग वेबसाइट, रूम टैरिफ, बैंक्वेट गैलरी और Google Maps सेटअप।',
      },
      slug: 'hotel-resort-websites',
    },
    {
      num: '03',
      title: { en: 'Agriculture, Seeds & FPOs', hi: 'कृषि, बीज और FPO व्यवसाय' },
      desc: {
        en: 'Hindi-English product catalogs, crop guides, and distributor enquiry portals.',
        hi: 'हिंदी-अंग्रेजी उत्पाद कैटलॉग, फसल जानकारी और डीलर इंक्वायरी पोर्टल।',
      },
      slug: 'agriculture-business-websites',
    },
    {
      num: '04',
      title: { en: 'Retail Stores & E-Commerce', hi: 'रिटेल स्टोर्स और ई-कॉमर्स' },
      desc: {
        en: 'Online storefronts with UPI/COD checkout, inventory tracking, and WhatsApp alerts.',
        hi: 'UPI/COD चेकआउट, स्टॉक ट्रैकिंग और WhatsApp अलर्ट के साथ ऑनलाइन स्टोर।',
      },
      slug: 'ecommerce-websites',
    },
    {
      num: '05',
      title: { en: 'Local Service Businesses & Clinics', hi: 'स्थानीय सेवा व्यवसाय और क्लीनिक' },
      desc: {
        en: 'Clean websites, Google Business Profile, local SEO, and IT support.',
        hi: 'विश्वसनीय वेबसाइट, गूगल बिज़नेस प्रोफाइल, लोकल SEO और IT सहायता।',
      },
      slug: 'website-design-development',
    },
    {
      num: '06',
      title: { en: 'Offices & Growing Enterprises', hi: 'ऑफिस और बढ़ते उद्यम' },
      desc: {
        en: 'GST billing, custom portals, networking, backups, and hardware upkeep.',
        hi: 'GST बिलिंग, कस्टम पोर्टल, नेटवर्किंग, बैकअप और हार्डवेयर देखभाल।',
      },
      slug: 'business-automation',
    },
  ],
  processSteps: [
    {
      num: '01',
      title: { en: 'Call, WhatsApp or Visit Shop', hi: 'कॉल, WhatsApp या दुकान विज़िट' },
      desc: {
        en: 'Tell us what you need or bring your PC/laptop to our Runija counter so we can check it properly.',
        hi: 'अपनी ज़रूरत बताएं या अपना कंप्यूटर/लैपटॉप सीधे हमारी रूणिजा दुकान पर लाएं।',
      },
    },
    {
      num: '02',
      title: { en: 'Clear Written Quote', hi: 'स्पष्ट लिखित कोटेशन' },
      desc: {
        en: 'We share a fixed price, exact features, and realistic delivery date before any work starts.',
        hi: 'काम शुरू होने से पहले साफ कीमत, शामिल सुविधाएं और डिलीवरी तारीख तय की जाती है।',
      },
    },
    {
      num: '03',
      title: { en: 'Build, Install or Repair', hi: 'निर्माण, इंस्टॉलेशन या रिपेयर' },
      desc: {
        en: 'We complete your website, billing software, CCTV setup, or hardware repair with regular WhatsApp updates.',
        hi: 'वेबसाइट, बिलिंग सॉफ्टवेयर, CCTV सेटअप या रिपेयर का काम समय पर और नियमित अपडेट के साथ पूरा किया जाता है।',
      },
    },
    {
      num: '04',
      title: { en: 'Handover, Training & Support', hi: 'हैंडओवर, ट्रेनिंग और सपोर्ट' },
      desc: {
        en: 'We test everything with you, teach your staff in simple Hindi/English, and stay reachable on phone.',
        hi: 'सब कुछ चलाकर दिखाने के बाद सरल हिंदी में ट्रेनिंग और बाद में भी फोन व WhatsApp पर सपोर्ट।',
      },
    },
  ],
};

export function t(obj: { en: string; hi: string } | undefined, lang: Lang): string {
  if (!obj) return '';
  return lang === 'hi' ? obj.hi || obj.en : obj.en || obj.hi;
}

export function getTagline(settingsTagline: string | undefined, lang: Lang): string {
  const normalized = (settingsTagline || '').trim().toUpperCase();
  const isDefaultEn =
    !normalized ||
    normalized === 'WE DESIGN | WE DEVELOP | WE DELIVER' ||
    normalized === 'WE DESIGN · WE DEVELOP · WE DELIVER';

  if (lang === 'hi') {
    if (isDefaultEn) {
      return UI_TEXT.brand.tagline.hi;
    }
    return (settingsTagline || UI_TEXT.brand.tagline.hi).replace(/\s*\|\s*/g, ' · ');
  }
  if (isDefaultEn) {
    return UI_TEXT.brand.tagline.en;
  }
  return (settingsTagline || UI_TEXT.brand.tagline.en).replace(/\s*\|\s*/g, ' · ');
}

export function translateCategory(cat: string, lang: Lang): string {
  if (cat === 'All') return t(UI_TEXT.common.allCategories, lang);
  const found = UI_TEXT.categories[cat];
  return found ? t(found, lang) : cat;
}
