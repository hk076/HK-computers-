import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  Layers,
  Cpu,
  ShieldCheck,
  Headphones,
  MessageCircle,
  Code2,
  LayoutGrid,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Search,
  Laptop,
  HardDrive,
  Workflow,
  Check,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, getTagline, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs, WhatsAppSvgIcon } from '../components/PublicLayout.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import {
  HeroBottomWave,
  PageHeroBanner,
  Reveal,
  SectionEyebrow,
  StaggerGrid,
  StaggerItem,
} from '../components/PremiumMotion.tsx';
import {
  Accordion,
  Button,
  FormField,
  Input,
  Select,
  StatusBanner,
  Textarea,
  useToast,
} from '../components/DesignSystem.tsx';
import { LiveProjectMetrics } from '../components/LiveProjectMetrics.tsx';

const PRINCIPLE_ICONS = [Layers, Cpu, ShieldCheck, Headphones];
const EXPERTISE_ICONS = [
  Code2,
  LayoutGrid,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Search,
  Laptop,
  HardDrive,
  Workflow,
];

export function AboutPage() {
  const { lang, navigate, site } = useSite();
  const aboutPage = site.pages.find((p) => p.slug === 'about');
  const intro = aboutPage?.sections[0];
  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}`;

  const whyPoints = [
    lang === 'hi' ? 'भरोसेमंद और अनुभवी टीम' : 'Reliable & Expert Team',
    lang === 'hi' ? 'कस्टमाइज़्ड बिज़नेस सॉल्यूशंस' : 'Customized Business Solutions',
    lang === 'hi' ? 'पारदर्शी कार्य प्रक्रिया' : 'Transparent Work Process',
    lang === 'hi' ? 'किफ़ायती और स्केलेबल सेवाएं' : 'Affordable & Scalable Services',
  ];

  return (
    <>
      <SeoHead
        title={t(
          aboutPage?.seoTitle || { en: 'About HK COMPUTERS', hi: 'HK COMPUTERS के बारे में' },
          lang
        )}
        description={t(aboutPage?.seoDesc || site.settings.seoDefaults.defaultDescription, lang)}
        canonicalPath="/about"
      />

      {/* HomePage-Matched Deep Navy Split Hero with Swooping Orange Wave */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background:
            'radial-gradient(circle at 64% 38%, rgba(255,138,0,0.22) 0%, rgba(18,45,110,0.6) 36%, #0B1F4B 68%, #061335 100%)',
        }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-24 left-[8%] w-[380px] h-[380px] rounded-full opacity-20 blur-3xl"
            style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-8 right-[14%] w-[420px] h-[320px] rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(circle, #FF7A13 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          <Breadcrumbs light />
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-4"
            >
              <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-[#07163B]/75 border border-[#FF6A13]/85 text-[12px] sm:text-[13px] font-semibold text-white shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A00]" />
                <span>{getTagline(site.settings.tagline, lang)}</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight text-white leading-[1.12]">
                {t(
                  intro?.heading || {
                    en: 'We Design, We Develop, We Deliver — With Clarity and Integrity.',
                    hi: 'हम डिज़ाइन करते हैं, विकसित करते हैं और समय पर डिलीवर करते हैं।',
                  },
                  lang
                )}
              </h1>

              <p className="text-base sm:text-[17px] text-[#E2E8F0] leading-relaxed max-w-2xl">
                {t(
                  intro?.description || {
                    en: 'HK COMPUTERS is a digital technology and IT solutions company based in Runija, Badnagar, Ujjain, Madhya Pradesh.',
                    hi: 'HK COMPUTERS रूणिजा, बड़नगर, उज्जैन में स्थित एक डिजिटल टेक्नोलॉजी और IT कंपनी है।',
                  },
                  lang
                )}
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
                {whyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm font-medium text-white/95">
                    <span className="w-[18px] h-[18px] rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/founder')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{t(UI_TEXT.nav.founder, lang)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#091A42]/80 hover:bg-white/15 border border-white/45 text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>{t(UI_TEXT.nav.services, lang)}</span>
                  <ArrowRight className="w-4 h-4 text-[#FF8A00]" />
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="p-2 rounded-[24px] bg-white/10 backdrop-blur-sm border border-white/25 shadow-[0_24px_50px_-14px_rgba(2,6,23,0.75)]">
                <div className="aspect-[4/3] rounded-[18px] overflow-hidden bg-[#071538]">
                  <SafeImage
                    src={intro?.image || '/src/assets/images/service_web_software_1795320753255.jpg'}
                    alt="HK COMPUTERS technology studio"
                    fallbackTitle="HK COMPUTERS"
                    className="w-full h-full object-cover"
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <HeroBottomWave />
      </section>

      {/* Vision & Mission Cards */}
      <section className="pt-4 pb-12 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Reveal direction="left">
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] transition-colors h-full p-7 sm:p-8">
              <SectionEyebrow align="left" className="mb-2">
                {lang === 'hi' ? 'दृष्टिकोण' : 'Vision'}
              </SectionEyebrow>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'हमारा दृष्टिकोण (Vision)' : 'Our Vision'}
              </h2>
              <p className="mt-3 text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {t(site.founder.vision, lang)}
              </p>
            </div>
          </Reveal>
          <Reveal direction="right" delay={0.08}>
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] transition-colors h-full p-7 sm:p-8">
              <SectionEyebrow align="left" className="mb-2">
                {lang === 'hi' ? 'लक्ष्य' : 'Mission'}
              </SectionEyebrow>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'हमारा लक्ष्य (Mission)' : 'Our Mission'}
              </h2>
              <p className="mt-3 text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {t(site.founder.mission, lang)}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <LiveProjectMetrics />

      {/* Working Principles + Meet Founder Spotlight */}
      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <Reveal className="text-center max-w-2xl mx-auto mb-8">
              <SectionEyebrow>
                {lang === 'hi' ? 'कार्य सिद्धांत' : 'Our Core Values'}
              </SectionEyebrow>
              <h2 className="mt-1.5 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? (
                  <>
                    हमारे कार्य <span className="text-[#FF6A13]">सिद्धांत</span>
                  </>
                ) : (
                  <>
                    Our Working <span className="text-[#FF6A13]">Principles</span>
                  </>
                )}
              </h2>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {UI_TEXT.whyChoose.map((item, idx) => {
                const Icon = PRINCIPLE_ICONS[idx % PRINCIPLE_ICONS.length];
                return (
                  <StaggerItem key={item.num} className="h-full">
                    <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all duration-200 h-full p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(255,106,19,0.55)]">
                          <Icon className="w-5 h-5" />
                        </span>
                        <span className="font-heading text-sm font-extrabold text-[#FF6A13] tabular-nums">
                          {item.num}
                        </span>
                      </div>
                      <h3 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
                        {t(item.title, lang)}
                      </h3>
                      <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                        {t(item.desc, lang)}
                      </p>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>

          {/* Dark Navy CTA Banner */}
          <Reveal>
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -right-12 w-64 h-64 rounded-full opacity-35 blur-3xl"
                style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
              />
              <div className="relative z-10 max-w-2xl">
                <h2 className="font-heading text-2xl font-extrabold">
                  {lang === 'hi'
                    ? 'आइए मिलकर आपके व्यवसाय को डिजिटल बनाएं'
                    : 'Let’s Build Your Digital Presence Together'}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#CBD5E1]">
                  {lang === 'hi'
                    ? 'रूणिजा, बड़नगर, उज्जैन और पूरे मध्यप्रदेश में विश्वसनीय IT एवं डिजिटल पार्टनर।'
                    : 'Your dependable local IT & digital technology partner across Runija, Badnagar, Ujjain, and beyond.'}
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'मुफ्त परामर्श लें' : 'Get Free Consultation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-[#25D366]/20 border border-white/30 text-sm font-bold text-white transition-colors"
                >
                  <WhatsAppSvgIcon className="w-4 h-4 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function FounderPage() {
  const { lang, navigate, site } = useSite();
  const { founder } = site;
  const expertise = lang === 'hi' ? founder.values.hi : founder.values.en;
  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}`;

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? `${founder.name.hi} — संस्थापक | HK COMPUTERS`
            : `${founder.name.en} — Founder | HK COMPUTERS`
        }
        description={t(founder.headline, lang)}
        canonicalPath="/founder"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'हमारे संस्थापक से मिलें' : 'Meet Our Founder'}
        title={t(founder.name, lang) || 'Hariom Kushwah'}
        accentTitle={`— ${site.settings.siteName}`}
        description={t(founder.headline, lang)}
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: HomePage-Signature Tilted Orange Portrait Card + Direct Identity */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 space-y-5"
            >
              <div className="bg-white dark:bg-[#0E1E3C] rounded-[24px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_14px_34px_-12px_rgba(11,31,75,0.18)] overflow-hidden">
                {/* Portrait with Vibrant Tilted Orange Shape Behind (Exact HomePage Founder Card Style) */}
                <div className="relative min-h-[300px] bg-gradient-to-b from-[#F8FAFD] to-[#EEF3FA] dark:from-[#0A1730] dark:to-[#0E1E3C] flex items-end justify-center overflow-hidden pt-6 px-4">
                  <div
                    aria-hidden="true"
                    className="absolute bottom-3 left-6 right-8 h-[76%] rounded-[26px] bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] -skew-x-6 shadow-md"
                  />
                  <div className="relative z-10 w-[82%] max-w-[260px] aspect-[4/4.6] rounded-t-2xl overflow-hidden flex items-center justify-center">
                    {founder.photo ? (
                      <SafeImage
                        src={founder.photo}
                        alt={t(founder.name, lang)}
                        className="w-full h-full object-cover object-top"
                        priority
                      />
                    ) : (
                      <div className="p-8 text-center flex flex-col items-center">
                        <div className="w-20 h-20 rounded-full bg-white/15 text-white flex items-center justify-center mb-4">
                          <User className="w-9 h-9 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Direct Contact Card Below Portrait */}
                <div className="p-6 space-y-4">
                  <div className="pb-4 border-b border-[#EBF0F7] dark:border-white/10">
                    <span className="inline-block px-3 py-0.5 rounded-full border border-[#FF6A13]/65 bg-[#FFF7F0] dark:bg-[#FF6A13]/15 text-[#FF6A13] text-[11px] font-bold mb-2">
                      {lang === 'hi' ? 'संस्थापक एवं CEO' : 'Founder & CEO'}
                    </span>
                    <h2 className="font-heading text-2xl font-extrabold tracking-tight text-[#0B1F4B] dark:text-white">
                      {t(founder.name, lang) || 'Hariom Kushwah'}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-[#FF6A13]">
                      {lang === 'hi'
                        ? 'संस्थापक एवं टेक्नोलॉजी सॉल्यूशंस डेवलपर'
                        : 'Founder & Technology Solutions Developer'}{' '}
                      · {site.settings.siteName}
                    </p>
                  </div>

                  <div className="space-y-3 text-sm text-[#475569] dark:text-[#CBD5E1]">
                    <p className="flex items-start gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#FFF3E6] dark:bg-[#FF6A13]/18 text-[#FF6A13] flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <span className="pt-1 font-medium text-[#0B1F4B] dark:text-[#E2E8F0]">
                        {t(founder.location, lang)}
                      </span>
                    </p>
                    <a
                      href={`tel:${founder.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-3 hover:text-[#FF6A13] tabular-nums font-bold text-[#0B1F4B] dark:text-white transition-colors"
                    >
                      <span className="w-8 h-8 rounded-full bg-[#FFF3E6] dark:bg-[#FF6A13]/18 text-[#FF6A13] flex items-center justify-center shrink-0">
                        <Phone className="w-4 h-4" />
                      </span>
                      <span>{founder.phone}</span>
                    </a>
                    <a
                      href={`mailto:${founder.email}`}
                      className="flex items-center gap-3 hover:text-[#FF6A13] font-semibold text-[#0B1F4B] dark:text-white transition-colors break-all"
                    >
                      <span className="w-8 h-8 rounded-full bg-[#FFF3E6] dark:bg-[#FF6A13]/18 text-[#FF6A13] flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4" />
                      </span>
                      <span>{founder.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Quote -> Vision & Mission -> Expertise -> CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8 space-y-6"
            >
              <blockquote className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8">
                <SectionEyebrow align="left" className="mb-3">
                  {lang === 'hi' ? 'संस्थापक संदेश' : 'Founder Message'}
                </SectionEyebrow>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#0B1F4B] dark:text-white leading-relaxed whitespace-pre-line">
                  <span className="text-[#FF6A13] font-serif text-3xl leading-none mr-1.5 align-top">
                    “
                  </span>
                  {t(founder.bio, lang)}”
                </p>
              </blockquote>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6">
                  <SectionEyebrow align="left" className="mb-2">
                    {lang === 'hi' ? 'दृष्टिकोण (Vision)' : 'Vision'}
                  </SectionEyebrow>
                  <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {t(founder.vision, lang)}
                  </p>
                </div>
                <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6">
                  <SectionEyebrow align="left" className="mb-2">
                    {lang === 'hi' ? 'प्रतिबद्धता (Commitment)' : 'Commitment'}
                  </SectionEyebrow>
                  <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {t(founder.mission, lang)}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-7">
                <h2 className="font-heading text-base sm:text-lg font-extrabold text-[#0B1F4B] dark:text-white mb-4 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#FFF3E6] dark:bg-[#FF6A13]/20 text-[#FF6A13] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </span>
                  <span>
                    {lang === 'hi' ? 'प्रमुख विशेषज्ञता और कौशल' : 'Core Expertise & Capabilities'}
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {expertise.map((val, idx) => {
                    const Icon = EXPERTISE_ICONS[idx % EXPERTISE_ICONS.length];
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-[#F4F7FC] dark:bg-[#0A1730] border border-[#E6ECF5] dark:border-white/10 hover:border-[#FF6A13] transition-colors text-sm text-[#0B1F4B] dark:text-white"
                      >
                        <Icon className="w-4 h-4 text-[#FF6A13] shrink-0" />
                        <span className="leading-snug font-bold">{val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'मुफ्त परामर्श लें' : 'Get Free Consultation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white dark:bg-[#0E1E3C] border border-[#DCE4F0] dark:border-white/20 hover:border-[#25D366] text-sm font-bold text-[#0B1F4B] dark:text-white transition-colors"
                >
                  <WhatsAppSvgIcon className="w-4 h-4 text-[#25D366]" />
                  <span>{lang === 'hi' ? 'WhatsApp पर जुड़ें' : 'Connect on WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold text-[#0B1F4B] dark:text-[#CBD5E1] hover:text-[#FF6A13] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#FF6A13]" />
                  <span>{t(UI_TEXT.common.contactUs, lang)}</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}

export function FaqPage() {
  const { lang, navigate, site } = useSite();

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'सामान्य प्रश्न (FAQ) | HK COMPUTERS'
            : 'Frequently Asked Questions | HK COMPUTERS'
        }
        description={
          lang === 'hi'
            ? 'HK COMPUTERS की वेबसाइट, सॉफ्टवेयर, SEO, कोटेशन, सपोर्ट और रिपेयर सेवाओं से जुड़े सामान्य प्रश्न।'
            : 'Clear answers to common questions about HK COMPUTERS websites, software, timelines, bilingual support, and IT services.'
        }
        canonicalPath="/faq"
      />

      <PageHeroBanner
        maxWidth="max-w-4xl"
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'सहायता और मार्गदर्शन' : 'Help & Clarity'}
        title={lang === 'hi' ? 'सामान्य प्रश्न' : 'Frequently Asked'}
        accentTitle={lang === 'hi' ? '(FAQ)' : 'Questions'}
        description={
          lang === 'hi'
            ? 'हमारी सेवाओं, प्रक्रिया, समय-सीमा और तकनीकी सहायता से जुड़े स्पष्ट उत्तर।'
            : 'Straightforward answers about our services, delivery workflow, bilingual support, and data safety.'
        }
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <SectionEyebrow>{lang === 'hi' ? 'त्वरित उत्तर' : 'Quick Answers'}</SectionEyebrow>
          </div>

          <Accordion
            defaultOpenId={site.faqs[0]?.id || ''}
            items={site.faqs.map((faq) => ({
              id: faq.id,
              category: translateCategory(faq.category, lang),
              title: t(faq.question, lang),
              content: t(faq.answer, lang),
            }))}
          />

          <Reveal className="mt-12">
            <div className="relative overflow-hidden p-8 rounded-[24px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-10 -right-10 w-52 h-52 rounded-full opacity-35 blur-3xl"
                style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
              />
              <div className="relative z-10">
                <h3 className="font-heading text-xl font-extrabold">
                  {lang === 'hi' ? 'कोई और प्रश्न है?' : 'Still have a specific question?'}
                </h3>
                <p className="text-sm text-[#CBD5E1] mt-1">
                  {lang === 'hi'
                    ? 'हमसे सीधे कॉल या संपर्क फॉर्म द्वारा पूछें।'
                    : 'Contact us directly and we will respond with clear guidance.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="relative z-10 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] shrink-0 cursor-pointer"
              >
                <span>{t(UI_TEXT.common.contactUs, lang)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function TestimonialsPage() {
  const { lang, site } = useSite();
  const { pushToast } = useToast();
  const [clientName, setClientName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [service, setService] = useState(site.services[0]?.title.en || '');
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/testimonial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName, role, organization, service, quote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit feedback.');
      } else {
        setSubmitted(true);
        pushToast(
          lang === 'hi'
            ? 'धन्यवाद! आपकी समीक्षा सत्यापन के लिए प्राप्त हुई।'
            : 'Thank you! Your review has been submitted for verification.',
          'success'
        );
        setClientName('');
        setRole('');
        setOrganization('');
        setQuote('');
      }
    } catch {
      setError('Network error while submitting feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const publishedTestimonials = site.testimonials.filter((item) => item.status === 'published');

  return (
    <>
      <SeoHead
        title={
          lang === 'hi' ? 'ग्राहक अनुभव | HK COMPUTERS' : 'Client Testimonials | HK COMPUTERS'
        }
        description={
          lang === 'hi'
            ? 'HK COMPUTERS के वास्तविक और सत्यापित ग्राहक अनुभव।'
            : 'Genuine, verified client testimonials published by HK COMPUTERS.'
        }
        canonicalPath="/testimonials"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'वास्तविक ग्राहक अनुभव' : 'Verified Feedback'}
        title={lang === 'hi' ? 'सत्यापित ग्राहक' : 'Verified Client'}
        accentTitle={lang === 'hi' ? 'अनुभव' : 'Testimonials'}
        description={
          lang === 'hi'
            ? 'हम केवल वास्तविक ग्राहकों द्वारा भेजी गई और हमारी टीम द्वारा सत्यापित समीक्षाएं ही यहाँ प्रकाशित करते हैं।'
            : 'Every testimonial displayed on this page is reviewed and approved from genuine client submissions — zero fabricated reviews.'
        }
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            {publishedTestimonials.length > 0 ? (
              publishedTestimonials.map((item) => (
                <Reveal key={item.id}>
                  <blockquote className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] transition-colors p-6 sm:p-7">
                    <div className="flex items-center gap-1 text-[#FF8A00] mb-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#FF8A00] text-[#FF8A00]" />
                      ))}
                    </div>
                    <p className="text-base text-[#0B1F4B] dark:text-[#F1F5F9] leading-relaxed font-medium">
                      “{t(item.quote, lang)}”
                    </p>
                    <footer className="mt-5 pt-4 border-t border-[#EBF0F7] dark:border-white/10">
                      <p className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
                        {item.clientName}
                      </p>
                      <p className="text-sm text-[#64748B] dark:text-[#CBD5E1] mt-0.5">
                        {[item.role, item.organization, item.service].filter(Boolean).join(' · ')}
                      </p>
                    </footer>
                  </blockquote>
                </Reveal>
              ))
            ) : (
              <Reveal>
                <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-8 sm:p-10 text-center sm:text-left">
                  <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white items-center justify-center mb-4 shadow-[0_8px_18px_-4px_rgba(255,106,19,0.5)]">
                    <Clock className="w-6 h-6" />
                  </div>
                  <SectionEyebrow align="left" className="mb-1.5">
                    {lang === 'hi' ? 'सत्यापित समीक्षा नीति' : 'Verified Review Policy'}
                  </SectionEyebrow>
                  <h2 className="font-heading text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi'
                      ? 'सत्यापित ग्राहक अनुभव शीघ्र प्रकाशित होंगे'
                      : 'Verified Client Reviews Coming Soon'}
                  </h2>
                  <p className="mt-3 text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {lang === 'hi'
                      ? 'हम केवल वास्तविक और सत्यापित ग्राहकों की समीक्षाएं ही प्रदर्शित करते हैं। यदि आपने HK COMPUTERS की सेवाएं ली हैं, तो दाईं ओर दिए गए फॉर्म से अपना अनुभव साझा करें।'
                      : 'We publish only genuine, verified reviews from real clients. Verified testimonials will appear here automatically as they are approved. Worked with HK COMPUTERS? Share your experience using the form alongside.'}
                  </p>
                </div>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8">
              <SectionEyebrow align="left" className="mb-1.5">
                {lang === 'hi' ? 'समीक्षा भेजें' : 'Submit Feedback'}
              </SectionEyebrow>
              <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'अपना अनुभव साझा करें' : 'Share Your Experience'}
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#CBD5E1]">
                {lang === 'hi'
                  ? 'सत्यापन के बाद आपका अनुभव वेबसाइट पर प्रकाशित किया जाएगा।'
                  : 'Submissions are verified by HK COMPUTERS before publishing.'}
              </p>

              {submitted ? (
                <div className="mt-6">
                  <StatusBanner
                    tone="success"
                    title={
                      lang === 'hi'
                        ? 'धन्यवाद! आपका अनुभव प्राप्त हो गया है।'
                        : 'Thank you! Your review has been received.'
                    }
                    message={
                      lang === 'hi'
                        ? 'हमारी टीम सत्यापन के बाद इसे प्रकाशित करेगी।'
                        : 'Our team will verify and publish it through the CMS.'
                    }
                  />
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <FormField label={lang === 'hi' ? 'आपका नाम *' : 'Full Name *'}>
                    <Input
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                    />
                  </FormField>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormField label={lang === 'hi' ? 'पद / भूमिका' : 'Role'}>
                      <Input value={role} onChange={(e) => setRole(e.target.value)} />
                    </FormField>
                    <FormField label={lang === 'hi' ? 'व्यवसाय / संस्थान' : 'Organization'}>
                      <Input
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                      />
                    </FormField>
                  </div>
                  <FormField label={lang === 'hi' ? 'ली गई सेवा' : 'Service Used'}>
                    <Select value={service} onChange={(e) => setService(e.target.value)}>
                      {site.services.map((s) => (
                        <option key={s.id} value={s.title.en}>
                          {t(s.title, lang)}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label={lang === 'hi' ? 'आपका अनुभव *' : 'Your Feedback *'}>
                    <Textarea
                      required
                      rows={4}
                      minLength={15}
                      value={quote}
                      onChange={(e) => setQuote(e.target.value)}
                    />
                  </FormField>
                  {error && <StatusBanner tone="error" message={error} />}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={submitting}
                    className="w-full rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00]"
                  >
                    {submitting ? t(UI_TEXT.common.submitting, lang) : t(UI_TEXT.common.submit, lang)}
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
