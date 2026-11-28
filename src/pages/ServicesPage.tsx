import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Search,
  ClipboardList,
  PenTool,
  Code2,
  Rocket,
  Phone,
} from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs, WhatsAppSvgIcon } from '../components/PublicLayout.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { PageHeroBanner, Reveal, SectionEyebrow } from '../components/PremiumMotion.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';

export function ServicesPage() {
  const { lang, navigate, site } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(site.services.map((s) => s.category)));
    return ['All', ...unique];
  }, [site.services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'All') return site.services;
    return site.services.filter((s) => s.category === selectedCategory);
  }, [site.services, selectedCategory]);

  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    lang === 'hi'
      ? 'नमस्ते HK COMPUTERS, मुझे आपकी IT और डिजिटल सेवाओं के बारे में जानकारी चाहिए।'
      : 'Namaste HK COMPUTERS, I would like to enquire about your IT & digital services.'
  )}`;

  const processSteps = [
    { num: '01', icon: Search, title: 'Discover', hindi: 'आवश्यकता समझना' },
    { num: '02', icon: ClipboardList, title: 'Plan', hindi: 'योजना बनाना' },
    { num: '03', icon: PenTool, title: 'Design', hindi: 'आकर्षक डिज़ाइन' },
    { num: '04', icon: Code2, title: 'Develop', hindi: 'मजबूत विकास' },
    { num: '05', icon: Rocket, title: 'Deliver', hindi: 'समय पर डिलीवरी' },
  ];

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'हमारी सेवाएं | HK COMPUTERS'
            : 'Our Services — Complete IT & Digital Solutions | HK COMPUTERS'
        }
        description={
          lang === 'hi'
            ? 'वेबसाइट डिज़ाइन, ई-कॉमर्स, एंड्रॉइड ऐप, डिजिटल मार्केटिंग, SEO, कंप्यूटर रिपेयर, डेटा रिकवरी, स्कूल सॉफ्टवेयर और बिज़नेस ऑटोमेशन।'
            : 'Technology, software and digital services under one roof — Websites, E-Commerce, Android Apps, Digital Marketing, SEO, Computer Repair, Data Recovery & Business Automation.'
        }
        canonicalPath="/services"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'प्रोफेशनल IT एवं डिजिटल सॉल्यूशंस' : 'Professional IT & Digital Solutions'}
        title={lang === 'hi' ? 'संपूर्ण IT एवं डिजिटल' : 'Complete IT & Digital'}
        accentTitle={lang === 'hi' ? 'समाधान' : 'Solutions'}
        description={
          lang === 'hi'
            ? 'वेबसाइट, सॉफ्टवेयर, डिजिटल मार्केटिंग और तकनीकी सेवाओं का एकीकृत समाधान — आपके व्यवसाय के लिए।'
            : 'Websites, custom software, digital marketing, and dependable technical services under one roof — built for measurable business growth.'
        }
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/quote')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
          >
            <span>{lang === 'hi' ? 'मुफ्त परामर्श लें' : 'Get Free Consultation'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#091A42]/80 hover:bg-[#25D366]/20 border border-white/45 text-white text-sm font-semibold transition-colors"
          >
            <WhatsAppSvgIcon className="w-4 h-4 text-[#25D366]" />
            <span>{lang === 'hi' ? 'WhatsApp करें' : 'WhatsApp Us'}</span>
          </a>
        </div>
      </PageHeroBanner>

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Flanked Section Heading + Category Filter Row */}
          <div className="space-y-6">
            <div className="text-center max-w-3xl mx-auto">
              <SectionEyebrow>{lang === 'hi' ? 'हमारी सेवाएं' : 'Our Services'}</SectionEyebrow>
              <h2 className="mt-1.5 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? (
                  <>
                    आपकी आवश्यकता के अनुसार <span className="text-[#FF6A13]">सेवा चुनें</span>
                  </>
                ) : (
                  <>
                    Explore Services by <span className="text-[#FF6A13]">Category</span>
                  </>
                )}
              </h2>
            </div>

            {categories.length > 2 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-[0_8px_18px_-5px_rgba(255,106,19,0.55)]'
                          : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4B] dark:text-[#CBD5E1] border border-[#DCE4F0] dark:border-white/14 hover:border-[#FF6A13] hover:text-[#FF6A13]'
                      }`}
                    >
                      {cat === 'All'
                        ? lang === 'hi'
                          ? 'सभी सेवाएं'
                          : 'All Services'
                        : translateCategory(cat, lang)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* HomePage-Styled Service Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredServices.map((srv, idx) => {
              const highlight = selectedCategory === 'All' && idx === 0;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => navigate(`/services/${srv.slug}`)}
                  className={`group h-full rounded-[20px] p-6 sm:p-7 text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                    highlight
                      ? 'bg-gradient-to-b from-[#0E265E] via-[#0B1F4B] to-[#071538] text-white border-2 border-[#FF8A00] shadow-[0_16px_32px_-10px_rgba(255,106,19,0.42)] hover:-translate-y-1'
                      : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4B] dark:text-white border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 hover:shadow-[0_16px_30px_-10px_rgba(11,31,75,0.22)]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <span
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-105 ${
                          highlight
                            ? 'bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white shadow-[0_8px_18px_-4px_rgba(255,106,19,0.6)]'
                            : 'bg-[#FFF3E6] dark:bg-[#FF6A13]/18 text-[#FF6A13] group-hover:bg-gradient-to-br group-hover:from-[#FF6A13] group-hover:to-[#FF8A00] group-hover:text-white'
                        }`}
                      >
                        <ServiceIcon slug={srv.slug} className="w-6 h-6" />
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          highlight ? 'text-[#FF8A00]' : 'text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {translateCategory(srv.category, lang)}
                      </span>
                    </div>

                    <h3
                      className={`font-heading text-lg font-extrabold leading-snug transition-colors ${
                        highlight
                          ? 'text-white'
                          : 'text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13]'
                      }`}
                    >
                      {t(srv.title, lang)}
                    </h3>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed line-clamp-3 ${
                        highlight ? 'text-[#CBD5E1]' : 'text-[#475569] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {t(srv.shortDesc, lang)}
                    </p>
                  </div>

                  <span
                    className={`mt-6 pt-4 border-t flex items-center justify-between text-xs font-bold ${
                      highlight
                        ? 'border-white/14 text-[#FF8A00]'
                        : 'border-[#EBF0F7] dark:border-white/10 text-[#0B1F4B] dark:text-[#E2E8F0] group-hover:text-[#FF6A13]'
                    }`}
                  >
                    <span>{lang === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                    <ArrowRight className="w-4 h-4 text-[#FF6A13] transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* HomePage-Matched Working Process 01–05 Card */}
          <Reveal>
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8">
              <div className="text-center mb-6">
                <SectionEyebrow>
                  {lang === 'hi' ? 'हमारी कार्य प्रक्रिया' : 'Our Working Process'}
                </SectionEyebrow>
                <p className="mt-1.5 font-hindi text-xs sm:text-sm font-medium text-[#475569] dark:text-[#CBD5E1]">
                  {lang === 'hi'
                    ? 'एक व्यवस्थित प्रक्रिया के साथ, आपकी आवश्यकता से लेकर लाइव डिलीवरी तक।'
                    : 'A transparent, structured workflow from initial discovery to on-time live delivery.'}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:flex lg:items-center lg:justify-between gap-3">
                {processSteps.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <React.Fragment key={step.num}>
                      <div className="flex-1 rounded-2xl bg-gradient-to-b from-white to-[#F6F9FD] dark:from-[#0A1730] dark:to-[#0E1E3C] border border-[#EBF0F7] dark:border-white/10 shadow-[0_6px_16px_-6px_rgba(11,31,75,0.1)] px-3 py-4 flex flex-col items-center text-center hover:border-[#FF6A13]/60 transition-colors">
                        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(255,106,19,0.55)] mb-2.5">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-heading text-xs font-extrabold text-[#0B1F4B] dark:text-[#FF8A00] leading-none tabular-nums">
                          {step.num}
                        </span>
                        <h3 className="mt-1 font-heading text-sm font-extrabold text-[#0B1F4B] dark:text-white leading-tight">
                          {step.title}
                        </h3>
                        <p className="mt-0.5 font-hindi text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1] leading-tight">
                          {step.hindi}
                        </p>
                      </div>
                      {idx < processSteps.length - 1 && (
                        <ArrowRight
                          aria-hidden="true"
                          className="hidden lg:block w-4 h-4 text-[#FF6A13] shrink-0"
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Dark Navy Consultation Banner (Matches HomePage Card 3 Glow) */}
          <Reveal>
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -right-12 w-64 h-64 rounded-full opacity-35 blur-3xl"
                style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
              />
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-xs font-semibold text-[#FF8A00] mb-3">
                  {lang === 'hi' ? 'मुफ्त विशेषज्ञ परामर्श' : 'Free Technical Consultation'}
                </span>
                <h2 className="font-heading text-xl sm:text-2xl lg:text-[1.7rem] font-extrabold tracking-tight leading-snug">
                  {lang === 'hi'
                    ? 'अपने व्यवसाय के लिए सही डिजिटल समाधान चुनने में सहायता चाहिए?'
                    : 'Not sure which digital or IT solution fits your business?'}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#CBD5E1]">
                  {lang === 'hi'
                    ? 'हमसे मुफ्त परामर्श लें और अपने प्रोजेक्ट के लिए स्पष्ट तकनीकी मार्गदर्शन प्राप्त करें।'
                    : 'Talk directly with our team for a free consultation and a practical technical roadmap.'}
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{t(UI_TEXT.common.getQuote, lang)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`tel:${site.settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/16 border border-white/30 text-sm font-bold text-white tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#FF8A00]" />
                  <span>{site.settings.phone}</span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
