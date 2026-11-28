import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t } from '../data/translations.ts';
import { Breadcrumbs } from '../components/PublicLayout.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { PageHeroBanner, Reveal, SectionEyebrow } from '../components/PremiumMotion.tsx';

function LegalShell({
  title,
  canonicalPath,
  sections,
}: {
  title: string;
  breadcrumb: string;
  canonicalPath: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <>
      <SeoHead
        title={`${title} | HK COMPUTERS`}
        description={`${title} for HK COMPUTERS (www.hkcomputers.in).`}
        canonicalPath={canonicalPath}
      />
      <PageHeroBanner
        maxWidth="max-w-4xl"
        breadcrumbs={<Breadcrumbs light />}
        kicker="HK COMPUTERS · Runija, Badnagar, Ujjain, Madhya Pradesh, India"
        title={title}
        compact
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 p-7 sm:p-10 space-y-8 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)]">
              {sections.map((s, idx) => (
                <div
                  key={idx}
                  className={idx > 0 ? 'pt-6 border-t border-[#EBF0F7] dark:border-white/10' : ''}
                >
                  <h2 className="font-heading text-lg font-extrabold text-[#0B1F4B] dark:text-white">
                    {s.heading}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function PrivacyPolicyPage() {
  const { lang, site } = useSite();
  return (
    <LegalShell
      title={t(UI_TEXT.common.privacyPolicy, lang)}
      breadcrumb={t(UI_TEXT.common.privacyPolicy, lang)}
      canonicalPath="/privacy-policy"
      sections={
        lang === 'hi'
          ? [
              {
                heading: '1. हम कौन सी जानकारी एकत्र करते हैं',
                body: 'जब आप संपर्क फॉर्म, कोटेशन फॉर्म या ग्राहक अनुभव फॉर्म भरते हैं, तो हम केवल वही जानकारी (नाम, फोन नंबर, ईमेल, व्यवसाय का नाम और संदेश) एकत्र करते हैं जो आप स्वेच्छा से प्रदान करते हैं।',
              },
              {
                heading: '2. जानकारी का उपयोग',
                body: 'आपकी जानकारी का उपयोग केवल आपके प्रश्न का उत्तर देने, प्रोजेक्ट प्रपोज़ल तैयार करने और मांगी गई सेवा प्रदान करने के लिए किया जाता है। हम आपका व्यक्तिगत डेटा किसी तीसरे पक्ष को नहीं बेचते।',
              },
              {
                heading: '3. डेटा सुरक्षा और गोपनीयता',
                body: 'कंप्यूटर रिपेयर, डेटा रिकवरी और वेबसाइट विकास के दौरान ग्राहक की फाइलों और जानकारी की गोपनीयता का पूरा ध्यान रखा जाता है।',
              },
              {
                heading: '4. संपर्क',
                body: `गोपनीयता से जुड़े किसी भी प्रश्न के लिए ${site.settings.phone} या ${site.settings.email} पर संपर्क करें।`,
              },
            ]
          : [
              {
                heading: '1. Information We Collect',
                body: 'When you submit a contact enquiry, quote request, or client review on www.hkcomputers.in, we collect only the details you voluntarily provide—such as your name, phone number, email address, business name, and project description.',
              },
              {
                heading: '2. How We Use Information',
                body: 'Submitted details are used strictly to respond to your enquiry, prepare accurate proposals, and deliver requested digital or IT services. HK COMPUTERS never sells or rents client contact data to third parties.',
              },
              {
                heading: '3. Data Confidentiality & Repair Handling',
                body: 'All files, credentials, and storage media entrusted to HK COMPUTERS during web development, software setup, laptop repair, or data recovery are handled confidentially.',
              },
              {
                heading: '4. Contact Regarding Privacy',
                body: `To request correction or removal of your submitted enquiry records, contact HK COMPUTERS at ${site.settings.phone} or ${site.settings.email}.`,
              },
            ]
      }
    />
  );
}

export function TermsConditionsPage() {
  const { lang } = useSite();
  return (
    <LegalShell
      title={t(UI_TEXT.common.termsConditions, lang)}
      breadcrumb={t(UI_TEXT.common.termsConditions, lang)}
      canonicalPath="/terms-conditions"
      sections={
        lang === 'hi'
          ? [
              {
                heading: '1. सेवाओं का दायरा',
                body: 'सभी वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग, SEO और IT प्रोजेक्ट्स का कार्य-क्षेत्र, समय-सीमा और शुल्क लिखित प्रपोज़ल या कोटेशन में स्पष्ट रूप से तय किए जाते हैं।',
              },
              {
                heading: '2. सामग्री और स्वामित्व',
                body: 'ग्राहक द्वारा उपलब्ध कराए गए लोगो, टेक्स्ट और इमेज की वैधता की जिम्मेदारी ग्राहक की होती है। पूर्ण भुगतान के बाद सहमत प्रोजेक्ट डिलीवरेबल्स ग्राहक को सौंप दिए जाते हैं।',
              },
              {
                heading: '3. हार्डवेयर रिपेयर और डेटा रिकवरी',
                body: 'हार्डवेयर रिपेयर या डेटा रिकवरी से पहले जांच रिपोर्ट और अनुमानित लागत बताई जाती है। गंभीर रूप से क्षतिग्रस्त मीडिया से डेटा रिकवरी की संभावना हार्डवेयर की वास्तविक स्थिति पर निर्भर करती है।',
              },
            ]
          : [
              {
                heading: '1. Project Scope & Proposals',
                body: 'Every website, software, mobile app, marketing, and IT engagement is governed by the specific deliverables, milestones, validity, and pricing stated in the written HK COMPUTERS proposal.',
              },
              {
                heading: '2. Client Content & Intellectual Property',
                body: 'Clients confirm they hold rights to logos, photos, and text supplied for their website. Upon full payment of agreed project invoices, ownership of custom deliverables transfers as specified in the proposal.',
              },
              {
                heading: '3. Hardware Repair & Data Recovery Terms',
                body: 'Diagnostic findings and cost estimates are communicated transparently before proceeding with chargeable repairs. Recovery results depend on the physical and logical condition of the storage media.',
              },
            ]
      }
    />
  );
}

export function DisclaimerPage() {
  const { lang } = useSite();
  return (
    <LegalShell
      title={t(UI_TEXT.common.disclaimer, lang)}
      breadcrumb={t(UI_TEXT.common.disclaimer, lang)}
      canonicalPath="/disclaimer"
      sections={
        lang === 'hi'
          ? [
              {
                heading: '1. सामान्य जानकारी',
                body: 'इस वेबसाइट पर प्रकाशित लेख, तकनीकी गाइड और सेवा विवरण सामान्य सूचनात्मक उद्देश्य के लिए हैं। प्रत्येक प्रोजेक्ट के परिणाम व्यवसाय की आवश्यकताओं और बाज़ार स्थितियों पर निर्भर करते हैं।',
              },
              {
                heading: '2. SEO और डिजिटल मार्केटिंग परिणाम',
                body: 'सर्च इंजन रैंकिंग और विज्ञापन परिणाम Google, Meta तथा अन्य तृतीय-पक्ष प्लेटफॉर्म की नीतियों और एल्गोरिद्म पर निर्भर करते हैं। HK COMPUTERS केवल नैतिक और मानक पद्धतियों का पालन करता है।',
              },
              {
                heading: '3. तृतीय-पक्ष लिंक',
                body: 'हमारी वेबसाइट पर दिए गए किसी भी बाहरी लिंक की सामग्री या गोपनीयता नीतियों पर HK COMPUTERS का नियंत्रण नहीं है।',
              },
            ]
          : [
              {
                heading: '1. General Information',
                body: 'All educational articles, technical guides, and service summaries published on www.hkcomputers.in are provided in good faith for general informational purposes.',
              },
              {
                heading: '2. Third-Party Platforms & Search Algorithms',
                body: 'Search engine rankings, ad reach, and third-party hosting uptime depend on external platforms beyond any agency’s direct control. HK COMPUTERS strictly follows white-hat technical standards and honest reporting.',
              },
              {
                heading: '3. External Links',
                body: 'External references or third-party links provided for convenience do not imply endorsement or control over external site content.',
              },
            ]
      }
    />
  );
}

export function NotFoundPage() {
  const { lang, navigate } = useSite();
  return (
    <>
      <SeoHead
        title="404 — Page Not Found | HK COMPUTERS"
        description="The requested page could not be found on HK COMPUTERS."
      />
      <section className="py-20 lg:py-28 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-xl mx-auto px-4">
          <div className="bg-white dark:bg-[#0E1E3C] rounded-[24px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_14px_34px_-12px_rgba(11,31,75,0.16)] p-8 sm:p-12 text-center space-y-5">
            <div className="flex justify-center">
              <Breadcrumbs className="mb-0" />
            </div>
            <SectionEyebrow>ERROR 404</SectionEyebrow>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? 'पेज नहीं मिला' : 'Page Not Found'}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {lang === 'hi'
                ? 'आप जिस पेज को खोज रहे हैं वह हटा दिया गया है या उसका पता बदल गया है।'
                : 'The page you are looking for may have moved or does not exist.'}
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t(UI_TEXT.common.backToHome, lang)}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#DCE4F0] dark:border-white/20 text-sm font-bold text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] transition-colors cursor-pointer"
              >
                <span>{t(UI_TEXT.nav.services, lang)}</span>
                <ArrowRight className="w-4 h-4 text-[#FF6A13]" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
