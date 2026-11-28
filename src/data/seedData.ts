import type { CmsDatabase, ServiceItem, BlogPost, FaqItem, ManagedPage, MediaItem } from '../types/cms.ts';

export const HERO_ENTERPRISE_IMG = '/src/assets/images/hero_enterprise_agency_1795371763124.jpg';
const HERO_IMG = '/src/assets/images/hero_digital_agency_1795320752863.jpg';
const WEB_IMG = '/src/assets/images/service_web_software_1795320753255.jpg';
const WORDPRESS_IMG = '/src/assets/images/srv_wordpress_cms_1795371764946.jpg';
const ECOMMERCE_IMG = '/src/assets/images/srv_ecommerce_store_1795371765945.jpg';
const CUSTOM_WEB_IMG = '/src/assets/images/srv_custom_web_portal_1795393201600.jpg';
const ANDROID_IMG = '/src/assets/images/srv_android_mobile_1795371763969.jpg';
const MARKETING_IMG = '/src/assets/images/service_marketing_seo_1795320753376.jpg';
const SEO_IMG = '/src/assets/images/srv_seo_analytics_1795371768135.jpg';
const GBP_IMG = '/src/assets/images/srv_gbp_local_shop_1795393200793.jpg';
const HARDWARE_IMG = '/src/assets/images/service_hardware_repair_1795320752475.jpg';
const DATA_RECOVERY_IMG = '/src/assets/images/srv_data_recovery_1795371764454.jpg';
const SCHOOL_IMG = '/src/assets/images/srv_school_software_1795371765446.jpg';
const HOTEL_IMG = '/src/assets/images/srv_hotel_resort_1795371764997.jpg';
const AGRI_IMG = '/src/assets/images/srv_agriculture_web_1795371764949.jpg';
const AUTOMATION_IMG = '/src/assets/images/srv_business_automation_1795371764534.jpg';
const IT_SOLUTIONS_IMG = '/src/assets/images/srv_it_solutions_network_1795393204342.jpg';

const BLOG_LOCAL_BIZ_IMG = '/src/assets/images/blog_local_business_mobile_1795393211760.jpg';
const BLOG_LAPTOP_MAINT_IMG = '/src/assets/images/blog_laptop_cooling_ssd_1795393212240.jpg';
const BLOG_DATA_BACKUP_IMG = '/src/assets/images/blog_data_backup_drives_1795393209636.jpg';
const BLOG_LOCAL_SEO_IMG = '/src/assets/images/blog_local_seo_street_1795393209504.jpg';

export const SERVICE_IMAGE_MAP: Record<string, string> = {
  'website-design-development': WEB_IMG,
  'wordpress-websites': WORDPRESS_IMG,
  'ecommerce-websites': ECOMMERCE_IMG,
  'custom-websites': CUSTOM_WEB_IMG,
  'android-app-development': ANDROID_IMG,
  'digital-marketing': MARKETING_IMG,
  'seo-services': SEO_IMG,
  'google-business-profile': GBP_IMG,
  'computer-laptop-repair': HARDWARE_IMG,
  'data-recovery': DATA_RECOVERY_IMG,
  'school-management-software': SCHOOL_IMG,
  'hotel-resort-websites': HOTEL_IMG,
  'agriculture-business-websites': AGRI_IMG,
  'business-automation': AUTOMATION_IMG,
  'it-solutions': IT_SOLUTIONS_IMG,
};

export const BLOG_IMAGE_MAP: Record<string, string> = {
  'why-every-local-business-needs-a-fast-website': BLOG_LOCAL_BIZ_IMG,
  'practical-laptop-maintenance-tips-to-prevent-slowdowns': BLOG_LAPTOP_MAINT_IMG,
  'what-to-do-immediately-after-accidental-data-loss': BLOG_DATA_BACKUP_IMG,
  'local-seo-and-google-business-profile-checklist': BLOG_LOCAL_SEO_IMG,
};

export const LEGACY_SHARED_IMAGES = new Set([HERO_IMG, WEB_IMG, HARDWARE_IMG, MARKETING_IMG]);

const NOW = '2026-11-21T10:00:00.000Z';

