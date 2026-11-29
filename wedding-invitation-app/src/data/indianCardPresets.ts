import type {
  WeddingEvent,
  WeddingFamilyDetails,
  WeddingHindiWritingStyle,
  WeddingTemplateSlug,
  WeddingTraditionalMotif,
} from '../types/wedding.ts';

export const INDIAN_HERITAGE_TEMPLATE_SLUGS: WeddingTemplateSlug[] = [
  'shubh-vivah-patrika',
  'rajwadi-kankotri',
  'malwi-mangal-patrika',
  'mayur-shehnai-booklet',
  'swarna-mandala-parinay',
];

export function isIndianHeritageTemplate(slug?: string | null): boolean {
  if (!slug) return false;
  return INDIAN_HERITAGE_TEMPLATE_SLUGS.includes(slug as WeddingTemplateSlug);
}

export interface HindiWritingStyleMeta {
  id: WeddingHindiWritingStyle;
  labelHi: string;
  labelEn: string;
  descriptionHi: string;
  descriptionEn: string;
  sampleLine: string;
}

export const HINDI_WRITING_STYLES: HindiWritingStyleMeta[] = [
  {
    id: 'paramparik',
    labelHi: 'पारंपरिक',
    labelEn: 'Traditional',
    descriptionHi: 'क्लासिक हिंदी विवाह पत्रिका की मर्यादित और स्नेहभरी भाषा।',
    descriptionEn: 'Classic dignified Hindi Vivah Patrika wording with timeless warmth.',
    sampleLine: 'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।',
  },
  {
    id: 'dharmik',
    labelHi: 'धार्मिक',
    labelEn: 'Devotional',
    descriptionHi: 'श्री गणेश वंदना, वैदिक मंत्रों और ईश्वर के आशीर्वाद से सुसज्जित।',
    descriptionEn: 'Enriched with Ganesh Vandana, Vedic shlokas, and divine blessings.',
    sampleLine: 'मंगलम् भगवान विष्णुः मंगलम् गरुड़ध्वजः — ईश्वरीय कृपा से पाणिग्रहण संस्कार।',
  },
  {
    id: 'rajasthani',
    labelHi: 'राजस्थानी',
    labelEn: 'Rajasthani',
    descriptionHi: 'पधारो म्हारे देश और रजवाड़ी मनुहार के साथ शाही आमंत्रण।',
    descriptionEn: 'Warm Marwari-Rajasthani hospitality with royal Manuhar phrases.',
    sampleLine: 'थारे बिना म्हारे आंगन री रौनक अधूरी है — सादर मनुहार पधारजो सा।',
  },
  {
    id: 'malwi',
    labelHi: 'मालवी',
    labelEn: 'Malwi',
    descriptionHi: 'उज्जैन-मालवा की मिठास, अपनत्व और पारंपरिक मालवी नेवता।',
    descriptionEn: 'Authentic Ujjain-Malwa warmth and affectionate Malwi invitation tone.',
    sampleLine: 'महाकाल की नगरी की ओर सूं आप सपरिवार ने ब्याव रो स्नेहभर्यो नेवतो।',
  },
  {
    id: 'adhunik',
    labelHi: 'आधुनिक',
    labelEn: 'Modern Hindi',
    descriptionHi: 'सरल, संक्षिप्त और नई पीढ़ी के अनुरूप सुरुचिपूर्ण हिंदी शैली।',
    descriptionEn: 'Crisp, graceful contemporary Hindi for modern Indian families.',
    sampleLine: 'दो दिलों और दो परिवारों के इस सुंदर मिलन में आपकी उपस्थिति हमारे लिए अनमोल है।',
  },
  {
    id: 'shahi',
    labelHi: 'शाही',
    labelEn: 'Royal Heritage',
    descriptionHi: 'राजसी ठाठ-बाट और भव्य उत्सव के लिए अलंकृत शब्दावली।',
    descriptionEn: 'Ornate imperial phrasing tailored for grand palace celebrations.',
    sampleLine: 'शाही शहनाई और मंगल दीपों के बीच हमारे कुल के इस महाउत्सव की शोभा बढ़ाएं।',
  },
  {
    id: 'saral_bhavpurn',
    labelHi: 'सरल एवं भावपूर्ण',
    labelEn: 'Simple & Heartfelt',
    descriptionHi: 'हृदय को छू लेने वाली सहज और आत्मीय पारिवारिक भाषा।',
    descriptionEn: 'Warm, intimate, and deeply emotional family-centered wording.',
    sampleLine: 'आपका स्नेह और आशीर्वाद ही हमारे बच्चों के नए जीवन की सबसे बड़ी पूँजी है।',
  },
];

