import React, { useEffect, useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Check,
  Printer,
  Globe,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs, WhatsAppSvgIcon } from '../components/PublicLayout.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { PageHeroBanner, Reveal, SectionEyebrow } from '../components/PremiumMotion.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import {
  Button,
  FormField,
  Input,
  Select,
  StatusBanner,
  Textarea,
  useToast,
} from '../components/DesignSystem.tsx';

const SCOPE_TIERS = [
  { value: 'Starter / Basic', en: 'Starter / Basic Website or Setup', hi: 'बेसिक / स्टार्टर सेटअप' },
  { value: 'Standard Business', en: 'Standard Business Solution', hi: 'स्टैंडर्ड बिज़नेस समाधान' },
  { value: 'Custom / Advanced', en: 'Custom / Advanced Application', hi: 'कस्टम / एडवांस एप्लिकेशन' },
  { value: 'Discuss on Call', en: 'Discuss on Consultation Call', hi: 'परामर्श कॉल पर तय करें' },
] as const;

export function ContactPage() {
  const { lang, navigate, site } = useSite();
  const { pushToast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [enquiryCode, setEnquiryCode] = useState('');

  const displayPhone = site.settings.phone || '+91 7400740765';
  const displayEmail = site.settings.email || 'hkcomputer84@gmail.com';
  const displayWebsite = (site.settings.website || 'www.hkcomputers.in').replace(/^https?:\/\//, '');
  const telHref = `tel:${displayPhone.replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError(lang === 'hi' ? 'कृपया अपना नाम दर्ज करें।' : 'Please enter your name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError(
        lang === 'hi'
          ? 'कृपया मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          business: '',
          service: 'General Enquiry',
          message: message.trim(),
          sourcePage: '/contact',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit enquiry.');
      } else {
        setEnquiryCode(data.enquiryCode);
        pushToast(
          lang === 'hi'
            ? `इंक्वायरी दर्ज हुई (${data.enquiryCode})`
            : `Enquiry received (${data.enquiryCode})`,
          'success'
        );
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setError('Connection error. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'संपर्क करें | HK COMPUTERS' : 'Contact Us | HK COMPUTERS'}
        description={
          lang === 'hi'
            ? 'HK COMPUTERS, रूणिजा, बड़नगर, उज्जैन से फोन (+91 7400740765), WhatsApp या ऑनलाइन फॉर्म द्वारा संपर्क करें।'
            : 'Contact HK COMPUTERS in Runija, Badnagar, Ujjain by phone (+91 7400740765), email (hkcomputer84@gmail.com), WhatsApp, or our online enquiry form.'
        }
        canonicalPath="/contact"
      />

      <PageHeroBanner
        maxWidth="max-w-6xl"
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'सीधा संपर्क' : 'Contact Us'}
        title={lang === 'hi' ? 'हमसे संपर्क करें और अपने प्रोजेक्ट पर' : 'Let’s Discuss Your'}
        accentTitle={lang === 'hi' ? 'बात करें' : 'Next Project'}
        description={
          lang === 'hi'
            ? 'अपने वेबसाइट, सॉफ्टवेयर, मोबाइल ऐप या IT आवश्यकता के बारे में सीधे हमारी टीम से बात करें।'
            : 'Reach out to HK COMPUTERS for websites, software automation, mobile applications, SEO, or dependable IT support.'
        }
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* HomePage-Matched Deep Navy Outer Frame + Crisp White Inner Contact Card */}
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 p-5 sm:p-8 lg:p-10 shadow-[0_18px_42px_-12px_rgba(11,31,75,0.42)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-64 h-64 rounded-full opacity-30 blur-3xl"
              style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
            />

            <div className="relative z-10 mb-6">
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
                {lang === 'hi' ? 'सीधा संपर्क केंद्र' : 'Direct Contact & Enquiry'}
              </h2>
              <p className="mt-1.5 font-hindi text-sm sm:text-base text-[#CBD5E1]">
                {lang === 'hi'
                  ? 'हमसे संपर्क करें और अपने प्रोजेक्ट के बारे में बात करें।'
                  : 'Call, WhatsApp, email, or submit your enquiry below for a prompt callback.'}
              </p>
            </div>

            <div className="relative z-10 bg-white dark:bg-[#0E1E3C] rounded-2xl p-6 sm:p-8 lg:p-9 shadow-xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Left Column: Direct Contact Channels with Solid Orange Gradient Circular Icons (Exact HomePage Style) */}
                <div className="lg:col-span-5 space-y-5 lg:pt-1">
                  <a href={telHref} className="flex items-center gap-4 group">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.55)]">
                      <Phone className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {lang === 'hi' ? 'फोन / WhatsApp' : 'Phone / WhatsApp'}
                      </p>
                      <p className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors tabular-nums">
                        {displayPhone}
                      </p>
                    </div>
                  </a>

                  <a href={`mailto:${displayEmail}`} className="flex items-center gap-4 group">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.55)]">
                      <Mail className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {lang === 'hi' ? 'ईमेल' : 'Email'}
                      </p>
                      <p className="font-heading text-sm sm:text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors break-all">
                        {displayEmail}
                      </p>
                    </div>
                  </a>

                  <a
                    href={`https://${displayWebsite}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-4 group"
                  >
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.55)]">
                      <Globe className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {lang === 'hi' ? 'वेबसाइट' : 'Website'}
                      </p>
                      <p className="font-heading text-sm sm:text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors">
                        {displayWebsite}
                      </p>
                    </div>
                  </a>

                  <div className="flex items-start gap-4">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.55)]">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        {lang === 'hi' ? 'कार्यालय का पता' : 'Office Location'}
                      </p>
                      <p className="font-heading text-sm sm:text-base font-extrabold text-[#0B1F4B] dark:text-white leading-snug">
                        {t(site.settings.address, lang)}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-[#CBD5E1] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#FF6A13] shrink-0" />
                        <span>{t(site.settings.businessHours, lang)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EBF0F7] dark:border-white/10 flex flex-wrap gap-3">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EB958] text-white text-sm font-bold transition-colors shadow-sm"
                    >
                      <WhatsAppSvgIcon className="w-4 h-4" />
                      <span>WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate('/quote')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#DCE4F0] dark:border-white/20 text-sm font-bold text-[#0B1F4B] dark:text-white hover:border-[#FF6A13] hover:text-[#FF6A13] transition-colors cursor-pointer"
                    >
                      <span>{lang === 'hi' ? 'विस्तृत कोटेशन फॉर्म' : 'Detailed Quote Form'}</span>
                      <ArrowRight className="w-4 h-4 text-[#FF6A13]" />
                    </button>
                  </div>
                </div>

                {/* Right Column: Validated Contact Form */}
                <div className="lg:col-span-7">
                  {enquiryCode ? (
                    <div className="p-6 rounded-2xl bg-[#F0FDF4] dark:bg-[#13264A] border border-[#BBF7D0] dark:border-white/15 space-y-3">
                      <div className="flex items-center gap-2 text-[#15803D] dark:text-[#4ADE80] font-bold text-base">
                        <CheckCircle2 className="w-5 h-5" />
                        <span>
                          {lang === 'hi'
                            ? 'आपका संदेश सफलतापूर्वक दर्ज हो गया है!'
                            : 'Your message has been received!'}
                        </span>
                      </div>
                      <p className="text-sm text-[#0B1F4B] dark:text-[#F1F5F9]">
                        {lang === 'hi' ? 'इंक्वायरी आईडी:' : 'Enquiry Reference ID:'}{' '}
                        <span className="font-mono font-bold text-[#FF6A13] tabular-nums">
                          {enquiryCode}
                        </span>
                      </p>
                      <p className="text-sm text-[#475569] dark:text-[#CBD5E1]">
                        {lang === 'hi'
                          ? 'हमारी टीम शीघ्र आपसे संपर्क करेगी। तुरंत बात करने के लिए WhatsApp का उपयोग करें।'
                          : 'Our team will contact you shortly. You can also share your reference ID on WhatsApp.'}
                      </p>
                      <div className="pt-2 flex flex-wrap gap-3">
                        <a
                          href={`${waHref}?text=${encodeURIComponent(
                            `Hello HK COMPUTERS, my Enquiry ID is ${enquiryCode}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white text-sm font-bold shadow-sm transition-all"
                        >
                          {lang === 'hi' ? 'WhatsApp पर आईडी भेजें' : 'Share ID on WhatsApp'}
                        </a>
                        <Button variant="outline" size="sm" onClick={() => setEnquiryCode('')}>
                          {lang === 'hi' ? 'एक और संदेश भेजें' : 'Send Another Message'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField label={lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}>
                          <Input
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={lang === 'hi' ? 'पूरा नाम दर्ज करें' : 'Enter full name'}
                          />
                        </FormField>
                        <FormField label={lang === 'hi' ? 'मोबाइल नंबर *' : 'Mobile Number *'}>
                          <Input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98XXXXXXXX"
                          />
                        </FormField>
                      </div>

                      <FormField label={lang === 'hi' ? 'ईमेल (वैकल्पिक)' : 'Email Address (Optional)'}>
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                        />
                      </FormField>

                      <FormField label={lang === 'hi' ? 'आपका संदेश *' : 'Your Message *'}>
                        <Textarea
                          required
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={
                            lang === 'hi'
                              ? 'अपने प्रोजेक्ट या तकनीकी आवश्यकता का संक्षिप्त विवरण लिखें...'
                              : 'Tell us briefly about your website, software, or IT requirement...'
                          }
                        />
                      </FormField>

                      {error && <StatusBanner tone="error" message={error} />}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm sm:text-base font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] inline-flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
                      >
                        <span>
                          {submitting
                            ? t(UI_TEXT.common.submitting, lang)
                            : lang === 'hi'
                            ? 'संदेश भेजें'
                            : 'Send Message'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function QuotePage() {
  const { lang, site, search } = useSite();
  const { pushToast } = useToast();
  const initialService =
    new URLSearchParams(search).get('service') ||
    site.services[0]?.title.en ||
    'Website Design & Development';

  const [step, setStep] = useState(1);
  const [service, setService] = useState(initialService);

  useEffect(() => {
    const nextService = new URLSearchParams(search).get('service');
    if (nextService) {
      setService(nextService);
    }
  }, [search]);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [business, setBusiness] = useState('');
  const [message, setMessage] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [enquiryCode, setEnquiryCode] = useState('');

  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}`;

  const stepsMeta = [
    { num: 1, label: lang === 'hi' ? 'सेवा चुनें' : 'Service' },
    { num: 2, label: lang === 'hi' ? 'संपर्क विवरण' : 'Details' },
    { num: 3, label: lang === 'hi' ? 'प्रोजेक्ट विवरण' : 'Description' },
    { num: 4, label: lang === 'hi' ? 'दायरा व समय' : 'Scope & Time' },
    { num: 5, label: lang === 'hi' ? 'समीक्षा व सबमिट' : 'Review' },
  ];

  const handleNext = () => {
    setError('');
    if (step === 2) {
      if (name.trim().length < 2) {
        setError(lang === 'hi' ? 'कृपया अपना नाम दर्ज करें।' : 'Please enter your full name.');
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        setError(
          lang === 'hi'
            ? 'कृपया मान्य 10 अंकों का फोन नंबर दर्ज करें।'
            : 'Please enter a valid 10-digit phone number.'
        );
        return;
      }
    }
    if (step === 3 && message.trim().length < 10) {
      setError(
        lang === 'hi'
          ? 'कृपया अपने प्रोजेक्ट का संक्षिप्त विवरण (कम से कम 10 अक्षर) लिखें।'
          : 'Please describe your project requirement briefly (at least 10 characters).'
      );
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 5) {
      handleNext();
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'quote',
          service,
          name,
          phone,
          email,
          business,
          message,
          budget,
          timeline,
          referenceUrl,
          sourcePage: '/quote',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit quote request.');
      } else {
        setEnquiryCode(data.enquiryCode);
        pushToast(
          lang === 'hi'
            ? `परामर्श अनुरोध दर्ज हुआ (${data.enquiryCode})`
            : `Consultation request submitted (${data.enquiryCode})`,
          'success'
        );
      }
    } catch {
      setError('Connection error. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedServiceObj = site.services.find((s) => s.title.en === service);
  const displayService = selectedServiceObj ? t(selectedServiceObj.title, lang) : service;
  const selectedScopeObj = SCOPE_TIERS.find((b) => b.value === budget);
  const displayScope = selectedScopeObj
    ? lang === 'hi'
      ? selectedScopeObj.hi
      : selectedScopeObj.en
    : budget || (lang === 'hi' ? 'चर्चा के बाद तय करें' : 'Discuss on call');
  const selectedTimelineObj = UI_TEXT.quoteOptions.timelines.find((tl) => tl.value === timeline);
  const displayTimeline = selectedTimelineObj
    ? lang === 'hi'
      ? selectedTimelineObj.hi
      : selectedTimelineObj.en
    : timeline || (lang === 'hi' ? 'लचीली समय-सीमा' : 'Flexible');

  const activeStepObj = stepsMeta.find((s) => s.num === step) || stepsMeta[0];

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'मुफ्त परामर्श एवं कोटेशन | HK COMPUTERS'
            : 'Get Free Consultation & Quote | HK COMPUTERS'
        }
        description={
          lang === 'hi'
            ? 'वेबसाइट, सॉफ्टवेयर, मोबाइल ऐप, डिजिटल मार्केटिंग या IT प्रोजेक्ट के लिए मुफ्त परामर्श और कोटेशन प्राप्त करें।'
            : 'Share your project requirements in 5 clear steps to receive a free consultation and tailored proposal from HK COMPUTERS.'
        }
        canonicalPath="/quote"
      />

      <PageHeroBanner
        maxWidth="max-w-4xl"
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'मुफ्त परामर्श प्रक्रिया' : 'Free Consultation Wizard'}
        title={lang === 'hi' ? 'मुफ्त परामर्श एवं' : 'Get Free'}
        accentTitle={lang === 'hi' ? 'कोटेशन प्राप्त करें' : 'Consultation'}
        description={
          lang === 'hi'
            ? '5 सरल चरणों में अपनी आवश्यकता साझा करें और तुरंत एक यूनिक इंक्वायरी आईडी प्राप्त करें।'
            : 'Share your project requirements in 5 quick steps and receive an instant Enquiry Reference ID.'
        }
      />

      <section className="pt-4 pb-16 lg:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {enquiryCode ? (
            <Reveal>
              <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_12px_32px_-12px_rgba(11,31,75,0.16)] p-8 sm:p-10 space-y-4">
                <div className="flex items-center gap-2.5 text-[#15803D] dark:text-[#4ADE80] font-bold text-base">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>
                    {lang === 'hi'
                      ? 'अनुरोध सफलतापूर्वक दर्ज किया गया!'
                      : 'Consultation Request Submitted Successfully!'}
                  </span>
                </div>
                <p className="text-base text-[#0B1F4B] dark:text-[#F1F5F9]">
                  {lang === 'hi' ? 'आपकी यूनिक इंक्वायरी आईडी:' : 'Your Enquiry Reference ID:'}{' '}
                  <span className="font-mono font-bold text-[#FF6A13] tabular-nums">
                    {enquiryCode}
                  </span>
                </p>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                  {lang === 'hi'
                    ? `हमने "${displayService}" के लिए आपका अनुरोध प्राप्त कर लिया है। HK COMPUTERS की टीम शीघ्र ही ${phone} पर आपसे संपर्क करेगी।`
                    : `We have recorded your request for "${displayService}". HK COMPUTERS will review your scope and connect with you on ${phone}.`}
                </p>

                <dl className="mt-4 divide-y divide-[#EBF0F7] dark:divide-white/10 border-t border-b border-[#EBF0F7] dark:border-white/10 text-sm">
                  {[
                    [lang === 'hi' ? 'सेवा' : 'Service', displayService],
                    [lang === 'hi' ? 'नाम' : 'Name', name],
                    [lang === 'hi' ? 'फोन' : 'Phone', phone],
                    ...(email ? [[lang === 'hi' ? 'ईमेल' : 'Email', email]] : []),
                    ...(business ? [[lang === 'hi' ? 'व्यवसाय' : 'Business', business]] : []),
                    [lang === 'hi' ? 'प्रोजेक्ट स्तर' : 'Project Scale', displayScope],
                    [lang === 'hi' ? 'समय-सीमा' : 'Preferred Timeline', displayTimeline],
                    ...(referenceUrl
                      ? [[lang === 'hi' ? 'रेफरेंस URL' : 'Reference URL', referenceUrl]]
                      : []),
                    [lang === 'hi' ? 'विवरण' : 'Project Summary', message],
                  ].map(([k, v]) => (
                    <div key={k} className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <dt className="font-bold text-[#64748B] dark:text-[#CBD5E1]">{k}</dt>
                      <dd className="sm:col-span-2 text-[#0B1F4B] dark:text-[#F1F5F9] break-words">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="no-print pt-3 flex flex-wrap gap-3">
                  <a
                    href={`${waHref}?text=${encodeURIComponent(
                      `Hello HK COMPUTERS, I submitted Consultation Request ${enquiryCode} for ${service}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all"
                  >
                    <span>
                      {lang === 'hi'
                        ? 'WhatsApp पर आईडी साझा करें'
                        : 'Continue on WhatsApp'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <Button variant="secondary" size="md" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'प्रिंट करें' : 'Print Copy'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="md"
                    onClick={() => {
                      setEnquiryCode('');
                      setStep(1);
                      setMessage('');
                    }}
                  >
                    {lang === 'hi' ? 'नया अनुरोध भरें' : 'Submit Another Request'}
                  </Button>
                </div>
              </div>
            </Reveal>
          ) : (
            <div className="no-print bg-white dark:bg-[#0E1E3C] rounded-[22px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_14px_34px_-12px_rgba(11,31,75,0.16)] overflow-hidden">
              {/* Deep Navy Step Header Bar */}
              <div className="bg-gradient-to-r from-[#071538] via-[#0B1F4B] to-[#132F73] text-white px-4 sm:px-6 py-4">
                <div className="grid grid-cols-5 gap-2">
                  {stepsMeta.map((s) => {
                    const isActive = s.num === step;
                    const isCompleted = s.num < step;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => isCompleted && setStep(s.num)}
                        aria-current={isActive ? 'step' : undefined}
                        className={`flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 px-2 py-2 rounded-xl text-left transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white font-bold shadow-md'
                            : isCompleted
                            ? 'bg-white/12 text-white hover:bg-white/20 cursor-pointer font-semibold'
                            : 'bg-white/[0.05] text-[#CBD5E1] cursor-default font-medium'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 tabular-nums ${
                            isActive
                              ? 'bg-white text-[#0B1F4B]'
                              : isCompleted
                              ? 'bg-[#FF6A13] text-white'
                              : 'bg-white/15 text-[#CBD5E1]'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" /> : `0${s.num}`}
                        </span>
                        <span className="hidden md:inline text-xs sm:text-sm leading-tight truncate">
                          {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 md:hidden text-sm font-semibold text-white">
                  <span className="text-[#FF8A00] font-mono tabular-nums mr-1.5">
                    {lang === 'hi' ? `चरण ${step}/5:` : `Step ${step} of 5:`}
                  </span>
                  <span>{activeStepObj.label}</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
                {step === 1 && (
                  <div className="space-y-4">
                    <SectionEyebrow align="left">
                      {lang === 'hi' ? 'चरण 01 / 05' : 'Step 01 of 05'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi' ? 'सेवा चुनें' : 'Select Primary Service'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {site.services.map((s) => {
                        const selected = service === s.title.en;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setService(s.title.en)}
                            className={`group text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                              selected
                                ? 'bg-gradient-to-b from-[#0E265E] to-[#0B1F4B] text-white border-2 border-[#FF8A00] shadow-[0_10px_22px_-8px_rgba(255,106,19,0.45)]'
                                : 'border-[#E6ECF5] dark:border-white/12 hover:border-[#FF6A13] bg-white dark:bg-[#0A1730]'
                            }`}
                          >
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                selected
                                  ? 'bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white'
                                  : 'bg-[#FFF3E6] dark:bg-[#FF6A13]/18 text-[#FF6A13] group-hover:bg-[#FF6A13] group-hover:text-white'
                              }`}
                            >
                              <ServiceIcon slug={s.slug} className="w-4 h-4" />
                            </span>
                            <span className="min-w-0">
                              <span
                                className={`block text-[11px] font-semibold mb-0.5 ${
                                  selected
                                    ? 'text-[#FF8A00]'
                                    : 'text-[#64748B] dark:text-[#94A3B8]'
                                }`}
                              >
                                {translateCategory(s.category, lang)}
                              </span>
                              <span
                                className={`block text-sm font-extrabold leading-snug transition-colors ${
                                  selected
                                    ? 'text-white'
                                    : 'text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13]'
                                }`}
                              >
                                {t(s.title, lang)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <SectionEyebrow align="left">
                      {lang === 'hi' ? 'चरण 02 / 05' : 'Step 02 of 05'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi' ? 'आपका संपर्क विवरण' : 'Contact Details'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label={lang === 'hi' ? 'पूरा नाम *' : 'Full Name *'}>
                        <Input required value={name} onChange={(e) => setName(e.target.value)} />
                      </FormField>
                      <FormField label={lang === 'hi' ? 'फोन / WhatsApp *' : 'Phone / WhatsApp *'}>
                        <Input
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98XXXXXXXX"
                        />
                      </FormField>
                      <FormField label={lang === 'hi' ? 'ईमेल पता' : 'Email Address'}>
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                      </FormField>
                      <FormField
                        label={
                          lang === 'hi'
                            ? 'व्यवसाय / संस्थान का नाम'
                            : 'Business / Organization Name'
                        }
                      >
                        <Input value={business} onChange={(e) => setBusiness(e.target.value)} />
                      </FormField>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <SectionEyebrow align="left">
                      {lang === 'hi' ? 'चरण 03 / 05' : 'Step 03 of 05'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi' ? 'प्रोजेक्ट का विवरण' : 'Project Description'}
                    </h2>
                    <FormField
                      label={
                        lang === 'hi'
                          ? 'आप क्या बनवाना या ठीक करवाना चाहते हैं? विस्तार से बताएं *'
                          : 'Describe your goals, key pages/features, or IT requirement *'
                      }
                    >
                      <Textarea
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          lang === 'hi'
                            ? 'उदाहरण: हमें अपने स्कूल या व्यवसाय के लिए आधुनिक वेबसाइट चाहिए...'
                            : 'Example: We need a bilingual business website with service pages, gallery, and WhatsApp enquiry...'
                        }
                      />
                    </FormField>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-4">
                    <SectionEyebrow align="left">
                      {lang === 'hi' ? 'चरण 04 / 05' : 'Step 04 of 05'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi'
                        ? 'प्रोजेक्ट स्तर और समय-सीमा (वैकल्पिक)'
                        : 'Optional Project Scale, Timeline & Reference'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        label={
                          lang === 'hi'
                            ? 'प्रोजेक्ट का स्तर (वैकल्पिक)'
                            : 'Project Scale (Optional)'
                        }
                      >
                        <Select value={budget} onChange={(e) => setBudget(e.target.value)}>
                          <option value="">
                            {lang === 'hi' ? 'परामर्श कॉल पर तय करें' : 'Discuss on call'}
                          </option>
                          {SCOPE_TIERS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {lang === 'hi' ? opt.hi : opt.en}
                            </option>
                          ))}
                        </Select>
                      </FormField>
                      <FormField
                        label={
                          lang === 'hi'
                            ? 'अपेक्षित समय-सीमा (वैकल्पिक)'
                            : 'Preferred Timeline (Optional)'
                        }
                      >
                        <Select value={timeline} onChange={(e) => setTimeline(e.target.value)}>
                          <option value="">{lang === 'hi' ? 'लचीली समय-सीमा' : 'Flexible'}</option>
                          {UI_TEXT.quoteOptions.timelines.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {lang === 'hi' ? opt.hi : opt.en}
                            </option>
                          ))}
                        </Select>
                      </FormField>
                    </div>
                    <FormField
                      label={
                        lang === 'hi'
                          ? 'रेफरेंस वेबसाइट URL (यदि कोई हो)'
                          : 'Reference Website URL (Optional)'
                      }
                    >
                      <Input
                        type="url"
                        value={referenceUrl}
                        onChange={(e) => setReferenceUrl(e.target.value)}
                        placeholder="https://example.com"
                      />
                    </FormField>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-4">
                    <SectionEyebrow align="left">
                      {lang === 'hi' ? 'चरण 05 / 05' : 'Step 05 of 05'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi' ? 'समीक्षा करें और सबमिट करें' : 'Review & Submit'}
                    </h2>
                    <dl className="divide-y divide-[#EBF0F7] dark:divide-white/10 border-t border-b border-[#EBF0F7] dark:border-white/10 text-sm">
                      {[
                        [lang === 'hi' ? 'सेवा' : 'Service', displayService],
                        [lang === 'hi' ? 'नाम' : 'Name', name],
                        [lang === 'hi' ? 'फोन' : 'Phone', phone],
                        [lang === 'hi' ? 'ईमेल' : 'Email', email || '—'],
                        [lang === 'hi' ? 'व्यवसाय' : 'Business', business || '—'],
                        [lang === 'hi' ? 'प्रोजेक्ट स्तर' : 'Project Scale', displayScope],
                        [lang === 'hi' ? 'समय-सीमा' : 'Timeline', displayTimeline],
                        ...(referenceUrl
                          ? [[lang === 'hi' ? 'रेफरेंस URL' : 'Reference URL', referenceUrl]]
                          : []),
                        [lang === 'hi' ? 'विवरण' : 'Description', message],
                      ].map(([k, v]) => (
                        <div key={k} className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <dt className="font-bold text-[#64748B] dark:text-[#CBD5E1]">{k}</dt>
                          <dd className="sm:col-span-2 text-[#0B1F4B] dark:text-[#F1F5F9] break-words">
                            {v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {error && <StatusBanner tone="error" message={error} />}

                <div className="pt-4 border-t border-[#EBF0F7] dark:border-white/10 flex items-center justify-between gap-4">
                  {step > 1 ? (
                    <Button
                      key="quote-prev-btn"
                      type="button"
                      variant="outline"
                      size="md"
                      className="rounded-full"
                      onClick={() => {
                        setError('');
                        setStep((s) => s - 1);
                      }}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t(UI_TEXT.common.prevStep, lang)}</span>
                    </Button>
                  ) : (
                    <div />
                  )}

                  {step < 5 ? (
                    <button
                      key="quote-next-btn"
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                    >
                      <span>{t(UI_TEXT.common.nextStep, lang)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <Button
                      key="quote-submit-btn"
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00]"
                      loading={submitting}
                    >
                      <span>
                        {submitting
                          ? t(UI_TEXT.common.submitting, lang)
                          : t(UI_TEXT.common.submit, lang)}
                      </span>
                    </Button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