function buildStandardProcess(): ServiceItem['process'] {
  return [
    {
      step: '01',
      title: { en: 'Requirement Discovery', hi: 'आवश्यकता विश्लेषण' },
      desc: {
        en: 'We understand your business goals, target audience, technical needs, and delivery timeline.',
        hi: 'हम आपके व्यवसाय के लक्ष्य, ग्राहकों की जरूरत, तकनीकी आवश्यकताओं और समय-सीमा को समझते हैं।',
      },
    },
    {
      step: '02',
      title: { en: 'Planning & Architecture', hi: 'योजना और संरचना' },
      desc: {
        en: 'We prepare a clear scope, design structure, milestones, and transparent cost estimate.',
        hi: 'हम स्पष्ट कार्य-योजना, डिज़ाइन संरचना, चरण और पारदर्शी लागत का विवरण तैयार करते हैं।',
      },
    },
    {
      step: '03',
      title: { en: 'Design & Execution', hi: 'डिज़ाइन और विकास' },
      desc: {
        en: 'Our team executes with clean standards, mobile readiness, speed optimization, and security.',
        hi: 'हमारी टीम आधुनिक मानकों, मोबाइल अनुकूलता, तेज़ गति और सुरक्षा के साथ कार्य पूरा करती है।',
      },
    },
    {
      step: '04',
      title: { en: 'Testing, Launch & Support', hi: 'परीक्षण, लॉन्च और सहायता' },
      desc: {
        en: 'Every deliverable is tested thoroughly across devices before handover and ongoing guidance.',
        hi: 'डिलीवरी से पहले हर पहलू का विभिन्न डिवाइस पर परीक्षण किया जाता है और आगे भी सहयोग मिलता है।',
      },
    },
  ];
}

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-01',
    slug: 'website-design-development',
    category: 'Web & Software',
    title: { en: 'Website Design & Development', hi: 'वेबसाइट डिज़ाइन और डेवलपमेंट' },
    shortDesc: {
      en: 'Fast, responsive, conversion-focused business websites built for long-term credibility and growth.',
      hi: 'तेज़, मोबाइल-फ्रेंडली और विश्वसनीय बिज़नेस वेबसाइट जो आपके व्यवसाय को ऑनलाइन पहचान देती हैं।',
    },
    intro: {
      en: 'Your website is your digital office. HK COMPUTERS designs and develops clean, responsive, SEO-ready websites tailored to your brand identity and customer journey.',
      hi: 'आपकी वेबसाइट आपका डिजिटल ऑफिस है। HK COMPUTERS आपके ब्रांड और ग्राहकों की जरूरतों के अनुसार आधुनिक, रिस्पॉन्सिव और SEO-अनुकूल वेबसाइट तैयार करता है।',
    },
    problems: {
      en: [
        'Outdated websites that break on mobile screens and lose customer trust',
        'Slow loading pages that cause visitors to leave before reading your services',
        'Unclear navigation and weak contact flows that fail to generate enquiries',
      ],
      hi: [
        'पुरानी वेबसाइट जो मोबाइल स्क्रीन पर ठीक से नहीं खुलती और ग्राहकों का भरोसा कम करती हैं',
        'धीमी लोडिंग गति जिसके कारण विज़िटर्स जानकारी पढ़े बिना लौट जाते हैं',
        'अस्पष्ट नेविगेशन और कमजोर संपर्क विकल्प जिससे पूछताछ नहीं मिल पाती',
      ],
    },
    solutions: {
      en: [
        'Mobile-first responsive layouts crafted for phones, tablets, and desktops',
        'Clean code architecture, compressed imagery, and fast loading speeds',
        'Structured enquiry forms, click-to-call, and WhatsApp lead integration',
      ],
      hi: [
        'मोबाइल, टैबलेट और डेस्कटॉप के लिए पूर्णतः रिस्पॉन्सिव आधुनिक लेआउट',
        'साफ़ कोडिंग संरचना, ऑप्टिमाइज़्ड इमेज और तेज़ लोडिंग परफॉर्मेंस',
        'आसान इंक्वायरी फॉर्म, क्लिक-टू-कॉल और WhatsApp संपर्क इंटीग्रेशन',
      ],
    },
    features: {
      en: [
        'Custom responsive UI aligned with your brand colors',
        'Bilingual English & Hindi support when required',
        'SEO-ready semantic structure and clean URLs',
        'SSL readiness, contact forms, and WhatsApp integration',
        'Easy content management for future updates',
      ],
      hi: [
        'आपके ब्रांड रंगों के अनुसार कस्टम रिस्पॉन्सिव डिज़ाइन',
        'आवश्यकतानुसार हिंदी और अंग्रेजी द्विभाषी सहायता',
        'SEO के अनुकूल संरचना और स्वच्छ URL',
        'SSL तैयारी, कॉन्टैक्ट फॉर्म और WhatsApp इंटीग्रेशन',
        'भविष्य के अपडेट के लिए आसान कंटेंट मैनेजमेंट',
      ],
    },
    benefits: {
      en: [
        'Builds immediate professional credibility with local and national clients',
        'Works 24/7 as an informative catalog and lead capture channel',
        'Reduces dependency on social media algorithms alone',
      ],
      hi: [
        'स्थानीय और राष्ट्रीय ग्राहकों के बीच तुरंत प्रोफेशनल विश्वास बनता है',
        '24/7 आपकी सेवाओं की जानकारी और नई पूछताछ प्राप्त करने का माध्यम बनता है',
        'केवल सोशल मीडिया पर निर्भरता कम होती है',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'How long does it take to build a business website?', hi: 'एक बिज़नेस वेबसाइट बनने में कितना समय लगता है?' },
        answer: {
          en: 'Standard business websites typically take 7 to 15 working days depending on page count, bilingual content, and custom features.',
          hi: 'सामान्य बिज़नेस वेबसाइट को पेज संख्या, द्विभाषी कंटेंट और विशेष फीचर्स के अनुसार 7 से 15 कार्यदिवस लगते हैं।',
        },
      },
      {
        question: { en: 'Will my website work properly on mobile phones?', hi: 'क्या मेरी वेबसाइट मोबाइल फोन पर सही चलेगी?' },
        answer: {
          en: 'Yes. Every website developed by HK COMPUTERS is tested across mobile, tablet, and desktop screen sizes.',
          hi: 'हाँ। HK COMPUTERS द्वारा बनाई गई हर वेबसाइट मोबाइल, टैबलेट और डेस्कटॉप पर परीक्षण की जाती है।',
        },
      },
    ],
    image: WEB_IMG,
    banner: WEB_IMG,
    gallery: [WEB_IMG, HERO_ENTERPRISE_IMG],
    ctaText: { en: 'Request Website Quote', hi: 'वेबसाइट के लिए कोटेशन लें' },
    seoTitle: { en: 'Website Design & Development | HK COMPUTERS', hi: 'वेबसाइट डिज़ाइन और डेवलपमेंट | HK COMPUTERS' },
    seoDesc: {
      en: 'Professional responsive website design and development in Badnagar, Ujjain, MP by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा बड़नगर, उज्जैन में प्रोफेशनल और रिस्पॉन्सिव वेबसाइट डिज़ाइन एवं डेवलपमेंट सेवाएं।',
    },
    status: 'published',
    featured: true,
    sortOrder: 1,
    updatedAt: NOW,
  },
  {
    id: 'srv-02',
    slug: 'wordpress-websites',
    category: 'Web & Software',
    title: { en: 'WordPress Websites', hi: 'वर्डप्रेस वेबसाइट्स' },
    shortDesc: {
      en: 'Secure, lightweight, easily manageable WordPress sites built for blogs, agencies, and growing companies.',
      hi: 'ब्लॉग, संस्थान और बढ़ते व्यवसायों के लिए सुरक्षित, तेज़ और आसानी से प्रबंधित होने वाली वर्डप्रेस वेबसाइट्स।',
    },
    intro: {
      en: 'Manage your pages, articles, and media effortlessly with a clean, hardened WordPress setup configured without bloated plugins.',
      hi: 'बिना अनावश्यक प्लगइन्स के तेज़ और सुरक्षित वर्डप्रेस वेबसाइट, जिससे आप अपने पेज, ब्लॉग और फोटो आसानी से अपडेट कर सकते हैं।',
    },
    problems: {
      en: [
        'Bloated themes and too many plugins making WordPress slow and vulnerable',
        'Broken layouts after routine WordPress core or plugin updates',
        'Poor security hardening exposing admin panels to spam and brute-force attacks',
      ],
      hi: [
        'भारी थीम और अधिक प्लगइन्स से वर्डप्रेस वेबसाइट का धीमा और असुरक्षित होना',
        'अपडेट के बाद वेबसाइट का लेआउट बिगड़ जाना',
        'सुरक्षा सेटअप न होने के कारण स्पैम और लॉगिन हमलों का खतरा',
      ],
    },
    solutions: {
      en: [
        'Clean lightweight theme architecture with minimal essential plugins',
        'Hardened admin login, regular backup setup, and caching configuration',
        'Clear editor training so your team can publish content independently',
      ],
      hi: [
        'हल्की और स्वच्छ थीम संरचना व केवल आवश्यक प्लगइन्स का उपयोग',
        'सुरक्षित एडमिन लॉगिन, नियमित बैकअप और कैशिंग सेटअप',
        'सरल प्रशिक्षण ताकि आपकी टीम खुद कंटेंट अपडेट कर सके',
      ],
    },
    features: {
      en: [
        'Easy-to-edit CMS dashboard',
        'Speed & caching optimization',
        'On-page SEO plugin setup and XML sitemap',
        'Security hardening and automated backup plan',
      ],
      hi: [
        'आसान CMS डैशबोर्ड',
        'स्पीड और कैशिंग ऑप्टिमाइज़ेशन',
        'ऑन-पेज SEO सेटअप और XML साइटमैप',
        'सुरक्षा सेटअप और ऑटोमेटेड बैकअप योजना',
      ],
    },
    benefits: {
      en: [
        'Fast turnaround for content-heavy websites and news portals',
        'Lower ongoing maintenance overhead for internal teams',
        'Flexible expansion as your business adds new pages or blogs',
      ],
      hi: [
        'कंटेंट और ब्लॉग आधारित वेबसाइट्स के लिए तेज़ निर्माण',
        'टीम के लिए कम तकनीकी झंझट और आसान प्रबंधन',
        'व्यवसाय बढ़ने पर नए पेज और सुविधाएं जोड़ना सरल',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can I update text and photos myself in WordPress?', hi: 'क्या मैं वर्डप्रेस में खुद टेक्स्ट और फोटो बदल सकता हूँ?' },
        answer: {
          en: 'Yes, we provide a clean dashboard and handover guidance so you can edit text, images, and blog posts anytime.',
          hi: 'हाँ, हम आपको सरल डैशबोर्ड और मार्गदर्शन देते हैं ताकि आप कभी भी कंटेंट और फोटो अपडेट कर सकें।',
        },
      },
    ],
    image: WORDPRESS_IMG,
    banner: WORDPRESS_IMG,
    gallery: [WORDPRESS_IMG],
    ctaText: { en: 'Start WordPress Project', hi: 'वर्डप्रेस प्रोजेक्ट शुरू करें' },
    seoTitle: { en: 'WordPress Website Development | HK COMPUTERS', hi: 'वर्डप्रेस वेबसाइट डेवलपमेंट | HK COMPUTERS' },
    seoDesc: {
      en: 'Fast, secure, and SEO-friendly WordPress website design and maintenance by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा सुरक्षित, तेज़ और SEO-अनुकूल वर्डप्रेस वेबसाइट डेवलपमेंट।',
    },
    status: 'published',
    featured: true,
    sortOrder: 2,
    updatedAt: NOW,
  },
  {
    id: 'srv-03',
    slug: 'ecommerce-websites',
    category: 'Web & Software',
    title: { en: 'E-Commerce Websites', hi: 'ई-कॉमर्स वेबसाइट्स' },
    shortDesc: {
      en: 'Complete online stores with product catalogs, cart, payment gateways, order management, and mobile checkout.',
      hi: 'प्रोडक्ट कैटलॉग, कार्ट, पेमेंट गेटवे और ऑर्डर मैनेजमेंट के साथ संपूर्ण ऑनलाइन स्टोर।',
    },
    intro: {
      en: 'Sell your products across your city or across India with a reliable e-commerce storefront designed for smooth browsing and clear checkout.',
      hi: 'अपने शहर या पूरे भारत में उत्पाद बेचने के लिए भरोसेमंद और आसान ई-कॉमर्स स्टोर, जो ग्राहकों को सरल खरीदारी अनुभव देता है।',
    },
    problems: {
      en: [
        'Losing direct profit margins to third-party marketplace commissions',
        'Complicated checkout steps causing shoppers to abandon their carts',
        'Manual order tracking via WhatsApp messages leading to billing errors',
      ],
      hi: [
        'थर्ड-पार्टी मार्केटप्लेस कमीशन के कारण मुनाफे में कमी',
        'कठिन चेकआउट प्रक्रिया से ग्राहकों का ऑर्डर अधूरा छोड़ना',
        'मैन्युअल ऑर्डर मैनेजमेंट से हिसाब और डिलीवरी में गलतियाँ',
      ],
    },
    solutions: {
      en: [
        'Own your brand storefront with direct customer database and order control',
        'Streamlined mobile checkout supporting UPI, cards, net banking, and COD',
        'Structured inventory, invoice generation, and order status updates',
      ],
      hi: [
        'अपना ब्रांडेड ऑनलाइन स्टोर और सीधा ग्राहक नियंत्रण',
        'UPI, कार्ड, नेट बैंकिंग और कैश ऑन डिलीवरी के साथ सरल मोबाइल चेकआउट',
        'व्यवस्थित स्टॉक, इनवॉइस और ऑर्डर स्टेटस प्रबंधन',
      ],
    },
    features: {
      en: [
        'Category, filter, and search-enabled product catalog',
        'Razorpay / UPI / COD payment workflow integration',
        'Admin inventory, coupons, and order tracking panel',
        'GST-friendly invoice layout and WhatsApp order alerts',
      ],
      hi: [
        'कैटेगरी, फ़िल्टर और सर्च युक्त प्रोडक्ट कैटलॉग',
        'Razorpay / UPI / COD पेमेंट इंटीग्रेशन',
        'एडमिन स्टॉक, कूपन और ऑर्डर ट्रैकिंग पैनल',
        'GST-अनुकूल इनवॉइस और WhatsApp ऑर्डर अलर्ट',
      ],
    },
    benefits: {
      en: [
        'Accept orders around the clock without manual intervention',
        'Build repeat customers directly under your own domain',
        'Clear product presentation with structured shipping zones',
      ],
      hi: [
        '24 घंटे बिना किसी रुकावट के ऑनलाइन ऑर्डर प्राप्त करें',
        'अपने डोमेन पर स्थायी और बार-बार खरीदने वाले ग्राहक बनाएं',
        'स्पष्ट प्रोडक्ट जानकारी और व्यवस्थित डिलीवरी क्षेत्र',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can my store accept UPI and Cash on Delivery?', hi: 'क्या मेरे स्टोर में UPI और कैश ऑन डिलीवरी दोनों चलेंगे?' },
        answer: {
          en: 'Yes, we integrate standard Indian payment gateways for UPI, cards, and net banking alongside Cash on Delivery options.',
          hi: 'हाँ, हम UPI, कार्ड और नेट बैंकिंग के लिए मानक पेमेंट गेटवे के साथ कैश ऑन डिलीवरी भी सेट करते हैं।',
        },
      },
    ],
    image: ECOMMERCE_IMG,
    banner: ECOMMERCE_IMG,
    gallery: [ECOMMERCE_IMG, HERO_ENTERPRISE_IMG],
    ctaText: { en: 'Launch Your Online Store', hi: 'अपना ऑनलाइन स्टोर शुरू करें' },
    seoTitle: { en: 'E-Commerce Website Development | HK COMPUTERS', hi: 'ई-कॉमर्स वेबसाइट डेवलपमेंट | HK COMPUTERS' },
    seoDesc: {
      en: 'Custom online store and e-commerce website development with UPI checkout and order management by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा UPI पेमेंट और ऑर्डर मैनेजमेंट के साथ कस्टम ई-कॉमर्स वेबसाइट निर्माण।',
    },
    status: 'published',
    featured: true,
    sortOrder: 3,
    updatedAt: NOW,
  },
  {
    id: 'srv-04',
    slug: 'custom-websites',
    category: 'Web & Software',
    title: { en: 'Custom Websites', hi: 'कस्टम वेबसाइट्स' },
    shortDesc: {
      en: 'Tailor-made web portals, CMS platforms, and database-driven web applications built for unique workflows.',
      hi: 'विशेष व्यावसायिक कार्यप्रणाली के लिए डेटाबेस-आधारित कस्टम वेब पोर्टल और वेब एप्लिकेशन।',
    },
    intro: {
      en: 'When off-the-shelf templates cannot match your exact business workflow, we engineer custom PHP, MySQL, and modern web applications built specifically around your operations.',
      hi: 'जब सामान्य टेम्पलेट आपकी विशेष व्यावसायिक आवश्यकताओं को पूरा न कर सकें, तब हम PHP, MySQL और आधुनिक वेब तकनीक से कस्टम वेब एप्लिकेशन बनाते हैं।',
    },
    problems: {
      en: [
        'Rigid templates forcing your staff to work around software limitations',
        'Disconnected spreadsheets and paper registers causing data duplication',
        'Security risks from unmaintained third-party scripts',
      ],
      hi: [
        'सीमित टेम्पलेट्स के कारण टीम को अतिरिक्त मैन्युअल काम करना पड़ता है',
        'बिखरी हुई एक्सेल शीट्स और रजिस्टरों से डेटा दोहराव की समस्या',
        'असुरक्षित थर्ड-पार्टी स्क्रिप्ट्स से डेटा सुरक्षा का जोखिम',
      ],
    },
    solutions: {
      en: [
        'Bespoke database schema and custom role-based admin dashboards',
        'Clean modular backend architecture with prepared statements and CSRF safety',
        'Scalable features designed for your exact reporting and billing needs',
      ],
      hi: [
        'आपकी जरूरत के अनुसार कस्टम डेटाबेस और रोल-बेस्ड एडमिन डैशबोर्ड',
        'प्रिपेयर्ड स्टेटमेंट्स और CSRF सुरक्षा के साथ स्वच्छ बैकएंड आर्किटेक्चर',
        'आपके व्यवसाय की रिपोर्टिंग और बिलिंग के अनुसार विस्तृत सुविधाएं',
      ],
    },
    features: {
      en: [
        'Custom PHP / MySQL / modern web stack',
        'Role-based access control and audit logs',
        'Custom forms, PDF generation, and CSV exports',
        'Full source ownership and Hostinger/cloud compatibility',
      ],
      hi: [
        'कस्टम PHP / MySQL और आधुनिक वेब तकनीक',
        'रोल-बेस्ड एक्सेस कंट्रोल और एक्टिविटी लॉग्स',
        'कस्टम फॉर्म, PDF जनरेशन और CSV एक्सपोर्ट',
        'पूर्ण सोर्स स्वामित्व और भरोसेमंद होस्टिंग अनुकूलता',
      ],
    },
    benefits: {
      en: [
        'No unnecessary plugin bloat or recurring per-seat SaaS fees',
        'Exact alignment with your daily staff workflow',
        'Built cleanly for long-term maintainability',
      ],
      hi: [
        'अनावश्यक प्लगइन और हर महीने भारी सब्सक्रिप्शन खर्च से बचाव',
        'आपकी दैनिक कार्यप्रणाली के पूर्णतः अनुकूल सिस्टम',
        'लंबे समय तक आसान रखरखाव और विस्तार की सुविधा',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can you build a custom admin panel for my website?', hi: 'क्या आप मेरी वेबसाइट के लिए कस्टम एडमिन पैनल बना सकते हैं?' },
        answer: {
          en: 'Yes, we build tailored CMS and CRM admin panels with secure login, role permissions, and clean reporting.',
          hi: 'हाँ, हम सुरक्षित लॉगिन, रोल अनुमतियों और स्पष्ट रिपोर्टिंग के साथ कस्टम CMS और एडमिन पैनल बनाते हैं।',
        },
      },
    ],
    image: CUSTOM_WEB_IMG,
    banner: CUSTOM_WEB_IMG,
    gallery: [CUSTOM_WEB_IMG],
    ctaText: { en: 'Discuss Custom Requirements', hi: 'अपनी कस्टम आवश्यकता साझा करें' },
    seoTitle: { en: 'Custom Website & Web Portal Development | HK COMPUTERS', hi: 'कस्टम वेबसाइट और वेब पोर्टल डेवलपमेंट | HK COMPUTERS' },
    seoDesc: {
      en: 'Tailor-made custom websites, PHP/MySQL portals, and business web applications built by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा व्यवसाय की विशेष आवश्यकताओं के लिए कस्टम वेबसाइट और वेब पोर्टल डेवलपमेंट।',
    },
    status: 'published',
    featured: true,
    sortOrder: 4,
    updatedAt: NOW,
  },
  {
    id: 'srv-05',
    slug: 'android-app-development',
    category: 'Mobile & Apps',
    title: { en: 'Android Application Development', hi: 'एंड्रॉइड एप्लिकेशन डेवलपमेंट' },
    shortDesc: {
      en: 'Practical, fast Android mobile apps for businesses, schools, retail ordering, and field operations.',
      hi: 'व्यवसाय, स्कूल, रिटेल ऑर्डरिंग और फील्ड संचालन के लिए तेज़ और उपयोगी एंड्रॉइड मोबाइल ऐप्स।',
    },
    intro: {
      en: 'Reach customers directly on their smartphones with clean, reliable Android applications synced seamlessly with your website and admin panel.',
      hi: 'ग्राहकों के स्मार्टफोन तक सीधी पहुँच बनाएं—भरोसेमंद एंड्रॉइड ऐप्स जो आपकी वेबसाइट और एडमिन पैनल से जुड़े रहते हैं।',
    },
    problems: {
      en: [
        'Customers forgetting website URLs when reordering or checking updates',
        'Slow or buggy apps that crash on budget Android smartphones',
        'Disconnected mobile and web databases creating manual sync work',
      ],
      hi: [
        'बार-बार ऑर्डर या अपडेट देखने के लिए वेबसाइट URL याद रखने की परेशानी',
        'कम रैम वाले एंड्रॉइड फोन पर धीमे या क्रैश होने वाले ऐप',
        'मोबाइल ऐप और वेबसाइट डेटा का आपस में सिंक न होना',
      ],
    },
    solutions: {
      en: [
        'Lightweight Android architecture optimized for smooth performance on Indian devices',
        'Unified API backend connecting your mobile app and web admin dashboard',
        'Push notifications, offline caching, and intuitive Hindi/English UI',
      ],
      hi: [
        'हल्का और तेज़ एंड्रॉइड आर्किटेक्चर जो सामान्य स्मार्टफोन पर भी सहज चलता है',
        'एक ही बैकएंड सिस्टम से जुड़ा मोबाइल ऐप और वेब एडमिन पैनल',
        'पुश नोटिफिकेशन और सरल हिंदी/अंग्रेजी इंटरफ़ेस',
      ],
    },
    features: {
      en: [
        'Clean modern Android UI/UX',
        'Real-time backend API synchronization',
        'Push notifications and enquiry tracking',
        'Play Store publishing preparation and policy compliance',
      ],
      hi: [
        'आधुनिक और सरल एंड्रॉइड UI/UX',
        'रियल-टाइम बैकएंड डेटा सिंक्रोनाइज़ेशन',
        'पुश नोटिफिकेशन और इंक्वायरी ट्रैकिंग',
        'Google Play Store पब्लिशिंग की तैयारी और गाइडलाइन पालन',
      ],
    },
    benefits: {
      en: [
        'Direct brand visibility on your customer’s home screen',
        'Faster repeat engagement for services, schools, and stores',
        'Centralized control from your web admin panel',
      ],
      hi: [
        'ग्राहक के फोन स्क्रीन पर सीधे आपके ब्रांड की उपस्थिति',
        'सेवाओं, स्कूलों और स्टोर्स के लिए तेज़ और सरल जुड़ाव',
        'वेब एडमिन पैनल से संपूर्ण नियंत्रण',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Will my Android app connect to my website admin panel?', hi: 'क्या मेरा एंड्रॉइड ऐप वेबसाइट एडमिन पैनल से जुड़ा रहेगा?' },
        answer: {
          en: 'Yes, we design shared APIs so updates made in your admin panel reflect directly in the Android app.',
          hi: 'हाँ, हम साझा API तैयार करते हैं ताकि एडमिन पैनल में किए गए बदलाव सीधे ऐप में दिखाई दें।',
        },
      },
    ],
    image: ANDROID_IMG,
    banner: ANDROID_IMG,
    gallery: [ANDROID_IMG, HERO_ENTERPRISE_IMG],
    ctaText: { en: 'Get Android App Quote', hi: 'एंड्रॉइड ऐप के लिए कोटेशन लें' },
    seoTitle: { en: 'Android Application Development | HK COMPUTERS', hi: 'एंड्रॉइड एप्लिकेशन डेवलपमेंट | HK COMPUTERS' },
    seoDesc: {
      en: 'Custom Android mobile app development synced with web dashboards by HK COMPUTERS in Ujjain, MP.',
      hi: 'HK COMPUTERS द्वारा व्यवसाय और संस्थानों के लिए भरोसेमंद एंड्रॉइड ऐप डेवलपमेंट।',
    },
    status: 'published',
    featured: true,
    sortOrder: 5,
    updatedAt: NOW,
  },
  {
    id: 'srv-06',
    slug: 'digital-marketing',
    category: 'Growth & Marketing',
    title: { en: 'Digital Marketing', hi: 'डिजिटल मार्केटिंग' },
    shortDesc: {
      en: 'Targeted social media campaigns, local reach strategies, and lead generation built for real business inquiries.',
      hi: 'वास्तविक व्यावसायिक पूछताछ के लिए लक्षित सोशल मीडिया कैंपेन और लोकल डिजिटल मार्केटिंग।',
    },
    intro: {
      en: 'Promote your services to the exact local and regional audience searching for what you offer, backed by clear campaign reporting and conversion-ready landing pages.',
      hi: 'अपनी सेवाओं को सही स्थानीय और क्षेत्रीय ग्राहकों तक पहुँचाएं—स्पष्ट कैंपेन प्लानिंग, क्रिएटिव कंटेंट और पारदर्शी रिपोर्टिंग के साथ।',
    },
    problems: {
      en: [
        'Boosting posts randomly without targeting buyers or tracking enquiries',
        'Inconsistent brand visuals that fail to stand out in crowded feeds',
        'Paying for clicks that land on unoptimized pages with no clear contact button',
      ],
      hi: [
        'सही ऑडियंस टारगेटिंग के बिना विज्ञापन पर बजट खर्च होना',
        'असंगत ब्रांड डिज़ाइन जिससे ग्राहकों का ध्यान नहीं खिंचता',
        'विज्ञापन पर क्लिक के बाद सही लैंडिंग पेज और संपर्क विकल्प न होना',
      ],
    },
    solutions: {
      en: [
        'Audience-focused Meta & Google ad campaigns tailored to location and intent',
        'Consistent branded graphics in Hindi and English',
        'Dedicated landing pages with direct WhatsApp and form tracking',
      ],
      hi: [
        'स्थान और ग्राहक रुचि के अनुसार सटीक Meta और Google विज्ञापन कैंपेन',
        'हिंदी और अंग्रेजी में आकर्षक ब्रांडेड ग्राफिक्स',
        'WhatsApp और इंक्वायरी ट्रैकिंग के साथ समर्पित लैंडिंग पेज',
      ],
    },
    features: {
      en: [
        'Social media strategy and branded creative design',
        'Local lead-generation campaign setup',
        'Landing page optimization for enquiries',
        'Transparent monthly performance summaries',
      ],
      hi: [
        'सोशल मीडिया रणनीति और ब्रांडेड क्रिएटिव डिज़ाइन',
        'लोकल लीड-जनरेशन कैंपेन सेटअप',
        'पूछताछ बढ़ाने के लिए लैंडिंग पेज ऑप्टिमाइज़ेशन',
        'पारदर्शी मासिक परफॉर्मेंस रिपोर्ट',
      ],
    },
    benefits: {
      en: [
        'Controlled ad spend focused on relevant regional buyers',
        'Consistent online brand recall across platforms',
        'Direct WhatsApp and phone call leads',
      ],
      hi: [
        'सही क्षेत्रीय ग्राहकों पर केंद्रित नियंत्रित विज्ञापन बजट',
        'सभी डिजिटल प्लेटफॉर्म पर एकसमान ब्रांड पहचान',
        'सीधे WhatsApp और फोन कॉल के माध्यम से पूछताछ',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Do you create Hindi and English promotional graphics?', hi: 'क्या आप हिंदी और अंग्रेजी दोनों में प्रचार ग्राफिक्स बनाते हैं?' },
        answer: {
          en: 'Yes, we design clear bilingual creatives tailored for local Madhya Pradesh and national audiences.',
          hi: 'हाँ, हम स्थानीय और राष्ट्रीय ग्राहकों के लिए हिंदी और अंग्रेजी दोनों भाषाओं में आकर्षक ग्राफिक्स बनाते हैं।',
        },
      },
    ],
    image: MARKETING_IMG,
    banner: MARKETING_IMG,
    gallery: [MARKETING_IMG],
    ctaText: { en: 'Plan Marketing Strategy', hi: 'मार्केटिंग रणनीति बनवाएं' },
    seoTitle: { en: 'Digital Marketing Services | HK COMPUTERS', hi: 'डिजिटल मार्केटिंग सेवाएं | HK COMPUTERS' },
    seoDesc: {
      en: 'Targeted local and regional digital marketing, social media creatives, and lead generation by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा लक्षित डिजिटल मार्केटिंग, सोशल मीडिया कैंपेन और लीड जनरेशन सेवाएं।',
    },
    status: 'published',
    featured: true,
    sortOrder: 6,
    updatedAt: NOW,
  },
  {
    id: 'srv-07',
    slug: 'seo-services',
    category: 'Growth & Marketing',
    title: { en: 'SEO (Search Engine Optimization)', hi: 'SEO (सर्च इंजन ऑप्टिमाइज़ेशन)' },
    shortDesc: {
      en: 'Technical, on-page, and local SEO foundations to help your website rank cleanly on Google search.',
      hi: 'आपकी वेबसाइट को Google सर्च में बेहतर रैंकिंग दिलाने के लिए तकनीकी, ऑन-पेज और लोकल SEO।',
    },
    intro: {
      en: 'Sustainable organic visibility starts with clean HTML structure, fast load performance, relevant keyword architecture, and structured Schema markup.',
      hi: 'स्थायी ऑनलाइन खोज दृश्यता के लिए स्वच्छ वेबसाइट संरचना, तेज़ लोडिंग, सही कीवर्ड प्लानिंग और Schema मार्कअप आवश्यक है।',
    },
    problems: {
      en: [
        'Websites invisible on Google even when customers search for your exact service',
        'Missing meta tags, broken URLs, slow speed, and duplicate content',
        'No Google Search Console monitoring to understand search impressions',
      ],
      hi: [
        'ग्राहकों द्वारा सेवा खोजने पर भी वेबसाइट का Google पर न दिखना',
        'अधूरे मेटा टैग, टूटे लिंक और धीमी वेबसाइट स्पीड',
        'Google Search Console सेटअप न होने से सर्च डेटा की जानकारी न मिलना',
      ],
    },
    solutions: {
      en: [
        'Complete technical SEO audit, XML sitemap, robots.txt, and clean canonical tags',
        'Keyword-mapped headings, bilingual content optimization, and Schema.org markup',
        'Google Search Console & Analytics setup for honest tracking',
      ],
      hi: [
        'संपूर्ण तकनीकी SEO ऑडिट, XML साइटमैप, robots.txt और कैनोनिकल टैग्स',
        'कीवर्ड आधारित शीर्षक, द्विभाषी कंटेंट और Schema.org मार्कअप',
        'वास्तविक डेटा देखने के लिए Google Search Console और Analytics सेटअप',
      ],
    },
    features: {
      en: [
        'Technical & Core Web Vitals optimization',
        'Local SEO targeting Ujjain, Badnagar & MP markets',
        'Structured JSON-LD Schema implementation',
        'White-hat, search-engine-compliant practices only',
      ],
      hi: [
        'तकनीकी और Core Web Vitals ऑप्टिमाइज़ेशन',
        'स्थानीय और क्षेत्रीय बाजार के लिए लोकल SEO',
        'स्ट्रक्चर्ड JSON-LD Schema इंटीग्रेशन',
        'केवल सुरक्षित और मानक SEO पद्धतियाँ',
      ],
    },
    benefits: {
      en: [
        'Long-term organic discoverability without paying for every click',
        'Higher search snippet clarity and click-through readiness',
        'Cleaner, faster website experience for every visitor',
      ],
      hi: [
        'हर क्लिक पर खर्च किए बिना दीर्घकालिक ऑर्गेनिक विज़िबिलिटी',
        'सर्च परिणामों में स्पष्ट और विश्वसनीय प्रस्तुति',
        'विज़िटर्स के लिए अधिक तेज़ और बेहतर वेबसाइट अनुभव',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Do you guarantee instant #1 Google rankings?', hi: 'क्या आप तुरंत पहले नंबर की रैंकिंग की गारंटी देते हैं?' },
        answer: {
          en: 'No honest SEO specialist guarantees instant #1 rankings because search engines control their algorithms. We build verified technical, local, and content SEO foundations for sustainable growth.',
          hi: 'कोई भी ईमानदार SEO विशेषज्ञ तुरंत नंबर-1 की झूठी गारंटी नहीं देता। हम Google मानकों के अनुसार मजबूत तकनीकी और कंटेंट SEO तैयार करते हैं जिससे स्थायी सुधार होता है।',
        },
      },
    ],
    image: SEO_IMG,
    banner: SEO_IMG,
    gallery: [SEO_IMG],
    ctaText: { en: 'Request SEO Audit', hi: 'SEO ऑडिट के लिए संपर्क करें' },
    seoTitle: { en: 'SEO Services | HK COMPUTERS', hi: 'SEO सेवाएं | HK COMPUTERS' },
    seoDesc: {
      en: 'Honest technical, on-page, and local SEO services for growing businesses by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा व्यवसायों के लिए तकनीकी, ऑन-पेज और लोकल SEO सेवाएं।',
    },
    status: 'published',
    featured: false,
    sortOrder: 7,
    updatedAt: NOW,
  },
  {
    id: 'srv-08',
    slug: 'google-business-profile',
    category: 'Growth & Marketing',
    title: { en: 'Google Business Profile Setup', hi: 'गूगल बिज़नेस प्रोफाइल सेटअप' },
    shortDesc: {
      en: 'Complete Google Maps listing setup, category optimization, service catalog, and local visibility guidance.',
      hi: 'Google Maps पर आपके व्यवसाय की सटीक प्रोफाइल, कैटेगरी ऑप्टिमाइज़ेशन और लोकल विज़िबिलिटी सेटअप।',
    },
    intro: {
      en: 'Make it effortless for nearby customers to find your shop, office, directions, phone number, and business hours directly on Google Search and Google Maps.',
      hi: 'आसपास के ग्राहकों के लिए Google Search और Google Maps पर आपका पता, लोकेशन, फोन नंबर और सेवाएं खोजना आसान बनाएं।',
    },
    problems: {
      en: [
        'Incorrect map pin sending visiting customers to the wrong street',
        'Incomplete profile missing services, hours, or verified phone numbers',
        'Profile suspension issues caused by guideline mistakes',
      ],
      hi: [
        'गलत मैप लोकेशन के कारण ग्राहकों को पता खोजने में परेशानी',
        'सेवाओं, समय और फोन नंबर के बिना अधूरी प्रोफाइल',
        'गाइडलाइन की जानकारी न होने से प्रोफाइल सस्पेंड होने की समस्या',
      ],
    },
    solutions: {
      en: [
        'Accurate verification support and exact GPS pin placement',
        'Complete service list, accurate business categories, and genuine photo guidelines',
        'Guidance for collecting genuine customer reviews ethically',
      ],
      hi: [
        'सटीक वेरिफिकेशन सहायता और सही मैप पिन लोकेशन',
        'संपूर्ण सेवा सूची, सही बिज़नेस कैटेगरी और फोटो सेटअप',
        'ग्राहकों से वास्तविक रिव्यू प्राप्त करने का सही मार्गदर्शन',
      ],
    },
    features: {
      en: [
        'Profile creation & verification assistance',
        'Primary & secondary category optimization',
        'Service catalog, hours, and website linkage',
        'Review response and local update checklist',
      ],
      hi: [
        'प्रोफाइल निर्माण और वेरिफिकेशन सहायता',
        'सही प्राइमरी और सेकेंडरी कैटेगरी चयन',
        'सेवा सूची, समय और वेबसाइट लिंकिंग',
        'रिव्यू प्रबंधन और लोकल पोस्ट गाइडलाइन',
      ],
    },
    benefits: {
      en: [
        'Direct phone calls and map directions from local searches',
        'Stronger trust when customers look up your business name',
        'Free organic local visibility channel',
      ],
      hi: [
        'लोकल सर्च से सीधे फोन कॉल और दिशा-निर्देश',
        'व्यवसाय का नाम खोजने पर विश्वसनीय जानकारी',
        'बिना विज्ञापन खर्च के स्थानीय पहचान',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can you help fix an existing Google Maps listing?', hi: 'क्या आप पहले से बनी Google Maps प्रोफाइल को सुधार सकते हैं?' },
        answer: {
          en: 'Yes, we audit and update existing listings with accurate details, categories, photos, and service descriptions.',
          hi: 'हाँ, हम मौजूदा प्रोफाइल का ऑडिट करके सही जानकारी, कैटेगरी और सेवाओं को अपडेट करते हैं।',
        },
      },
    ],
    image: GBP_IMG,
    banner: GBP_IMG,
    gallery: [GBP_IMG],
    ctaText: { en: 'Setup Google Profile', hi: 'गूगल प्रोफाइल सेटअप कराएं' },
    seoTitle: { en: 'Google Business Profile Setup | HK COMPUTERS', hi: 'गूगल बिज़नेस प्रोफाइल सेटअप | HK COMPUTERS' },
    seoDesc: {
      en: 'Professional Google Business Profile and Google Maps setup and local optimization by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा Google Business Profile और Google Maps लिस्टिंग सेटअप सेवा।',
    },
    status: 'published',
    featured: false,
    sortOrder: 8,
    updatedAt: NOW,
  },
  {
    id: 'srv-09',
    slug: 'computer-laptop-repair',
    category: 'Hardware & IT',
    title: { en: 'Computer & Laptop Repair', hi: 'कंप्यूटर और लैपटॉप रिपेयर' },
    shortDesc: {
      en: 'Accurate hardware diagnostics, SSD/RAM upgrades, OS installation, and component-level computer & laptop service.',
      hi: 'सटीक हार्डवेयर जांच, SSD/RAM अपग्रेड, OS इंस्टॉलेशन और भरोसेमंद कंप्यूटर व लैपटॉप रिपेयर सेवा।',
    },
    intro: {
      en: 'Keep your personal and office systems running reliably. HK COMPUTERS provides transparent diagnostics, hardware repair, performance upgrades, and software troubleshooting in Runija, Badnagar, and Ujjain.',
      hi: 'अपने पर्सनल और ऑफिस कंप्यूटर को सुचारू रखें। HK COMPUTERS रूणिजा, बड़नगर और उज्जैन में पारदर्शी जांच, हार्डवेयर रिपेयर, स्पीड अपग्रेड और सॉफ्टवेयर समाधान प्रदान करता है।',
    },
    problems: {
      en: [
        'Slow boot times, freezing apps, and overheating laptops disrupting daily work',
        'No-display, broken hinges, faulty keyboards, battery drain, or charging issues',
        'Unclear repair quotes or data loss risks during formatting',
      ],
      hi: [
        'धीमा कंप्यूटर, बार-बार हैंग होना और लैपटॉप का अधिक गर्म होना',
        'डिस्प्ले न आना, कीबोर्ड, बैटरी, चार्जिंग या हिंज की खराबी',
        'फॉर्मेटिंग के दौरान डेटा खोने का डर और अस्पष्ट रिपेयर खर्च',
      ],
    },
    solutions: {
      en: [
        'Clear upfront hardware & software diagnostics before any part replacement',
        'Genuine SSD & RAM upgrades that dramatically speed up older laptops',
        'Data-first OS installation, driver setup, thermal cleaning, and virus removal',
      ],
      hi: [
        'किसी भी पार्ट बदलने से पहले स्पष्ट जांच और पारदर्शी एस्टिमेट',
        'पुराने लैपटॉप व डेस्कटॉप की गति बढ़ाने के लिए SSD और RAM अपग्रेड',
        'डेटा सुरक्षित रखकर OS इंस्टॉलेशन, थर्मल क्लीनिंग और वायरस रिमूवल',
      ],
    },
    features: {
      en: [
        'Desktop & laptop hardware diagnostics',
        'Screen, keyboard, battery, adapter, and hinge service',
        'SSD, NVMe, and RAM performance upgrades',
        'Windows installation, drivers, and essential software setup',
      ],
      hi: [
        'डेस्कटॉप और लैपटॉप की संपूर्ण हार्डवेयर जांच',
        'स्क्रीन, कीबोर्ड, बैटरी, चार्जर और हिंज रिपेयर',
        'SSD, NVMe और RAM स्पीड अपग्रेड',
        'विंडोज़ इंस्टॉलेशन, ड्राइवर और आवश्यक सॉफ्टवेयर सेटअप',
      ],
    },
    benefits: {
      en: [
        'Extend the useful life of your existing hardware cost-effectively',
        'Honest advice on whether repair or upgrade makes financial sense',
        'Careful handling of your personal and business files',
      ],
      hi: [
        'कम खर्च में आपके मौजूदा कंप्यूटर/लैपटॉप की कार्यक्षमता बढ़ाएं',
        'रिपेयर या अपग्रेड के लिए ईमानदार तकनीकी सलाह',
        'आपकी महत्वपूर्ण फाइलों की सुरक्षित देखभाल',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can an old slow laptop become fast without buying a new one?', hi: 'क्या पुराना धीमा लैपटॉप नया खरीदे बिना तेज़ हो सकता है?' },
        answer: {
          en: 'In most cases, upgrading from a traditional hard drive to an SSD along with adequate RAM makes an older laptop significantly faster.',
          hi: 'अधिकतर मामलों में पुरानी हार्ड डिस्क की जगह SSD और पर्याप्त RAM लगाने से लैपटॉप की गति काफी बेहतर हो जाती है।',
        },
      },
    ],
    image: HARDWARE_IMG,
    banner: HARDWARE_IMG,
    gallery: [HARDWARE_IMG],
    ctaText: { en: 'Book Repair Inspection', hi: 'रिपेयर जांच बुक करें' },
    seoTitle: { en: 'Computer & Laptop Repair in Badnagar, Ujjain | HK COMPUTERS', hi: 'कंप्यूटर और लैपटॉप रिपेयर बड़नगर, उज्जैन | HK COMPUTERS' },
    seoDesc: {
      en: 'Trusted computer and laptop repair, SSD upgrades, OS setup, and hardware diagnostics at HK COMPUTERS, Runija, Badnagar, Ujjain.',
      hi: 'HK COMPUTERS रूणिजा, बड़नगर, उज्जैन में विश्वसनीय कंप्यूटर और लैपटॉप रिपेयर व अपग्रेड सेवा।',
    },
    status: 'published',
    featured: true,
    sortOrder: 9,
    updatedAt: NOW,
  },
  {
    id: 'srv-10',
    slug: 'data-recovery',
    category: 'Hardware & IT',
    title: { en: 'Data Recovery', hi: 'डेटा रिकवरी' },
    shortDesc: {
      en: 'Confidential, careful recovery for accidentally deleted files, formatted partitions, pen drives, and storage media.',
      hi: 'डिलीट हुई फाइलें, फॉर्मेट हुए ड्राइव, पेन ड्राइव और स्टोरेज मीडिया से गोपनीय व सुरक्षित डेटा रिकवरी।',
    },
    intro: {
      en: 'Lost accounting records, family photos, or vital business documents require careful, read-only recovery procedures so damaged drives are not overwritten.',
      hi: 'महत्वपूर्ण बिज़नेस दस्तावेज़, अकाउंटिंग डेटा या परिवार की तस्वीरें खो जाने पर सुरक्षित और रीड-ओनली प्रक्रिया से डेटा रिकवरी की जाती है।',
    },
    problems: {
      en: [
        'Accidental deletion, shift-delete, or formatting of important partitions',
        'Corrupted external hard drives, memory cards, or USB pen drives showing RAW errors',
        'Risk of permanent data loss from unsafe DIY recovery tools writing back to the same drive',
      ],
      hi: [
        'गलती से महत्वपूर्ण फाइलों का डिलीट या ड्राइव का फॉर्मेट हो जाना',
        'एक्सटर्नल हार्ड ड्राइव, मेमोरी कार्ड या पेन ड्राइव का करप्ट या RAW दिखना',
        'असुरक्षित टूल चलाने से डेटा के हमेशा के लिए ओवरराइट होने का खतरा',
      ],
    },
    solutions: {
      en: [
        'Safe non-destructive inspection before starting recovery',
        'Sector-level logical recovery to separate destination storage',
        'Strict client privacy and confidential file handover',
      ],
      hi: [
        'रिकवरी से पहले ड्राइव की सुरक्षित जांच ताकि और नुकसान न हो',
        'अलग सुरक्षित स्टोरेज पर फाइलों की सेक्टर-स्तरीय रिकवरी',
        'ग्राहक की गोपनीयता और डेटा सुरक्षा का पूर्ण ध्यान',
      ],
    },
    features: {
      en: [
        'Internal & external HDD / SSD logical recovery',
        'Pen drive, SD card, and formatted partition recovery',
        'Tally data, documents, photos, and archive extraction',
        'Strict privacy handling and backup guidance',
      ],
      hi: [
        'इंटरनल और एक्सटर्नल HDD / SSD लॉजिकल रिकवरी',
        'पेन ड्राइव, मेमोरी कार्ड और फॉर्मेटेड पार्टीशन रिकवरी',
        'टैली डेटा, दस्तावेज़, फोटो और आर्काइव रिकवरी',
        'पूर्ण गोपनीयता और भविष्य के बैकअप का मार्गदर्शन',
      ],
    },
    benefits: {
      en: [
        'Higher recovery probability through careful non-destructive workflow',
        'Transparent assessment of what is recoverable before final delivery',
        'Guidance on setting up automated backups afterwards',
      ],
      hi: [
        'सुरक्षित प्रक्रिया से डेटा वापस मिलने की बेहतर संभावना',
        'डिलीवरी से पहले रिकवर हो सकने वाले डेटा की स्पष्ट जानकारी',
        'आगे सुरक्षित बैकअप सिस्टम बनाने की सलाह',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'What should I do immediately after accidentally deleting important files?', hi: 'महत्वपूर्ण फाइलें गलती से डिलीट होने पर तुरंत क्या करें?' },
        answer: {
          en: 'Stop saving new files to that drive immediately and disconnect external storage if possible. Writing new data can overwrite deleted sectors.',
          hi: 'उस ड्राइव में तुरंत कोई नई फाइल सेव करना बंद करें। नया डेटा सेव होने से पुरानी डिलीट फाइलें ओवरराइट हो सकती हैं।',
        },
      },
    ],
    image: DATA_RECOVERY_IMG,
    banner: DATA_RECOVERY_IMG,
    gallery: [DATA_RECOVERY_IMG],
    ctaText: { en: 'Consult for Data Recovery', hi: 'डेटा रिकवरी के लिए संपर्क करें' },
    seoTitle: { en: 'Data Recovery Services | HK COMPUTERS', hi: 'डेटा रिकवरी सेवाएं | HK COMPUTERS' },
    seoDesc: {
      en: 'Confidential data recovery for hard drives, pen drives, memory cards, and formatted systems by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा हार्ड ड्राइव, पेन ड्राइव और फॉर्मेटेड सिस्टम से गोपनीय डेटा रिकवरी सेवा।',
    },
    status: 'published',
    featured: false,
    sortOrder: 10,
    updatedAt: NOW,
  },
  {
    id: 'srv-11',
    slug: 'school-management-software',
    category: 'Industry Solutions',
    title: { en: 'School Management Software', hi: 'स्कूल मैनेजमेंट सॉफ्टवेयर' },
    shortDesc: {
      en: 'Digital admissions, fee receipts, attendance, exams, report cards, and parent communication for schools & coaching institutes.',
      hi: 'स्कूलों और कोचिंग संस्थानों के लिए एडमिशन, फीस रसीद, उपस्थिति, परीक्षा और रिपोर्ट कार्ड प्रबंधन।',
    },
    intro: {
      en: 'Simplify school administration with a structured web-based software system tailored for Indian schools, colleges, and coaching centers.',
      hi: 'भारतीय स्कूलों और कोचिंग संस्थानों के लिए तैयार वेब-आधारित सॉफ्टवेयर से एडमिशन, फीस और अकादमिक प्रबंधन को सरल बनाएं।',
    },
    problems: {
      en: [
        'Paper fee registers causing calculation mistakes and slow receipt generation',
        'Time-consuming manual preparation of report cards, ID cards, and transfer certificates',
        'Difficulty tracking pending fees and student attendance across classes',
      ],
      hi: [
        'कागज़ी फीस रजिस्टरों में हिसाब की गलतियाँ और रसीद बनाने में समय लगना',
        'रिपोर्ट कार्ड, आईडी कार्ड और प्रमाण-पत्र मैन्युअल तैयार करने में अधिक मेहनत',
        'कक्षा-वार बकाया फीस और उपस्थिति ट्रैक करने में कठिनाई',
      ],
    },
    solutions: {
      en: [
        'Centralized student directory, automated fee ledgers, and instant printable receipts',
        'Digital attendance, exam marks entry, and formatted report card generation',
        'Role-based access for principal, accountant, and teachers',
      ],
      hi: [
        'केंद्रीकृत छात्र रिकॉर्ड, स्वचालित फीस खाता और तुरंत प्रिंट होने वाली रसीद',
        'डिजिटल उपस्थिति, परीक्षा अंक प्रविष्टि और व्यवस्थित रिपोर्ट कार्ड',
        'प्रिंसिपल, अकाउंटेंट और शिक्षकों के लिए अलग-अलग लॉगिन अधिकार',
      ],
    },
    features: {
      en: [
        'Student admissions & academic records',
        'Fee structure, receipts, and dues reports',
        'Attendance, timetable, and exam result sheets',
        'Notice board and parent SMS/WhatsApp alert workflows',
      ],
      hi: [
        'छात्र एडमिशन और अकादमिक रिकॉर्ड',
        'फीस संरचना, रसीद और बकाया रिपोर्ट',
        'उपस्थिति, टाइमटेबल और परीक्षा परिणाम शीट',
        'नोटिस बोर्ड और अभिभावक सूचना व्यवस्था',
      ],
    },
    benefits: {
      en: [
        'Saves hours of administrative paperwork every week',
        'Accurate financial visibility for school management',
        'Modern professional impression for parents',
      ],
      hi: [
        'हर सप्ताह घंटों के कागज़ी कार्य की बचत',
        'स्कूल प्रबंधन के लिए सटीक वित्तीय जानकारी',
        'अभिभावकों के सामने आधुनिक और व्यवस्थित छवि',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can the software be customized to match our school receipt format?', hi: 'क्या सॉफ्टवेयर को हमारे स्कूल की रसीद और रिपोर्ट कार्ड फॉर्मेट के अनुसार बदला जा सकता है?' },
        answer: {
          en: 'Yes, we configure your school name, logo, fee heads, and printable receipt/report templates.',
          hi: 'हाँ, हम आपके स्कूल के नाम, लोगो, फीस मद और रसीद/रिपोर्ट कार्ड फॉर्मेट के अनुसार सेटअप करते हैं।',
        },
      },
    ],
    image: SCHOOL_IMG,
    banner: SCHOOL_IMG,
    gallery: [SCHOOL_IMG],
    ctaText: { en: 'Request School Demo', hi: 'स्कूल सॉफ्टवेयर डेमो देखें' },
    seoTitle: { en: 'School Management Software | HK COMPUTERS', hi: 'स्कूल मैनेजमेंट सॉफ्टवेयर | HK COMPUTERS' },
    seoDesc: {
      en: 'Web-based school management software for admissions, fees, attendance, and report cards by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा स्कूलों और कोचिंग संस्थानों के लिए संपूर्ण स्कूल मैनेजमेंट सॉफ्टवेयर।',
    },
    status: 'published',
    featured: true,
    sortOrder: 11,
    updatedAt: NOW,
  },
  {
    id: 'srv-12',
    slug: 'hotel-resort-websites',
    category: 'Industry Solutions',
    title: { en: 'Hotel & Resort Websites', hi: 'होटल और रिसॉर्ट वेबसाइट्स' },
    shortDesc: {
      en: 'Visual hospitality websites with room showcases, banquet halls, tariff tables, and direct booking enquiries.',
      hi: 'रूम गैलरी, बैंक्वेट हॉल, टैरिफ जानकारी और सीधी बुकिंग पूछताछ के साथ आकर्षक होटल व रिसॉर्ट वेबसाइट्स।',
    },
    intro: {
      en: 'Increase direct room and event bookings without paying heavy OTA commissions on every stay. Present your rooms, dining, and marriage garden facilities with clarity.',
      hi: 'हर बुकिंग पर भारी कमीशन दिए बिना सीधे रूम और इवेंट बुकिंग बढ़ाएं। अपने होटल, रिसॉर्ट या मैरिज गार्डन की सुविधाओं को प्रभावी ढंग से प्रस्तुत करें।',
    },
    problems: {
      en: [
        'High commission charges from third-party hotel booking aggregators',
        'Guests unable to view real room categories, amenities, and banquet capacity online',
        'Slow enquiry response for wedding and group bookings',
      ],
      hi: [
        'थर्ड-पार्टी बुकिंग पोर्टल्स को भारी कमीशन देना',
        'मेहमानों को ऑनलाइन कमरे, सुविधाएं और बैंक्वेट क्षमता न दिख पाना',
        'शादी और ग्रुप बुकिंग की पूछताछ में देरी',
      ],
    },
    solutions: {
      en: [
        'Clean hospitality website showcasing rooms, gallery, amenities, and nearby landmarks',
        'Direct room & banquet booking enquiry forms connected to WhatsApp and email',
        'Google Maps and local search integration for travelers',
      ],
      hi: [
        'कमरे, गैलरी, सुविधाओं और आसपास के दर्शनीय स्थलों की स्पष्ट प्रस्तुति',
        'WhatsApp और ईमेल से जुड़ा सीधा रूम व बैंक्वेट बुकिंग फॉर्म',
        'यात्रियों के लिए Google Maps और लोकल सर्च इंटीग्रेशन',
      ],
    },
    features: {
      en: [
        'Room categories, pricing tables, and photo galleries',
        'Direct booking & event enquiry forms',
        'Location map and travel distance highlights',
        'Admin CMS to update seasonal rates and offers',
      ],
      hi: [
        'रूम कैटेगरी, टैरिफ तालिका और फोटो गैलरी',
        'डायरेक्ट बुकिंग और इवेंट इंक्वायरी फॉर्म',
        'लोकेशन मैप और प्रमुख स्थलों की दूरी',
        'सीज़नल रेट और ऑफर अपडेट करने के लिए एडमिन पैनल',
      ],
    },
    benefits: {
      en: [
        'Commission-free direct inquiries from travelers and families',
        'Stronger visual impression for destination events and weddings',
        'Instant rate updates during peak pilgrimage or festival seasons',
      ],
      hi: [
        'यात्रियों और परिवारों से बिना कमीशन सीधी बुकिंग पूछताछ',
        'शादी और विशेष आयोजनों के लिए बेहतर ब्रांड प्रभाव',
        'त्योहार या पीक सीज़न में तुरंत रेट अपडेट करने की सुविधा',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can we update room tariffs and photos ourselves?', hi: 'क्या हम कमरों के किराए और फोटो खुद अपडेट कर सकते हैं?' },
        answer: {
          en: 'Yes, the included admin panel lets you update room tariffs, availability notes, and gallery photos easily.',
          hi: 'हाँ, एडमिन पैनल से आप कभी भी रूम रेट, विवरण और गैलरी फोटो आसानी से अपडेट कर सकते हैं।',
        },
      },
    ],
    image: HOTEL_IMG,
    banner: HOTEL_IMG,
    gallery: [HOTEL_IMG],
    ctaText: { en: 'Get Hotel Website Quote', hi: 'होटल वेबसाइट के लिए कोटेशन लें' },
    seoTitle: { en: 'Hotel & Resort Website Design | HK COMPUTERS', hi: 'होटल और रिसॉर्ट वेबसाइट डिज़ाइन | HK COMPUTERS' },
    seoDesc: {
      en: 'Direct-booking hotel, resort, and marriage garden websites with room galleries and CMS by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा होटल, रिसॉर्ट और मैरिज गार्डन के लिए डायरेक्ट बुकिंग वेबसाइट डिज़ाइन।',
    },
    status: 'published',
    featured: false,
    sortOrder: 12,
    updatedAt: NOW,
  },
  {
    id: 'srv-13',
    slug: 'agriculture-business-websites',
    category: 'Industry Solutions',
    title: { en: 'Agriculture Business Websites', hi: 'कृषि व्यवसाय वेबसाइट्स' },
    shortDesc: {
      en: 'Bilingual Hindi-English websites for agri-inputs, seeds, fertilizers, farm equipment, FPOs, and agritech traders.',
      hi: 'बीज, उर्वरक, कृषि उपकरण, FPO और एग्री-बिज़नेस के लिए हिंदी-अंग्रेजी द्विभाषी वेबसाइट्स।',
    },
    intro: {
      en: 'Connect effectively with farmers, dealers, and distributors using accessible Hindi-English digital catalogs designed for rural and urban mobile networks.',
      hi: 'किसानों, डीलरों और वितरकों से जुड़ने के लिए सरल और तेज़ हिंदी-अंग्रेजी वेबसाइट जो सामान्य मोबाइल नेटवर्क पर भी आसानी से खुलती है।',
    },
    problems: {
      en: [
        'English-only brochures that rural buyers and farmers find difficult to read',
        'Heavy websites that fail to load on slower mobile data connections',
        'Scattered dealer enquiries with no organized product specification catalog',
      ],
      hi: [
        'केवल अंग्रेजी सामग्री जिसे ग्रामीण किसान और ग्राहक आसानी से नहीं पढ़ पाते',
        'भारी वेबसाइट जो धीमे मोबाइल इंटरनेट पर नहीं खुलती',
        'डीलर पूछताछ और उत्पाद जानकारी का व्यवस्थित न होना',
      ],
    },
    solutions: {
      en: [
        'Native Hindi & English product catalogs with clear dosage, usage, and packaging specs',
        'Ultra-lightweight mobile pages optimized for low-bandwidth areas',
        'Dealer enquiry forms and direct WhatsApp ordering links',
      ],
      hi: [
        'उत्पाद की मात्रा, उपयोग विधि और पैकेजिंग के साथ स्पष्ट हिंदी-अंग्रेजी कैटलॉग',
        'कम नेटवर्क क्षेत्र में भी तेज़ खुलने वाले हल्के मोबाइल पेज',
        'डीलर इंक्वायरी फॉर्म और सीधा WhatsApp संपर्क',
      ],
    },
    features: {
      en: [
        'Full Hindi & English bilingual catalog',
        'Crop-wise product filtering and specification sheets',
        'Dealer/distributor onboarding enquiry forms',
        'Fast loading on budget smartphones',
      ],
      hi: [
        'पूर्ण हिंदी और अंग्रेजी द्विभाषी कैटलॉग',
        'फसल के अनुसार उत्पाद फ़िल्टर और जानकारी शीट',
        'डीलर और डिस्ट्रीब्यूटर पूछताछ फॉर्म',
        'सामान्य स्मार्टफोन पर तेज़ लोडिंग',
      ],
    },
    benefits: {
      en: [
        'Reaches farmers and regional dealers in their preferred language',
        'Builds brand trust for seeds, implements, and agri-inputs',
        'Simplifies B2B distributor inquiries across districts',
      ],
      hi: [
        'किसानों और क्षेत्रीय डीलरों तक उनकी भाषा में सीधी पहुँच',
        'बीज, कृषि यंत्र और उत्पादों के प्रति ब्रांड विश्वास',
        'जिलों और राज्यों में नए डीलर जोड़ना आसान',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can product pages be viewed in both Hindi and English?', hi: 'क्या उत्पादों की जानकारी हिंदी और अंग्रेजी दोनों में देखी जा सकती है?' },
        answer: {
          en: 'Yes, visitors can switch smoothly between Hindi and English across product catalogs and enquiry forms.',
          hi: 'हाँ, विज़िटर्स उत्पाद कैटलॉग और इंक्वायरी फॉर्म में आसानी से हिंदी और अंग्रेजी भाषा बदल सकते हैं।',
        },
      },
    ],
    image: AGRI_IMG,
    banner: AGRI_IMG,
    gallery: [AGRI_IMG],
    ctaText: { en: 'Build Agri-Business Website', hi: 'कृषि व्यवसाय वेबसाइट बनवाएं' },
    seoTitle: { en: 'Agriculture Business Website Design | HK COMPUTERS', hi: 'कृषि व्यवसाय वेबसाइट डिज़ाइन | HK COMPUTERS' },
    seoDesc: {
      en: 'Hindi-English websites for agriculture businesses, seed companies, FPOs, and farm machinery dealers by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा बीज, कृषि यंत्र, FPO और कृषि व्यवसाय के लिए हिंदी-अंग्रेजी वेबसाइट सेवा।',
    },
    status: 'published',
    featured: false,
    sortOrder: 13,
    updatedAt: NOW,
  },
  {
    id: 'srv-14',
    slug: 'business-automation',
    category: 'Web & Software',
    title: { en: 'Business Automation', hi: 'बिज़नेस ऑटोमेशन' },
    shortDesc: {
      en: 'Automate enquiry capture, quotation PDFs, billing workflows, reminders, and internal dashboards to save daily staff hours.',
      hi: 'इंक्वायरी ट्रैकिंग, कोटेशन PDF, बिलिंग और रिमाइंडर को स्वचालित कर रोज़ाना का समय बचाएं।',
    },
    intro: {
      en: 'Replace repetitive manual data entry with reliable digital workflows that keep enquiries, proposals, follow-ups, and reports organized in one place.',
      hi: 'दोहराव वाले मैन्युअल कार्यों की जगह भरोसेमंद डिजिटल सिस्टम अपनाएं—जहाँ पूछताछ, कोटेशन, फॉलो-अप और रिपोर्ट एक ही जगह व्यवस्थित रहें।',
    },
    problems: {
      en: [
        'Missed customer follow-ups because leads are scattered across notebooks and chats',
        'Hours spent manually formatting proposals, invoices, and daily summaries',
        'Owner lacking a single dashboard view of pending work and enquiries',
      ],
      hi: [
        'नोटबुक और चैट में बिखरे लीड्स के कारण ग्राहक फॉलो-अप छूट जाना',
        'कोटेशन, बिल और दैनिक रिपोर्ट बनाने में घंटों का समय खर्च होना',
        'पेंडिंग कार्यों और पूछताछ का एक जगह स्पष्ट विवरण न मिलना',
      ],
    },
    solutions: {
      en: [
        'Custom CRM-lite dashboards for enquiry tracking and follow-up dates',
        'Automated branded PDF quotation & proposal generators',
        'Structured CSV exports and staff activity logging',
      ],
      hi: [
        'इंक्वायरी ट्रैकिंग और फॉलो-अप डेट के लिए कस्टम CRM डैशबोर्ड',
        'ब्रांडेड PDF कोटेशन और प्रपोज़ल जनरेटर',
        'व्यवस्थित CSV एक्सपोर्ट और कार्य लॉगिंग',
      ],
    },
    features: {
      en: [
        'Enquiry & lead pipeline management',
        'Branded quotation & proposal generation',
        'Automated notifications and follow-up schedules',
        'Custom reporting dashboards and exports',
      ],
      hi: [
        'इंक्वायरी और लीड पाइपलाइन प्रबंधन',
        'ब्रांडेड कोटेशन और प्रपोज़ल निर्माण',
        'स्वचालित नोटिफिकेशन और फॉलो-अप शेड्यूल',
        'कस्टम रिपोर्टिंग डैशबोर्ड और डेटा एक्सपोर्ट',
      ],
    },
    benefits: {
      en: [
        'Faster response time to every incoming customer enquiry',
        'Lower human error in pricing and documentation',
        'Scalable operations as your business grows',
      ],
      hi: [
        'हर ग्राहक पूछताछ पर तेज़ और प्रोफेशनल प्रतिक्रिया',
        'कीमत और दस्तावेज़ बनाने में मानवीय त्रुटियों में कमी',
        'व्यवसाय बढ़ने पर भी संचालन पूरी तरह नियंत्रित',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Can small and medium businesses use business automation?', hi: 'क्या छोटे और मध्यम व्यवसाय भी बिज़नेस ऑटोमेशन अपना सकते हैं?' },
        answer: {
          en: 'Yes. We design practical, easy-to-use workflows tailored for small offices, traders, clinics, schools, and local service companies.',
          hi: 'हाँ। हम छोटे ऑफिस, व्यापारियों, स्कूलों और स्थानीय कंपनियों के लिए सरल और किफायती ऑटोमेशन सिस्टम बनाते हैं।',
        },
      },
    ],
    image: AUTOMATION_IMG,
    banner: AUTOMATION_IMG,
    gallery: [AUTOMATION_IMG],
    ctaText: { en: 'Automate Your Workflow', hi: 'अपना कार्य ऑटोमेट करें' },
    seoTitle: { en: 'Business Automation Solutions | HK COMPUTERS', hi: 'बिज़नेस ऑटोमेशन समाधान | HK COMPUTERS' },
    seoDesc: {
      en: 'Custom CRM, quotation automation, workflow dashboards, and digital operations tools by HK COMPUTERS.',
      hi: 'HK COMPUTERS द्वारा कस्टम CRM, कोटेशन ऑटोमेशन और डिजिटल वर्कफ़्लो समाधान।',
    },
    status: 'published',
    featured: false,
    sortOrder: 14,
    updatedAt: NOW,
  },
  {
    id: 'srv-15',
    slug: 'it-solutions',
    category: 'Hardware & IT',
    title: { en: 'IT Solutions', hi: 'IT समाधान' },
    shortDesc: {
      en: 'End-to-end office IT setup, networking, software deployment, backup systems, and reliable technical support.',
      hi: 'ऑफिस IT सेटअप, नेटवर्किंग, सॉफ्टवेयर इंस्टॉलेशन, डेटा बैकअप और भरोसेमंद तकनीकी सहायता।',
    },
    intro: {
      en: 'From setting up office workstations and Wi-Fi networks to configuring business email, cloud backups, and ongoing IT maintenance, HK COMPUTERS serves as your dependable technology partner.',
      hi: 'ऑफिस कंप्यूटर सेटअप और नेटवर्किंग से लेकर बिज़नेस ईमेल, डेटा बैकअप और नियमित तकनीकी सहायता तक—HK COMPUTERS आपका भरोसेमंद टेक्नोलॉजी पार्टनर है।',
    },
    problems: {
      en: [
        'Downtime in office systems, printers, or networks halting daily billing',
        'No structured backup strategy leaving accounting data exposed',
        'Dealing with multiple disconnected vendors for web, software, and hardware issues',
      ],
      hi: [
        'ऑफिस कंप्यूटर, प्रिंटर या नेटवर्क की समस्या से दैनिक कार्य रुकना',
        'बैकअप नीति न होने से अकाउंटिंग और बिज़नेस डेटा पर जोखिम',
        'वेब, सॉफ्टवेयर और हार्डवेयर के लिए अलग-अलग वेंडरों से तालमेल की कठिनाई',
      ],
    },
    solutions: {
      en: [
        'Single reliable partner for hardware, software, web, and office IT needs',
        'Structured local + cloud backup setup and security best practices',
        'Preventive maintenance and fast troubleshooting support',
      ],
      hi: [
        'हार्डवेयर, सॉफ्टवेयर, वेबसाइट और ऑफिस IT के लिए एक भरोसेमंद पार्टनर',
        'व्यवस्थित लोकल और क्लाउड बैकअप व सुरक्षा सेटअप',
        'नियमित मेंटेनेंस और त्वरित तकनीकी समाधान',
      ],
    },
    features: {
      en: [
        'Office computer, printer & LAN/Wi-Fi setup',
        'Business domain email & workspace configuration',
        'Automated backup and antivirus planning',
        'Annual maintenance and on-call IT guidance',
      ],
      hi: [
        'ऑफिस कंप्यूटर, प्रिंटर और LAN/Wi-Fi सेटअप',
        'बिज़नेस डोमेन ईमेल और वर्कस्पेस कॉन्फ़िगरेशन',
        'ऑटोमेटेड बैकअप और एंटीवायरस प्लानिंग',
        'नियमित मेंटेनेंस और ऑन-कॉल तकनीकी सहायता',
      ],
    },
    benefits: {
      en: [
        'Less technical downtime for your staff',
        'Protected business files and smoother daily operations',
        'Clear guidance before purchasing new IT equipment',
      ],
      hi: [
        'स्टाफ के कार्य में कम तकनीकी रुकावट',
        'सुरक्षित बिज़नेस डेटा और सुचारू संचालन',
        'नए IT उपकरण खरीदने से पहले सही तकनीकी सलाह',
      ],
    },
    process: buildStandardProcess(),
    faqs: [
      {
        question: { en: 'Do you support offices, schools, and shops in Badnagar and Ujjain?', hi: 'क्या आप बड़नगर और उज्जैन में ऑफिस, स्कूल और दुकानों को IT सहायता देते हैं?' },
        answer: {
          en: 'Yes, we provide on-site and remote IT support across Runija, Badnagar, Ujjain, and nearby areas, plus remote digital services across India.',
          hi: 'हाँ, हम रूणिजा, बड़नगर, उज्जैन और आसपास के क्षेत्रों में ऑन-साइट तथा पूरे भारत में रिमोट डिजिटल सहायता प्रदान करते हैं।',
        },
      },
    ],
    image: IT_SOLUTIONS_IMG,
    banner: IT_SOLUTIONS_IMG,
    gallery: [IT_SOLUTIONS_IMG],
    ctaText: { en: 'Schedule IT Consultation', hi: 'IT परामर्श बुक करें' },
    seoTitle: { en: 'Complete IT Solutions | HK COMPUTERS', hi: 'संपूर्ण IT समाधान | HK COMPUTERS' },
    seoDesc: {
      en: 'Office IT setup, networking, backups, domain email, and reliable technical support by HK COMPUTERS in Ujjain, MP.',
      hi: 'HK COMPUTERS द्वारा ऑफिस IT सेटअप, नेटवर्किंग, डेटा बैकअप और तकनीकी सहायता सेवाएं।',
    },
    status: 'published',
    featured: false,
    sortOrder: 15,
    updatedAt: NOW,
  },
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-01',
    slug: 'why-every-local-business-needs-a-fast-website',
    category: 'Website Development',
    title: {
      en: 'Why Every Local Business Needs a Fast, Mobile-Ready Website',
      hi: 'हर स्थानीय व्यवसाय के लिए तेज़ और मोबाइल-फ्रेंडली वेबसाइट क्यों जरूरी है',
    },
    excerpt: {
      en: 'A practical guide on how structured service pages, mobile speed, and clear WhatsApp enquiry flows help local businesses convert online searches into calls.',
      hi: 'जानिए कैसे व्यवस्थित सर्विस पेज, तेज़ मोबाइल स्पीड और स्पष्ट WhatsApp संपर्क विकल्प स्थानीय व्यवसायों को ऑनलाइन सर्च से वास्तविक ग्राहकों में बदलते हैं।',
    },
    sections: [
      {
        id: 'sec-1',
        heading: { en: 'First Impressions Happen on Mobile', hi: 'पहला प्रभाव मोबाइल स्क्रीन पर बनता है' },
        body: {
          en: 'Most customers in towns and cities search for services on their smartphones before making a phone call. A website that loads quickly and presents your exact services, location, and contact buttons immediately builds confidence.',
          hi: 'अधिकांश ग्राहक फोन करने से पहले अपने स्मार्टफोन पर सेवाओं की जानकारी खोजते हैं। यदि आपकी वेबसाइट तेज़ी से खुलती है और सेवाएं, पता व संपर्क बटन स्पष्ट दिखते हैं, तो तुरंत विश्वास बनता है।',
        },
      },
      {
        id: 'sec-2',
        heading: { en: 'Owned Digital Presence vs. Social Media Alone', hi: 'अपनी वेबसाइट बनाम केवल सोशल मीडिया' },
        body: {
          en: 'Social media platforms change their visibility rules frequently, and old posts get buried quickly. A dedicated website organizes your services, FAQs, portfolio, and quote forms permanently under your own domain name.',
          hi: 'सोशल मीडिया प्लेटफॉर्म पर पुराने पोस्ट जल्दी नीचे चले जाते हैं और रीच बदलती रहती है। आपकी अपनी वेबसाइट पर आपकी सभी सेवाएं, प्रश्नोत्तर और संपर्क फॉर्म स्थायी रूप से व्यवस्थित रहते हैं।',
        },
      },
      {
        id: 'sec-3',
        heading: { en: 'Essential Checklist Before Launching', hi: 'वेबसाइट लॉन्च करने से पहले जरूरी जांच' },
        body: {
          en: 'Always verify mobile readability, HTTPS security, clear click-to-call and WhatsApp buttons, bilingual Hindi/English clarity where appropriate, and clean SEO titles before going live.',
          hi: 'वेबसाइट लाइव करने से पहले मोबाइल पठनीयता, HTTPS सुरक्षा, स्पष्ट कॉल/WhatsApp बटन, आवश्यकतानुसार हिंदी-अंग्रेजी कंटेंट और सही SEO शीर्षकों की जांच जरूर करें।',
        },
      },
    ],
    featuredImage: BLOG_LOCAL_BIZ_IMG,
    tags: ['Website Design', 'Local Business', 'Mobile UX'],
    author: 'HK COMPUTERS Editorial Team',
    status: 'published',
    publishedAt: '2026-11-10T09:00:00.000Z',
    seoTitle: {
      en: 'Why Every Local Business Needs a Fast Website | HK COMPUTERS Blog',
      hi: 'स्थानीय व्यवसाय के लिए तेज़ वेबसाइट क्यों जरूरी है | HK COMPUTERS ब्लॉग',
    },
    seoDesc: {
      en: 'Practical guide to mobile-ready websites, speed, and customer enquiries for growing Indian businesses.',
      hi: 'बढ़ते व्यवसायों के लिए मोबाइल-फ्रेंडली वेबसाइट, स्पीड और ऑनलाइन पूछताछ बढ़ाने की व्यावहारिक गाइड।',
    },
    readMinutes: 4,
  },
  {
    id: 'blog-02',
    slug: 'practical-laptop-maintenance-tips-to-prevent-slowdowns',
    category: 'Laptop Tips',
    title: {
      en: '5 Practical Laptop Maintenance Habits That Prevent Slowdowns and Overheating',
      hi: 'लैपटॉप को धीमा होने और गर्म होने से बचाने के 5 व्यावहारिक उपाय',
    },
    excerpt: {
      en: 'Simple hardware and software habits—from airflow hygiene to SSD upgrades—that keep business and student laptops dependable for years.',
      hi: 'एयरफ्लो साफ रखने से लेकर SSD अपग्रेड तक—ये आसान आदतें आपके लैपटॉप को वर्षों तक तेज़ और सुरक्षित रखती हैं।',
    },
    sections: [
      {
        id: 'sec-1',
        heading: { en: 'Keep Cooling Vents Clear', hi: 'कूलिंग वेंट्स को हमेशा खुला रखें' },
        body: {
          en: 'Using a laptop directly on beds or cushions blocks intake vents and traps heat inside. Always place the laptop on a firm, flat desk and schedule periodic internal dust cleaning if the fan runs loudly.',
          hi: 'लैपटॉप को बिस्तर या तकिए पर रखकर चलाने से हवा का प्रवाह रुकता है और मशीन गर्म होती है। हमेशा समतल टेबल का उपयोग करें और पंखा तेज आवाज करे तो अंदरूनी सफाई कराएं।',
        },
      },
      {
        id: 'sec-2',
        heading: { en: 'Upgrade Traditional Hard Drives to SSD', hi: 'पुरानी हार्ड डिस्क की जगह SSD लगवाएं' },
        body: {
          en: 'If your laptop takes several minutes to boot, replacing a mechanical HDD with a Solid-State Drive (SSD) is usually the single highest-impact upgrade for responsiveness and reliability.',
          hi: 'यदि आपका लैपटॉप चालू होने में कई मिनट लेता है, तो पुरानी हार्ड डिस्क की जगह SSD लगवाना गति और भरोसे के लिए सबसे प्रभावी अपग्रेड है।',
        },
      },
      {
        id: 'sec-3',
        heading: { en: 'Maintain Regular Backups', hi: 'नियमित डेटा बैकअप बनाए रखें' },
        body: {
          en: 'Never store critical Tally files, billing sheets, or family photos on a single drive without a secondary copy. Keep an external backup or cloud sync active every week.',
          hi: 'जरूरी टैली डेटा, बिलिंग फाइलें या परिवार की तस्वीरें केवल एक ही ड्राइव में न रखें। हर सप्ताह एक्सटर्नल ड्राइव या क्लाउड पर बैकअप अवश्य लें।',
        },
      },
    ],
    featuredImage: BLOG_LAPTOP_MAINT_IMG,
    tags: ['Laptop Care', 'SSD Upgrade', 'Hardware'],
    author: 'HK COMPUTERS Editorial Team',
    status: 'published',
    publishedAt: '2026-11-14T09:00:00.000Z',
    seoTitle: {
      en: '5 Practical Laptop Maintenance Tips | HK COMPUTERS Blog',
      hi: 'लैपटॉप मेंटेनेंस के 5 व्यावहारिक उपाय | HK COMPUTERS ब्लॉग',
    },
    seoDesc: {
      en: 'Learn how to prevent laptop overheating, slow boot times, and sudden data loss with simple maintenance habits.',
      hi: 'लैपटॉप को गर्म होने, धीमे चलने और डेटा नुकसान से बचाने के आसान और प्रभावी तरीके जानें।',
    },
    readMinutes: 3,
  },
  {
    id: 'blog-03',
    slug: 'what-to-do-immediately-after-accidental-data-loss',
    category: 'Data Recovery',
    title: {
      en: 'What to Do Immediately After Accidental File Deletion or Drive Errors',
      hi: 'गलती से फाइलें डिलीट होने या ड्राइव एरर आने पर तुरंत क्या करें',
    },
    excerpt: {
      en: 'Why stopping new writes to an affected drive is the most important first step toward successful data recovery.',
      hi: 'जानिए प्रभावित ड्राइव पर नया डेटा सेव न करना सफल डेटा रिकवरी का सबसे पहला और महत्वपूर्ण कदम क्यों है।',
    },
    sections: [
      {
        id: 'sec-1',
        heading: { en: 'Stop Using the Affected Drive Right Away', hi: 'प्रभावित ड्राइव का उपयोग तुरंत बंद करें' },
        body: {
          en: 'When files are deleted or a drive is accidentally formatted, the underlying data often remains intact until new files overwrite those storage sectors. Continuing to install software or copy files reduces recovery chances.',
          hi: 'फाइल डिलीट या ड्राइव फॉर्मेट होने पर डेटा अक्सर सेक्टर में मौजूद रहता है जब तक नया डेटा उस जगह को भर न दे। इसलिए उस ड्राइव पर कोई भी नया सॉफ्टवेयर या फाइल सेव न करें।',
        },
      },
      {
        id: 'sec-2',
        heading: { en: 'Avoid Repeated Formatting or Clicking Drives', hi: 'बार-बार फॉर्मेट करने से बचें' },
        body: {
          en: 'If Windows prompts "You need to format the disk before you can use it," click Cancel. Formatting adds unnecessary file-system changes. If a hard drive makes unusual clicking sounds, power it off and seek professional inspection.',
          hi: 'यदि कंप्यूटर "Format disk" का संदेश दिखाए, तो Cancel करें। यदि हार्ड ड्राइव से असामान्य क्लिक जैसी आवाज आए, तो तुरंत बंद करके विशेषज्ञ से जांच कराएं।',
        },
      },
    ],
    featuredImage: BLOG_DATA_BACKUP_IMG,
    tags: ['Data Recovery', 'Backup', 'Storage Safety'],
    author: 'HK COMPUTERS Editorial Team',
    status: 'published',
    publishedAt: '2026-11-18T09:00:00.000Z',
    seoTitle: {
      en: 'Immediate Steps After Accidental Data Loss | HK COMPUTERS Blog',
      hi: 'डेटा डिलीट होने पर तुरंत क्या करें | HK COMPUTERS ब्लॉग',
    },
    seoDesc: {
      en: 'Essential safety steps to protect deleted or formatted hard drives and maximize safe data recovery.',
      hi: 'डिलीट या फॉर्मेट हुए ड्राइव से सुरक्षित डेटा रिकवरी की संभावना बढ़ाने के आवश्यक कदम।',
    },
    readMinutes: 3,
  },
  {
    id: 'blog-04',
    slug: 'local-seo-and-google-business-profile-checklist',
    category: 'SEO',
    title: {
      en: 'Local SEO & Google Business Profile Essentials for Regional Businesses',
      hi: 'क्षेत्रीय व्यवसायों के लिए लोकल SEO और गूगल बिज़नेस प्रोफाइल गाइड',
    },
    excerpt: {
      en: 'How accurate business information, clean service pages, and honest local optimization help nearby customers discover your business on Google.',
      hi: 'सटीक पता, स्पष्ट सर्विस पेज और सही लोकल SEO से आसपास के ग्राहकों के लिए Google पर आपका व्यवसाय खोजना आसान बनता है।',
    },
    sections: [
      {
        id: 'sec-1',
        heading: { en: 'Keep Name, Address & Phone Consistent', hi: 'नाम, पता और फोन नंबर एकसमान रखें' },
        body: {
          en: 'Search engines verify trustworthiness by comparing your website footer, Contact page, Schema markup, and Google Business Profile. Keep your business name, street address, and phone number identical everywhere.',
          hi: 'सर्च इंजन आपकी वेबसाइट, कॉन्टैक्ट पेज, Schema और Google Business Profile की जानकारी का मिलान करते हैं। हर जगह नाम, पता और फोन नंबर बिल्कुल एकसमान रखें।',
        },
      },
      {
        id: 'sec-2',
        heading: { en: 'Build Dedicated Pages for Each Core Service', hi: 'प्रत्येक प्रमुख सेवा के लिए अलग पेज बनाएं' },
        body: {
          en: 'Instead of listing ten services in a single short paragraph, create structured individual service pages explaining problems solved, features, FAQs, and clear contact options.',
          hi: 'सभी सेवाओं को एक ही पैराग्राफ में लिखने के बजाय हर प्रमुख सेवा के लिए अलग पेज बनाएं, जिसमें विशेषताएं, प्रश्नोत्तर और स्पष्ट संपर्क विकल्प हों।',
        },
      },
    ],
    featuredImage: BLOG_LOCAL_SEO_IMG,
    tags: ['Local SEO', 'Google Business Profile', 'Digital Growth'],
    author: 'HK COMPUTERS Editorial Team',
    status: 'published',
    publishedAt: '2026-11-20T09:00:00.000Z',
    seoTitle: {
      en: 'Local SEO & Google Business Profile Checklist | HK COMPUTERS',
      hi: 'लोकल SEO और गूगल बिज़नेस प्रोफाइल गाइड | HK COMPUTERS',
    },
    seoDesc: {
      en: 'Actionable local SEO and Google Business Profile practices for businesses in Ujjain, Badnagar, and across India.',
      hi: 'उज्जैन, बड़नगर और पूरे भारत के व्यवसायों के लिए लोकल SEO और Google Business Profile की जरूरी जानकारी।',
    },
    readMinutes: 4,
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'General',
    question: {
      en: 'What services does HK COMPUTERS provide?',
      hi: 'HK COMPUTERS कौन-कौन सी सेवाएं प्रदान करता है?',
    },
    answer: {
      en: 'We provide Website Design & Development, WordPress, E-Commerce, Custom Websites, Android App Development, Digital Marketing, SEO, Google Business Profile setup, Computer & Laptop Repair, Data Recovery, School Management Software, Hotel & Agriculture Websites, Business Automation, and complete IT Solutions.',
      hi: 'हम वेबसाइट डिज़ाइन और डेवलपमेंट, वर्डप्रेस, ई-कॉमर्स, कस्टम वेबसाइट, एंड्रॉइड ऐप, डिजिटल मार्केटिंग, SEO, गूगल बिज़नेस प्रोफाइल, कंप्यूटर/लैपटॉप रिपेयर, डेटा रिकवरी, स्कूल मैनेजमेंट सॉफ्टवेयर, होटल व कृषि वेबसाइट्स, बिज़नेस ऑटोमेशन और संपूर्ण IT समाधान प्रदान करते हैं।',
    },
    status: 'published',
    sortOrder: 1,
  },
  {
    id: 'faq-02',
    category: 'Location & Reach',
    question: {
      en: 'Where is HK COMPUTERS located, and do you serve clients outside Ujjain?',
      hi: 'HK COMPUTERS कहाँ स्थित है, और क्या आप उज्जैन के बाहर भी सेवाएं देते हैं?',
    },
    answer: {
      en: 'HK COMPUTERS is based in Runija, Badnagar, Ujjain, Madhya Pradesh, India. We serve local hardware and IT clients across Badnagar and Ujjain, and deliver websites, software, apps, and digital services to clients across India.',
      hi: 'HK COMPUTERS रूणिजा, बड़नगर, उज्जैन, मध्य प्रदेश में स्थित है। हम बड़नगर व उज्जैन में हार्डवेयर और IT सेवाएं देते हैं, जबकि वेबसाइट, सॉफ्टवेयर, ऐप और डिजिटल सेवाएं पूरे भारत में उपलब्ध हैं।',
    },
    status: 'published',
    sortOrder: 2,
  },
  {
    id: 'faq-03',
    category: 'Websites',
    question: {
      en: 'Can my website support both Hindi and English languages?',
      hi: 'क्या मेरी वेबसाइट हिंदी और अंग्रेजी दोनों भाषाओं में बन सकती है?',
    },
    answer: {
      en: 'Yes. We build clean bilingual Hindi and English websites with a smooth language switcher, readable Noto Sans Devanagari typography, and bilingual SEO metadata.',
      hi: 'हाँ। हम सरल भाषा स्विचर, पठनीय देवनागरी फॉन्ट और द्विभाषी SEO के साथ हिंदी और अंग्रेजी दोनों भाषाओं में वेबसाइट बनाते हैं।',
    },
    status: 'published',
    sortOrder: 3,
  },
  {
    id: 'faq-04',
    category: 'Websites',
    question: {
      en: 'Will I be able to manage my website content without coding?',
      hi: 'क्या मैं बिना कोडिंग के अपनी वेबसाइट का कंटेंट अपडेट कर सकूँगा?',
    },
    answer: {
      en: 'Yes. Our CMS websites include a clean admin panel where you can edit pages, services, blog articles, images, FAQs, and manage customer enquiries easily.',
      hi: 'हाँ। हमारी CMS वेबसाइट में सरल एडमिन पैनल मिलता है जहाँ से आप पेज, सेवाएं, ब्लॉग, इमेज, FAQ और ग्राहक पूछताछ आसानी से प्रबंधित कर सकते हैं।',
    },
    status: 'published',
    sortOrder: 4,
  },
  {
    id: 'faq-05',
    category: 'Pricing & Quotes',
    question: {
      en: 'How do I get a price estimate for my project?',
      hi: 'मुझे अपने प्रोजेक्ट की कीमत का अनुमान कैसे मिलेगा?',
    },
    answer: {
      en: 'You can submit your requirements through our Request a Quote form, contact us on WhatsApp at +91 7400740765, or call us directly. We provide a transparent itemized proposal based on your exact scope.',
      hi: 'आप हमारी वेबसाइट के कोटेशन फॉर्म, WhatsApp (+91 7400740765) या सीधे कॉल के माध्यम से आवश्यकता साझा कर सकते हैं। हम आपके कार्य के अनुसार पारदर्शी प्रपोज़ल देते हैं।',
    },
    status: 'published',
    sortOrder: 5,
  },
  {
    id: 'faq-06',
    category: 'Hardware & Recovery',
    question: {
      en: 'Is my data kept confidential during laptop repair or data recovery?',
      hi: 'क्या लैपटॉप रिपेयर या डेटा रिकवरी के दौरान मेरा डेटा गोपनीय रहता है?',
    },
    answer: {
      en: 'Yes. Client data confidentiality is strictly respected during diagnostics, repairs, and data recovery workflows.',
      hi: 'हाँ। जांच, रिपेयर और डेटा रिकवरी के दौरान ग्राहक के डेटा की गोपनीयता का पूरा ध्यान रखा जाता है।',
    },
    status: 'published',
    sortOrder: 6,
  },
  {
    id: 'faq-07',
    category: 'Support',
    question: {
      en: 'Do you provide support after launching the website or software?',
      hi: 'क्या वेबसाइट या सॉफ्टवेयर लॉन्च होने के बाद भी सहायता मिलती है?',
    },
    answer: {
      en: 'Yes. We provide handover training, backup guidance, and ongoing technical support options so your website stays secure and updated.',
      hi: 'हाँ। हम लॉन्च के बाद उपयोग प्रशिक्षण, बैकअप मार्गदर्शन और निरंतर तकनीकी सहायता के विकल्प प्रदान करते हैं।',
    },
    status: 'published',
    sortOrder: 7,
  },
];