export interface TraditionalMotifMeta {
  id: WeddingTraditionalMotif;
  labelHi: string;
  labelEn: string;
  subtitle: string;
}

export const TRADITIONAL_MOTIF_OPTIONS: TraditionalMotifMeta[] = [
  {
    id: 'ganesh',
    labelHi: 'श्री गणेश जी',
    labelEn: 'Shree Ganesh Ji',
    subtitle: 'Sacred auspicious opening emblem',
  },
  {
    id: 'kalash',
    labelHi: 'मंगल कलश',
    labelEn: 'Mangal Kalash',
    subtitle: 'Brass pot with mango leaves & coconut',
  },
  {
    id: 'peacock',
    labelHi: 'मोर पंख',
    labelEn: 'Peacock Feather',
    subtitle: 'Royal Mor Pankh festive crest',
  },
  {
    id: 'shehnai',
    labelHi: 'मंगल शहनाई',
    labelEn: 'Ceremonial Shehnai',
    subtitle: 'Crossed wedding shehnai instruments',
  },
  {
    id: 'mandala',
    labelHi: 'स्वर्ण मंडल',
    labelEn: 'Golden Mandala',
    subtitle: '16-petal heirloom floral sunburst',
  },
  {
    id: 'floral_toran',
    labelHi: 'बंदनवार तोरण',
    labelEn: 'Marigold & Mango Toran',
    subtitle: 'Festive doorway garland border',
  },
  {
    id: 'couple_illustration',
    labelHi: 'वर-वधू चित्रण',
    labelEn: 'Bride & Groom Crest',
    subtitle: 'Traditional wedding miniature medallion',
  },
];

export interface BookletChapterMeta {
  id: string;
  stepNumber: number;
  labelHi: string;
  labelEn: string;
  shortHi: string;
  shortEn: string;
}

export const BOOKLET_CHAPTERS: BookletChapterMeta[] = [
  { id: 'cover', stepNumber: 1, labelHi: 'शुभारंभ आवरण', labelEn: 'Invitation Cover', shortHi: 'शुभारंभ', shortEn: 'Cover' },
  { id: 'ganesh', stepNumber: 2, labelHi: 'गणेश वंदना', labelEn: 'Ganesh Vandana', shortHi: 'गणेश वंदना', shortEn: 'Ganesh' },
  { id: 'couple', stepNumber: 3, labelHi: 'वर-वधू परिचय', labelEn: 'Bride & Groom', shortHi: 'वर-वधू', shortEn: 'Couple' },
  { id: 'invitation', stepNumber: 4, labelHi: 'विवाह निमंत्रण', labelEn: 'Wedding Invitation', shortHi: 'निमंत्रण', shortEn: 'Invite' },
  { id: 'events', stepNumber: 5, labelHi: 'मांगलिक कार्यक्रम', labelEn: 'Wedding Functions', shortHi: 'कार्यक्रम', shortEn: 'Events' },
  { id: 'family', stepNumber: 6, labelHi: 'परिवार परिचय', labelEn: 'Family Invitation', shortHi: 'परिवार', shortEn: 'Family' },
  { id: 'venue', stepNumber: 7, labelHi: 'विवाह स्थल व मार्ग', labelEn: 'Venue & Directions', shortHi: 'स्थल', shortEn: 'Venue' },
  { id: 'rsvp', stepNumber: 8, labelHi: 'RSVP व संपर्क', labelEn: 'RSVP & Contact', shortHi: 'RSVP', shortEn: 'RSVP' },
  { id: 'blessing', stepNumber: 9, labelHi: 'समापन आशीर्वाद', labelEn: 'Closing Blessing', shortHi: 'आभार', shortEn: 'Blessing' },
];