export const INITIAL_PAGES: ManagedPage[] = [
  {
    id: 'page-home',
    slug: 'home',
    title: { en: 'Home', hi: 'होम' },
    seoTitle: {
      en: 'HK COMPUTERS — Smart Digital Solutions, Websites & IT Services',
      hi: 'HK COMPUTERS — स्मार्ट डिजिटल समाधान, वेबसाइट और IT सेवाएं',
    },
    seoDesc: {
      en: 'We help businesses grow with professional websites, digital solutions, software, marketing and reliable IT services from Runija, Badnagar, Ujjain.',
      hi: 'वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग और आधुनिक IT समाधानों के साथ अपने व्यवसाय को आगे बढ़ाएं। HK COMPUTERS, रूणिजा, बड़नगर, उज्जैन।',
    },
    status: 'published',
    updatedAt: NOW,
    sections: [
      {
        id: 'home-hero',
        key: 'hero',
        label: 'Hero Section',
        heading: {
          en: 'Smart Digital Solutions for Growing Businesses',
          hi: 'आपके व्यवसाय को डिजिटल पहचान और नई ऊंचाइयों तक पहुँचाने के लिए आधुनिक तकनीकी समाधान।',
        },
        description: {
          en: 'We help businesses grow with professional websites, digital solutions, software, marketing and reliable IT services.',
          hi: 'वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग और आधुनिक IT समाधानों के साथ अपने व्यवसाय को आगे बढ़ाएं।',
        },
        image: HERO_ENTERPRISE_IMG,
        ctaText: { en: 'Explore Our Services', hi: 'हमारी सेवाएं देखें' },
        ctaLink: '/services',
        secondaryCtaText: { en: 'Get Free Consultation', hi: 'मुफ्त परामर्श लें' },
        secondaryCtaLink: '/quote',
        enabled: true,
        sortOrder: 1,
      },
      {
        id: 'home-services',
        key: 'services',
        label: 'Services Overview',
        heading: {
          en: 'Complete Digital & IT Services Under One Roof',
          hi: 'एक ही छत के नीचे संपूर्ण डिजिटल और IT सेवाएं',
        },
        description: {
          en: 'From business websites and custom software to digital marketing, laptop repair, and data recovery — engineered cleanly for reliability.',
          hi: 'बिज़नेस वेबसाइट और कस्टम सॉफ्टवेयर से लेकर डिजिटल मार्केटिंग, लैपटॉप रिपेयर और डेटा रिकवरी तक—हर सेवा भरोसेमंद मानकों के साथ।',
        },
        image: WEB_IMG,
        ctaText: { en: 'View All 15 Services', hi: 'सभी 15 सेवाएं देखें' },
        ctaLink: '/services',
        enabled: true,
        sortOrder: 2,
      },
      {
        id: 'home-founder',
        key: 'founder',
        label: 'Founder Profile',
        heading: {
          en: 'Meet the Founder Behind HK COMPUTERS',
          hi: 'HK COMPUTERS के संस्थापक से मिलें',
        },
        description: {
          en: 'Direct leadership, accountable engineering, and practical technology guidance for local entrepreneurs and growing enterprises.',
          hi: 'स्थानीय उद्यमियों, संस्थानों और बढ़ते व्यवसायों के लिए सीधा मार्गदर्शन और भरोसेमंद तकनीकी समाधान।',
        },
        image: '/assets/aistudio/file_00000000f2a88208ba3b13e370309154_f6077454.webp',
        ctaText: { en: 'View Full Profile', hi: 'संपूर्ण परिचय देखें' },
        ctaLink: '/founder',
        secondaryCtaText: { en: 'Get Free Consultation', hi: 'मुफ्त परामर्श लें' },
        secondaryCtaLink: '/quote',
        enabled: true,
        sortOrder: 3,
      },
      {
        id: 'home-why',
        key: 'why_choose',
        label: 'Why Choose HK COMPUTERS',
        heading: {
          en: 'Built on Honest Engineering, Clear Communication, and Dependable Delivery',
          hi: 'ईमानदार तकनीक, स्पष्ट संवाद और भरोसेमंद डिलीवरी पर आधारित',
        },
        description: {
          en: 'We focus on practical, long-term technology choices tailored to your actual business goals—never unnecessary complexity.',
          hi: 'हम आपके वास्तविक व्यावसायिक लक्ष्यों के अनुसार व्यावहारिक और टिकाऊ तकनीकी समाधान बनाते हैं।',
        },
        image: WEB_IMG,
        ctaText: { en: 'About HK COMPUTERS', hi: 'हमारे बारे में जानें' },
        ctaLink: '/about',
        enabled: true,
        sortOrder: 4,
      },
      {
        id: 'home-portfolio',
        key: 'portfolio',
        label: 'Featured Portfolio',
        heading: {
          en: 'Work Showcase & Architecture Demos',
          hi: 'प्रोजेक्ट शोकेस और डिजिटल समाधान',
        },
        description: {
          en: 'Verified client projects published directly through our CMS alongside our solution architecture capabilities across industries.',
          hi: 'हमारे CMS से प्रकाशित सत्यापित प्रोजेक्ट्स और विभिन्न उद्योगों के लिए तैयार डिजिटल समाधान।',
        },
        image: HERO_ENTERPRISE_IMG,
        ctaText: { en: 'Explore Portfolio', hi: 'पोर्टफोलियो देखें' },
        ctaLink: '/portfolio',
        enabled: true,
        sortOrder: 5,
      },
      {
        id: 'home-process',
        key: 'process',
        label: 'How We Work',
        heading: {
          en: 'A Clear Four-Step Delivery Process',
          hi: 'हमारी स्पष्ट चार-चरणीय कार्यप्रणाली',
        },
        description: {
          en: 'Structured execution from initial consultation to tested deployment and ongoing support.',
          hi: 'प्रारंभिक परामर्श से लेकर परीक्षण, लॉन्च और निरंतर तकनीकी सहायता तक व्यवस्थित प्रक्रिया।',
        },
        image: '',
        ctaText: { en: 'Request a Quote', hi: 'कोटेशन प्राप्त करें' },
        ctaLink: '/quote',
        enabled: true,
        sortOrder: 6,
      },
      {
        id: 'home-industries',
        key: 'industries',
        label: 'Industries We Serve',
        heading: {
          en: 'Focused Digital Solutions for Key Industries',
          hi: 'प्रमुख उद्योगों के लिए विशेष डिजिटल समाधान',
        },
        description: {
          en: 'Purpose-built websites and software for education, hospitality, agriculture, retail, and local service enterprises.',
          hi: 'शिक्षा, होटल व रिसॉर्ट, कृषि व्यवसाय, रिटेल और स्थानीय उद्यमों के लिए समर्पित वेबसाइट व सॉफ्टवेयर।',
        },
        image: MARKETING_IMG,
        ctaText: { en: 'Discuss Your Industry', hi: 'अपने उद्योग पर चर्चा करें' },
        ctaLink: '/contact',
        enabled: true,
        sortOrder: 7,
      },
      {
        id: 'home-testimonials',
        key: 'testimonials',
        label: 'Client Testimonials',
        heading: {
          en: 'Verified Client Feedback',
          hi: 'ग्राहकों के वास्तविक अनुभव',
        },
        description: {
          en: 'We publish only genuine, verified reviews submitted by real clients—never fabricated ratings.',
          hi: 'हम केवल वास्तविक ग्राहकों द्वारा साझा किए गए सत्यापित अनुभव ही प्रकाशित करते हैं।',
        },
        image: '',
        ctaText: { en: 'View Testimonials', hi: 'सभी अनुभव देखें' },
        ctaLink: '/testimonials',
        enabled: true,
        sortOrder: 8,
      },
      {
        id: 'home-blog',
        key: 'blog',
        label: 'Latest Blog & Guides',
        heading: {
          en: 'Practical Guides on Websites, SEO & Computing',
          hi: 'वेबसाइट, SEO और कंप्यूटर पर उपयोगी लेख',
        },
        description: {
          en: 'Clear bilingual articles written to help business owners make informed digital and IT decisions.',
          hi: 'व्यवसाय मालिकों के लिए वेबसाइट, सुरक्षा और तकनीक पर सरल हिंदी-अंग्रेजी मार्गदर्शन।',
        },
        image: '',
        ctaText: { en: 'Read All Articles', hi: 'सभी लेख पढ़ें' },
        ctaLink: '/blog',
        enabled: true,
        sortOrder: 9,
      },
      {
        id: 'home-cta',
        key: 'cta',
        label: 'Bottom Call to Action',
        heading: {
          en: 'Ready to Build a Stronger Digital Presence?',
          hi: 'क्या आप अपने व्यवसाय को डिजिटल रूप से मजबूत बनाने के लिए तैयार हैं?',
        },
        description: {
          en: 'Speak directly with HK COMPUTERS in Runija, Badnagar, Ujjain for a clear consultation and transparent project estimate.',
          hi: 'स्पष्ट परामर्श और पारदर्शी प्रोजेक्ट एस्टिमेट के लिए HK COMPUTERS से सीधे बात करें।',
        },
        image: '',
        ctaText: { en: 'Get Free Consultation', hi: 'मुफ्त परामर्श लें' },
        ctaLink: '/quote',
        secondaryCtaText: { en: 'WhatsApp Us', hi: 'WhatsApp करें' },
        secondaryCtaLink: 'https://wa.me/917400740765',
        enabled: true,
        sortOrder: 10,
      },
    ],
  },
  {
    id: 'page-about',
    slug: 'about',
    title: { en: 'About Us', hi: 'हमारे बारे में' },
    seoTitle: { en: 'About HK COMPUTERS | Digital Technology & IT Agency', hi: 'HK COMPUTERS के बारे में | डिजिटल टेक्नोलॉजी और IT एजेंसी' },
    seoDesc: {
      en: 'Learn about HK COMPUTERS in Runija, Badnagar, Ujjain — our mission, engineering principles, and full-spectrum digital & IT capabilities.',
      hi: 'रूणिजा, बड़नगर, उज्जैन स्थित HK COMPUTERS के उद्देश्य, कार्यप्रणाली और डिजिटल व IT सेवाओं के बारे में जानें।',
    },
    status: 'published',
    updatedAt: NOW,
    sections: [
      {
        id: 'about-intro',
        key: 'intro',
        label: 'Agency Introduction',
        heading: {
          en: 'We Design, We Develop, We Deliver — With Clarity and Integrity.',
          hi: 'हम डिज़ाइन करते हैं, विकसित करते हैं और समय पर डिलीवर करते हैं।',
        },
        description: {
          en: 'Based in Runija, Badnagar, Ujjain (Madhya Pradesh, India), HK COMPUTERS combines modern web engineering, custom business software, digital marketing, and dependable computer hardware & data recovery services under one roof.',
          hi: 'रूणिजा, बड़नगर, उज्जैन (मध्य प्रदेश) में स्थित HK COMPUTERS आधुनिक वेबसाइट डिज़ाइन, कस्टम सॉफ्टवेयर, डिजिटल मार्केटिंग तथा विश्वसनीय कंप्यूटर रिपेयर और डेटा रिकवरी सेवाएं एक साथ प्रदान करता है।',
        },
        image: WEB_IMG,
        ctaText: { en: 'Meet the Founder', hi: 'संस्थापक से मिलें' },
        ctaLink: '/founder',
        enabled: true,
        sortOrder: 1,
      },
    ],
  },
  {
    id: 'page-contact',
    slug: 'contact',
    title: { en: 'Contact Us', hi: 'संपर्क करें' },
    seoTitle: { en: 'Contact HK COMPUTERS | Runija, Badnagar, Ujjain', hi: 'HK COMPUTERS से संपर्क करें | रूणिजा, बड़नगर, उज्जैन' },
    seoDesc: {
      en: 'Contact HK COMPUTERS via phone, WhatsApp (+91 7400740765), or enquiry form for websites, software, marketing, and IT services.',
      hi: 'वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग और IT सेवाओं के लिए HK COMPUTERS (+91 7400740765) से संपर्क करें।',
    },
    status: 'published',
    updatedAt: NOW,
    sections: [
      {
        id: 'contact-hero',
        key: 'hero',
        label: 'Contact Intro',
        heading: { en: 'Let’s Discuss Your Project or IT Requirement', hi: 'अपने प्रोजेक्ट या IT आवश्यकता पर बात करें' },
        description: {
          en: 'Reach us directly by phone, WhatsApp, email, or the enquiry form below. Every submission receives a dedicated enquiry reference ID.',
          hi: 'फोन, WhatsApp, ईमेल या नीचे दिए गए फॉर्म से सीधे जुड़ें। हर पूछताछ पर एक यूनिक रेफरेंस नंबर प्राप्त होता है।',
        },
        image: '',
        ctaText: { en: 'Request Detailed Quote', hi: 'विस्तृत कोटेशन फॉर्म भरें' },
        ctaLink: '/quote',
        enabled: true,
        sortOrder: 1,
      },
    ],
  },
];