export const CURATED_GANESH_VANDANA_SHLOKAS = [
  'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
  '॥ श्री गणेशाय नमः ॥\nमंगलम् भगवान विष्णुः, मंगलम् गरुड़ध्वजः।\nमंगलम् पुण्डरीकाक्षः, मंगलाय तनो हरिः॥',
  'विघ्न हरण मंगल करण, श्री गणपति महाराज।\nप्रथम निमंत्रण आपको, पूर्ण कीजिये काज॥',
];

export const CURATED_CLOSING_BLESSINGS = [
  'आपकी गरिमामयी उपस्थिति एवं स्नेहभरे आशीर्वाद की आकांक्षा में — हमारा समस्त परिवार।',
  'आप सपरिवार पधारकर नवदम्पत्ति को शुभाशीर्वाद प्रदान करें — यही हमारी हृदय से प्रार्थना है।',
  'स्नेह, संस्कार और अपनत्व के इस पावन पर्व पर आपका हृदय से स्वागत एवं आभार।',
];

export const TRADITIONAL_HINDI_FUNCTION_CHIPS = [
  'गणेश पूजन',
  'माताजी पूजन',
  'मंडप',
  'हल्दी',
  'मेहंदी',
  'संगीत',
  'महिला संगीत',
  'बारात',
  'विवाह',
  'प्रीतिभोज',
  'विदाई',
] as const;

function offsetDateIso(baseDateIso: string, deltaDays: number): string {
  const base = baseDateIso ? new Date(`${baseDateIso}T00:00:00`) : new Date(Date.now() + 45 * 86400000);
  if (Number.isNaN(base.getTime())) {
    return new Date(Date.now() + (45 + deltaDays) * 86400000).toISOString().slice(0, 10);
  }
  const shifted = new Date(base.getTime() + deltaDays * 86400000);
  return shifted.toISOString().slice(0, 10);
}

export function createTraditionalHindiTimeline(
  weddingDateIso: string,
  venue = 'श्री मंगलम पैलेस गार्डन'
): WeddingEvent[] {
  const dMinus2 = offsetDateIso(weddingDateIso, -2);
  const dMinus1 = offsetDateIso(weddingDateIso, -1);
  const dMain = offsetDateIso(weddingDateIso, 0);
  const dPlus1 = offsetDateIso(weddingDateIso, 1);

  return [
    {
      id: `wevt-hi-mandap-${Date.now().toString(36)}-1`,
      name: 'मंडप स्थापना (Mandap Sthapana)',
      date: dMinus2,
      time: '09:30 AM',
      venue: `निज निवास / ${venue}`,
      description: 'गणेश पूजन, माता पूजन एवं शुभ मुहूर्त में मांगलिक मंडप स्थापना।',
      dressCode: 'पारंपरिक पीला / केसरिया परिधान',
      sortOrder: 1,
    },
    {
      id: `wevt-hi-haldi-${Date.now().toString(36)}-2`,
      name: 'हल्दी रस्म (Haldi)',
      date: dMinus1,
      time: '11:00 AM',
      venue: `आँगन लॉन, ${venue}`,
      description: 'सुगंधित उबटन, गेंदे के पुष्पों की वर्षा और पारंपरिक मंगल गीतों के साथ हल्दी उत्सव।',
      dressCode: 'पीला एवं सुनहरा परिधान',
      sortOrder: 2,
    },
    {
      id: `wevt-hi-mehndi-${Date.now().toString(36)}-3`,
      name: 'मेहंदी उत्सव (Mehendi)',
      date: dMinus1,
      time: '04:00 PM',
      venue: `पुष्प वाटिका, ${venue}`,
      description: 'शगुन की मेहंदी, ढोलक की थाप और सखियों के साथ हर्षोल्लास भरी शाम।',
      dressCode: 'हरा एवं फ्लोरल परिधान',
      sortOrder: 3,
    },
    {
      id: `wevt-hi-sangeet-${Date.now().toString(36)}-4`,
      name: 'महिला संगीत (Mahila Sangeet)',
      date: dMinus1,
      time: '07:30 PM',
      venue: `रंगमंच हॉल, ${venue}`,
      description: 'पारिवारिक लोकगीत, नृत्य प्रस्तुतियाँ एवं स्वादिष्ट मालवी भोज।',
      dressCode: 'उत्सवी पारंपरिक वेशभूषा',
      sortOrder: 4,
    },
    {
      id: `wevt-hi-baraat-${Date.now().toString(36)}-5`,
      name: 'बारात स्वागत (Baraat)',
      date: dMain,
      time: '06:30 PM',
      venue: `मुख्य प्रवेश द्वार, ${venue}`,
      description: 'शहनाई, ढोल-नगाड़ों और आतिशबाज़ी के साथ भव्य बारात आगमन एवं तोरण स्वागत।',
      dressCode: 'राजसी भारतीय परिधान',
      sortOrder: 5,
    },
    {
      id: `wevt-hi-varmala-${Date.now().toString(36)}-6`,
      name: 'वरमाला (Varmala)',
      date: dMain,
      time: '08:00 PM',
      venue: `मुख्य उत्सव मंच, ${venue}`,
      description: 'पुष्प वर्षा और मंगल ध्वनि के मध्य वर-वधू का शुभ जयमाला मिलन एवं स्नेह भोज।',
      dressCode: 'पारंपरिक शाही परिधान',
      sortOrder: 6,
    },
    {
      id: `wevt-hi-panigrahan-${Date.now().toString(36)}-7`,
      name: 'पाणिग्रहण संस्कार (Panigrahan Sanskar)',
      date: dMain,
      time: '10:30 PM',
      venue: `वैदिक मंडप, ${venue}`,
      description: 'अग्नि को साक्षी मानकर वैदिक मंत्रोच्चार के साथ सप्तपदी एवं पाणिग्रहण संस्कार।',
      dressCode: 'पारंपरिक परिधान',
      sortOrder: 7,
    },
    {
      id: `wevt-hi-vidai-${Date.now().toString(36)}-8`,
      name: 'विदाई (Vidai)',
      date: dPlus1,
      time: '07:30 AM',
      venue: venue,
      description: 'भावपूर्ण मंगल आशीर्वाद एवं शुभकामनाओं के साथ नववधू की पावन विदाई।',
      dressCode: 'पारंपरिक परिधान',
      sortOrder: 8,
    },
  ];
}

export const DEFAULT_INDIAN_FAMILY_DETAILS: WeddingFamilyDetails = {
  groomGrandparents: 'स्वर्गीय श्री रामेश्वर लाल शर्मा एवं श्रीमती गायत्री देवी शर्मा',
  brideGrandparents: 'श्री हरिओम पाटीदार एवं श्रीमती कमला बाई पाटीदार',
  groomParents: 'श्री राजेश कुमार शर्मा एवं श्रीमती सुनीता शर्मा (उज्जैन)',
  brideParents: 'श्री महेश चंद्र पाटीदार एवं श्रीमती कविता पाटीदार (बड़नगर)',
  groomSiblings: 'भ्राता: गौरव शर्मा, सौरभ शर्मा · भगिनी: नेहा शर्मा',
  brideSiblings: 'भ्राता: अंकित पाटीदार · भगिनी: दीक्षा पाटीदार',
  relativesVineet: 'समस्त शर्मा परिवार एवं मित्रगण, फ्रीगंज, उज्जैन (म.प्र.)',
  darshanabhilashi: 'श्री कैलाश शर्मा (ताऊजी), श्री दिनेश शर्मा (चाचाजी), श्री विजय जोशी (मामाजी) एवं समस्त स्नेहीजन',
  balAagrah: 'मेले भैया की सादी में जलूल-जलूल आना... — आरव, मिष्टी, काव्या एवं प्रियांश',
  familyInviteLine: 'आप सपरिवार हमारे इस शुभ विवाह समारोह में सादर आमंत्रित हैं।',
  contactPersons: 'श्री राजेश शर्मा: +91 98260 00001 · श्री गौरव शर्मा: +91 98260 00002',
};