export const FOUNDER_PORTRAIT_URL = '/assets/aistudio/file_00000000f2a88208ba3b13e370309154_f6077454.webp';

export const INITIAL_MEDIA: MediaItem[] = [
  {
    id: 'media-founder-01',
    filename: 'file_00000000f2a88208ba3b13e370309154_f6077454.webp',
    originalName: 'hariom-kushwah-founder.webp',
    url: FOUNDER_PORTRAIT_URL,
    category: 'Founder',
    folder: 'founder',
    altText: 'Hariom Kushwah — Founder & Technology Solutions Developer, HK COMPUTERS',
    caption: 'Hariom Kushwah, Founder of HK COMPUTERS',
    description: 'Official portrait photograph of HK COMPUTERS founder Hariom Kushwah.',
    mimeType: 'image/webp',
    sizeBytes: 165000,
    width: 1024,
    height: 1024,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-01',
    filename: 'hero_digital_agency_1795320752863.jpg',
    originalName: 'hero-digital-agency.jpg',
    url: HERO_IMG,
    category: 'Banner',
    folder: 'banners',
    altText: 'HK COMPUTERS multi-device website and application showcase',
    caption: 'Multi-device web & software engineering preview',
    description: 'Primary hero graphic representing responsive desktop, laptop, and mobile web solutions.',
    mimeType: 'image/jpeg',
    sizeBytes: 245000,
    width: 1408,
    height: 768,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-02',
    filename: 'service_web_software_1795320753255.jpg',
    originalName: 'service-web-software.jpg',
    url: WEB_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Modern business software and custom web dashboard workspace',
    caption: 'Web & software development studio preview',
    description: 'Service graphic for Website Development, Custom Portals, E-Commerce, and School Software.',
    mimeType: 'image/jpeg',
    sizeBytes: 218000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-03',
    filename: 'service_hardware_repair_1795320752475.jpg',
    originalName: 'service-hardware-repair.jpg',
    url: HARDWARE_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Precision computer and laptop repair workbench with SSD and diagnostic tools',
    caption: 'Computer repair, SSD upgrade & data recovery lab',
    description: 'Service graphic for Computer & Laptop Repair, Data Recovery, and IT Solutions.',
    mimeType: 'image/jpeg',
    sizeBytes: 232000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-04',
    filename: 'service_marketing_seo_1795320753376.jpg',
    originalName: 'service-marketing-seo.jpg',
    url: MARKETING_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Digital marketing strategy and search analytics workspace',
    caption: 'SEO, Digital Marketing & Google Business Profile strategy',
    description: 'Service graphic for Digital Marketing, SEO, and Google Business Profile setup.',
    mimeType: 'image/jpeg',
    sizeBytes: 196000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-05',
    filename: 'hero_enterprise_agency_1795371763124.jpg',
    originalName: 'hero-enterprise-agency.jpg',
    url: HERO_ENTERPRISE_IMG,
    category: 'Banner',
    folder: 'banners',
    altText: 'HK COMPUTERS enterprise web and mobile interface showcase',
    caption: 'Enterprise agency workstation showcase',
    description: 'Flagship hero visual showing laptop and smartphone responsive dashboards.',
    mimeType: 'image/jpeg',
    sizeBytes: 256000,
    width: 1408,
    height: 768,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-06',
    filename: 'srv_wordpress_cms_1795371764946.jpg',
    originalName: 'wordpress-cms-studio.jpg',
    url: WORDPRESS_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'WordPress modular CMS studio workspace',
    caption: 'WordPress Development',
    description: 'Dedicated service photography for WordPress Websites.',
    mimeType: 'image/jpeg',
    sizeBytes: 220000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-07',
    filename: 'srv_ecommerce_store_1795371765945.jpg',
    originalName: 'ecommerce-storefront.jpg',
    url: ECOMMERCE_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Modern e-commerce storefront on laptop and smartphone',
    caption: 'E-Commerce Websites',
    description: 'Dedicated service photography for E-Commerce Websites.',
    mimeType: 'image/jpeg',
    sizeBytes: 224000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-08',
    filename: 'srv_android_mobile_1795371763969.jpg',
    originalName: 'android-mobile-apps.jpg',
    url: ANDROID_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Android application interface showcase on dual smartphones',
    caption: 'Android Application Development',
    description: 'Dedicated service photography for Android App Development.',
    mimeType: 'image/jpeg',
    sizeBytes: 215000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-09',
    filename: 'srv_seo_analytics_1795371768135.jpg',
    originalName: 'seo-search-analytics.jpg',
    url: SEO_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Search visibility analytics and SEO performance workstation',
    caption: 'SEO Services',
    description: 'Dedicated service photography for Search Engine Optimization.',
    mimeType: 'image/jpeg',
    sizeBytes: 228000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-10',
    filename: 'srv_data_recovery_1795371764454.jpg',
    originalName: 'data-recovery-lab.jpg',
    url: DATA_RECOVERY_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Precision hard drive and NVMe SSD data recovery workbench',
    caption: 'Data Recovery Lab',
    description: 'Dedicated service photography for Data Recovery.',
    mimeType: 'image/jpeg',
    sizeBytes: 234000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-11',
    filename: 'srv_school_software_1795371765446.jpg',
    originalName: 'school-management-software.jpg',
    url: SCHOOL_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'School administration desk running academic management software',
    caption: 'School Management Software',
    description: 'Dedicated service photography for School Management Software.',
    mimeType: 'image/jpeg',
    sizeBytes: 230000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-12',
    filename: 'srv_hotel_resort_1795371764997.jpg',
    originalName: 'hotel-resort-hospitality.jpg',
    url: HOTEL_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Boutique resort courtyard with direct room booking tablet',
    caption: 'Hotel & Resort Websites',
    description: 'Dedicated service photography for Hotel & Resort Websites.',
    mimeType: 'image/jpeg',
    sizeBytes: 242000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-13',
    filename: 'srv_agriculture_web_1795371764949.jpg',
    originalName: 'agriculture-business-catalog.jpg',
    url: AGRI_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Indian agricultural farmland with bilingual crop catalog tablet',
    caption: 'Agriculture Business Websites',
    description: 'Dedicated service photography for Agriculture Business Websites.',
    mimeType: 'image/jpeg',
    sizeBytes: 238000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-14',
    filename: 'srv_business_automation_1795371764534.jpg',
    originalName: 'business-workflow-automation.jpg',
    url: AUTOMATION_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Executive ultrawide display showing CRM pipeline and workflow automation',
    caption: 'Business Automation',
    description: 'Dedicated service photography for Business Automation.',
    mimeType: 'image/jpeg',
    sizeBytes: 221000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-15',
    filename: 'srv_custom_web_portal_1795393201600.jpg',
    originalName: 'custom-web-portal-engineering.jpg',
    url: CUSTOM_WEB_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Software engineers collaborating on custom web portal architecture diagrams',
    caption: 'Custom Websites & Portals',
    description: 'Dedicated service photography for Custom Websites.',
    mimeType: 'image/jpeg',
    sizeBytes: 226000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-16',
    filename: 'srv_gbp_local_shop_1795393200793.jpg',
    originalName: 'google-business-profile-storefront.jpg',
    url: GBP_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'Local shop owner holding a smartphone showing verified Google Business Profile map pin',
    caption: 'Google Business Profile Setup',
    description: 'Dedicated service photography for Google Business Profile.',
    mimeType: 'image/jpeg',
    sizeBytes: 230000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-17',
    filename: 'srv_it_solutions_network_1795393204342.jpg',
    originalName: 'it-solutions-network-rack.jpg',
    url: IT_SOLUTIONS_IMG,
    category: 'Services',
    folder: 'services',
    altText: 'IT engineer inspecting structured enterprise network switch rack and cabling',
    caption: 'Complete IT Solutions',
    description: 'Dedicated service photography for IT Solutions.',
    mimeType: 'image/jpeg',
    sizeBytes: 235000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-18',
    filename: 'blog_local_business_mobile_1795393211760.jpg',
    originalName: 'blog-local-business-mobile.jpg',
    url: BLOG_LOCAL_BIZ_IMG,
    category: 'Blog',
    folder: 'blog',
    altText: 'Shopkeeper showing mobile business website to a customer on a smartphone',
    caption: 'Local Business Mobile Website Guide',
    description: 'Dedicated article photography for local business website blog post.',
    mimeType: 'image/jpeg',
    sizeBytes: 220000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-19',
    filename: 'blog_laptop_cooling_ssd_1795393212240.jpg',
    originalName: 'blog-laptop-maintenance-ssd.jpg',
    url: BLOG_LAPTOP_MAINT_IMG,
    category: 'Blog',
    folder: 'blog',
    altText: 'Technician installing NVMe M.2 SSD beside copper laptop cooling fan on ESD mat',
    caption: 'Laptop Maintenance & SSD Upgrade Guide',
    description: 'Dedicated article photography for laptop maintenance blog post.',
    mimeType: 'image/jpeg',
    sizeBytes: 224000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-20',
    filename: 'blog_data_backup_drives_1795393209636.jpg',
    originalName: 'blog-data-backup-storage.jpg',
    url: BLOG_DATA_BACKUP_IMG,
    category: 'Blog',
    folder: 'blog',
    altText: 'External SSD, rugged hard drive, and memory cards arranged for safe backup',
    caption: 'Data Safety & Recovery Checklist',
    description: 'Dedicated article photography for accidental data loss blog post.',
    mimeType: 'image/jpeg',
    sizeBytes: 215000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
  {
    id: 'media-21',
    filename: 'blog_local_seo_street_1795393209504.jpg',
    originalName: 'blog-local-seo-maps.jpg',
    url: BLOG_LOCAL_SEO_IMG,
    category: 'Blog',
    folder: 'blog',
    altText: 'Person checking nearby shops on Google Maps smartphone along a commercial street',
    caption: 'Local SEO & Maps Visibility Guide',
    description: 'Dedicated article photography for local SEO blog post.',
    mimeType: 'image/jpeg',
    sizeBytes: 228000,
    width: 1280,
    height: 960,
    uploadedAt: NOW,
    isBuiltin: true,
  },
];

export const DEFAULT_FOUNDER_PROFILE = {
  name: {
    en: 'Hariom Kushwah',
    hi: 'हरिओम कुशवाह',
  },
  role: {
    en: 'Founder & Technology Solutions Developer',
    hi: 'संस्थापक एवं टेक्नोलॉजी सॉल्यूशंस डेवलपर',
  },
  photo: FOUNDER_PORTRAIT_URL,
  headline: {
    en: 'Helping Businesses, Institutions & Local Entrepreneurs Grow Digitally',
    hi: 'व्यवसायों, संस्थानों और स्थानीय उद्यमियों के लिए आधुनिक डिजिटल एवं तकनीकी समाधान',
  },
  bio: {
    en: 'I help businesses, institutions, and local entrepreneurs grow digitally through modern websites, digital solutions, reliable technology services, and practical business automation.',
    hi: 'मैं व्यवसायों, संस्थानों और स्थानीय उद्यमियों को आधुनिक वेबसाइट, डिजिटल समाधान, तकनीकी सेवाएँ और बिजनेस ऑटोमेशन के माध्यम से डिजिटल रूप से आगे बढ़ने में सहायता करता हूँ।',
  },
  vision: {
    en: 'To empower regional and national businesses with clean, fast, and accessible digital infrastructure in both Hindi and English.',
    hi: 'क्षेत्रीय और राष्ट्रीय व्यवसायों को हिंदी व अंग्रेजी में स्वच्छ, तेज़ और सुलभ डिजिटल समाधान उपलब्ध कराना।',
  },
  mission: {
    en: 'Deliver every website, software product, marketing plan, and computer repair with transparent communication, technical discipline, and lasting support.',
    hi: 'प्रत्येक वेबसाइट, सॉफ्टवेयर, मार्केटिंग योजना और कंप्यूटर रिपेयर को पारदर्शी संवाद, तकनीकी गुणवत्ता और स्थायी सहायता के साथ पूरा करना।',
  },
  values: {
    en: [
      'Website Design & Development',
      'WordPress Development',
      'E-Commerce Solutions',
      'Android Application Development',
      'Digital Marketing',
      'SEO',
      'Computer & Laptop Services',
      'Data Recovery',
      'Business Automation',
    ],
    hi: [
      'वेबसाइट डिज़ाइन और डेवलपमेंट',
      'वर्डप्रेस डेवलपमेंट',
      'ई-कॉमर्स समाधान',
      'एंड्रॉइड एप्लिकेशन डेवलपमेंट',
      'डिजिटल मार्केटिंग',
      'SEO (सर्च इंजन ऑप्टिमाइज़ेशन)',
      'कंप्यूटर और लैपटॉप सेवाएं',
      'डेटा रिकवरी',
      'बिजनेस ऑटोमेशन',
    ],
  },
  phone: '+91 7400740765',
  email: 'info@hkcomputers.in',
  location: {
    en: 'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
    hi: 'रूणिजा, बड़नगर, उज्जैन, मध्य प्रदेश, भारत',
  },
  updatedAt: NOW,
};

export function createInitialDatabase(): CmsDatabase {
  return {
    admin: {
      username: 'admin',
      passwordHash: '',
      salt: '',
      setupComplete: false,
      updatedAt: NOW,
    },
    settings: {
      siteName: 'HK COMPUTERS',
      tagline: 'WE DESIGN · WE DEVELOP · WE DELIVER',
      logoUrl: '',
      faviconUrl: '',
      phone: '+91 7400740765',
      whatsapp: '917400740765',
      email: 'info@hkcomputers.in',
      website: 'https://www.hkcomputers.in',
      address: {
        en: 'Runija, Badnagar, Ujjain, Madhya Pradesh, India',
        hi: 'रूणिजा, बड़नगर, उज्जैन, मध्य प्रदेश, भारत',
      },
      businessHours: {
        en: 'Monday – Saturday: 10:00 AM – 7:30 PM',
        hi: 'सोमवार – शनिवार: सुबह 10:00 – शाम 7:30 बजे',
      },
      socialLinks: {
        facebook: '',
        instagram: '',
        linkedin: '',
        youtube: '',
        x: '',
      },
      colors: {
        primary: '#0B1F4D',
        secondary: '#FF7A00',
        background: '#FFFFFF',
        soft: '#F7F9FC',
      },
      headerCtaText: {
        en: 'Get Free Consultation',
        hi: 'मुफ्त परामर्श लें',
      },
      headerCtaLink: '/quote',
      footerAbout: {
        en: 'HK COMPUTERS delivers modern websites, software, Android applications, digital marketing, SEO, computer repair, data recovery, and IT solutions for growing businesses.',
        hi: 'HK COMPUTERS बढ़ते व्यवसायों के लिए आधुनिक वेबसाइट्स, सॉफ्टवेयर, एंड्रॉइड ऐप्स, डिजिटल मार्केटिंग, SEO, कंप्यूटर रिपेयर, डेटा रिकवरी और IT समाधान प्रदान करता है।',
      },
      defaultLang: 'en',
      seoDefaults: {
        titleSuffix: ' | HK COMPUTERS',
        defaultDescription: {
          en: 'Smart digital solutions, websites, software, SEO, digital marketing, and IT services by HK COMPUTERS in Runija, Badnagar, Ujjain, MP.',
          hi: 'HK COMPUTERS रूणिजा, बड़नगर, उज्जैन द्वारा स्मार्ट डिजिटल समाधान, वेबसाइट, सॉफ्टवेयर, SEO और IT सेवाएं।',
        },
        ogImage: HERO_IMG,
        robotsTxt: `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: https://www.hkcomputers.in/sitemap.xml\n`,
      },
      analytics: {
        ga4MeasurementId: '',
        gscVerificationCode: '',
      },
      security: {
        sessionTimeoutMinutes: 60,
      },
    },
    founder: DEFAULT_FOUNDER_PROFILE,
    pages: INITIAL_PAGES,
    services: INITIAL_SERVICES,
    portfolio: [],
    blog: INITIAL_BLOG_POSTS,
    faqs: INITIAL_FAQS,
    testimonials: [],
    enquiries: [],
    proposals: [],
    media: INITIAL_MEDIA,
    redirects: [],
    notifications: [
      {
        id: 'notif-welcome',
        type: 'system',
        title: 'CMS Initialized',
        message: 'HK COMPUTERS CMS is ready. Hariom Kushwah’s Founder Profile is linked and ready.',
        read: false,
        createdAt: NOW,
      },
    ],
    activityLogs: [
      {
        id: 'act-init',
        actor: 'system',
        action: 'SYSTEM_INIT',
        entity: 'CMS',
        details: 'Initialized HK COMPUTERS bilingual website and CMS database with 15 core services.',
        ip: '127.0.0.1',
        createdAt: NOW,
      },
    ],
    pageViews: [],
  };
}
