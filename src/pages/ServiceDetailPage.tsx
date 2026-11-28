import { ArrowRight, Check, Phone, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs, WhatsAppSvgIcon } from '../components/PublicLayout.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import {
  HeroBottomWave,
  Reveal,
  SectionEyebrow,
  StaggerGrid,
  StaggerItem,
} from '../components/PremiumMotion.tsx';
import { ServiceIcon } from '../components/ServiceIcon.tsx';
import { Accordion, Button } from '../components/DesignSystem.tsx';

export function ServiceDetailPage({ slug }: { slug: string }) {
  const { lang, navigate, site } = useSite();

  const service = site.services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <section className="py-24 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-xl mx-auto px-4 text-center bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
            {lang === 'hi' ? 'सेवा नहीं मिली' : 'Service Not Found'}
          </h1>
          <p className="mt-3 text-base text-[#475569] dark:text-[#CBD5E1]">
            {lang === 'hi'
              ? 'क्षमा करें, आप जिस सेवा पेज को खोज रहे हैं वह उपलब्ध नहीं है।'
              : 'The requested service page could not be found.'}
          </p>
          <div className="mt-6 flex justify-center">
            <Button variant="secondary" onClick={() => navigate('/services')}>
              {t(UI_TEXT.common.backToServices, lang)}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const relatedServices = site.services
    .filter((s) => s.id !== service.id && (s.category === service.category || s.featured))
    .slice(0, 3);
  const relatedPortfolio = site.portfolio.slice(0, 2);

  const waHref = `https://wa.me/${site.settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello HK COMPUTERS, I would like to enquire about ${service.title.en}.`
  )}`;

  const problems = lang === 'hi' ? service.problems.hi : service.problems.en;
  const solutions = lang === 'hi' ? service.solutions.hi : service.solutions.en;
  const features = lang === 'hi' ? service.features.hi : service.features.en;
  const benefits = lang === 'hi' ? service.benefits.hi : service.benefits.en;

  return (
    <>
      <SeoHead
        title={t(service.seoTitle, lang)}
        description={t(service.seoDesc, lang)}
        canonicalPath={`/services/${service.slug}`}
      />

      {/* 1. Deep Navy Split Service Hero (Exact HomePage Radial Atmosphere + Curved Wave) */}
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
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#07163B]/75 border border-[#FF6A13]/85 text-[12px] sm:text-[13px] font-semibold text-white shadow-sm">
                <ServiceIcon slug={service.slug} className="w-3.5 h-3.5 text-[#FF8A00]" />
                <span>{translateCategory(service.category, lang)}</span>
              </div>

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-white leading-[1.12]">
                {t(service.title, lang)}
              </h1>

              <p className="text-base sm:text-lg text-white/90 font-medium leading-relaxed max-w-xl">
                {t(service.shortDesc, lang)}
              </p>

              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-xl">
                {t(service.intro, lang)}
              </p>

              <div className="no-print pt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/quote?service=${encodeURIComponent(service.title.en)}`)
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{lang === 'hi' ? 'कोटेशन प्राप्त करें' : 'Get a Quote'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#091A42]/80 hover:bg-[#25D366]/20 border border-white/45 text-sm font-semibold text-white transition-colors"
                >
                  <WhatsAppSvgIcon className="w-4 h-4 text-[#25D366]" />
                  <span>{t(UI_TEXT.common.whatsapp, lang)}</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-[#FF8A00]" />
                  <span>{lang === 'hi' ? 'प्रिंट करें' : 'Print Overview'}</span>
                </button>
              </div>
            </motion.div>

            {/* Right: Framed Service Showcase Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="rounded-[22px] p-2 bg-white/10 backdrop-blur-sm border border-white/25 shadow-[0_24px_50px_-14px_rgba(2,6,23,0.75)]">
                <div className="rounded-[16px] overflow-hidden bg-[#071538]">
                  <SafeImage
                    src={service.banner || service.image}
                    alt={t(service.title, lang)}
                    fallbackTitle={t(service.title, lang)}
                    className="w-full aspect-[16/10] object-cover"
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <HeroBottomWave />
      </section>

      {/* 2. Problems vs Solutions */}
      <section className="pt-4 pb-12 lg:pb-16 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Reveal direction="left">
            <div className="h-full bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-7 sm:p-8">
              <SectionEyebrow align="left" className="mb-2">
                {lang === 'hi' ? 'चुनौतियाँ' : 'The Challenge'}
              </SectionEyebrow>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi'
                  ? 'सामान्य समस्याएं जिनका व्यवसाय सामना करते हैं'
                  : 'Common Challenges Businesses Face'}
              </h2>
              <ul className="mt-5 divide-y divide-[#EBF0F7] dark:divide-white/10 text-sm sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {problems.map((item, idx) => (
                  <li key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#FFF3E6] dark:bg-[#FF6A13]/20 text-[#FF6A13] font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal direction="right" delay={0.08}>
            <div className="h-full bg-white dark:bg-[#0E1E3C] rounded-[20px] border-2 border-[#FF8A00]/65 shadow-[0_12px_30px_-10px_rgba(255,106,19,0.2)] p-7 sm:p-8">
              <SectionEyebrow align="left" className="mb-2">
                {lang === 'hi' ? 'हमारा समाधान' : 'HK COMPUTERS Solution'}
              </SectionEyebrow>
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'HK COMPUTERS का समाधान' : 'How HK COMPUTERS Solves Them'}
              </h2>
              <ul className="mt-5 divide-y divide-[#EBF0F7] dark:divide-white/10 text-sm sm:text-[15px] text-[#0B1F4B] dark:text-[#F1F5F9] font-medium leading-relaxed">
                {solutions.map((item, idx) => (
                  <li key={idx} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Features & Benefits */}
      <section className="pb-12 lg:pb-16 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <SectionEyebrow align="left" className="mb-1.5">
                {lang === 'hi' ? 'विशेषताएं' : 'Key Features'}
              </SectionEyebrow>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'प्रमुख विशेषताएं' : 'Included Capabilities & Features'}
              </h2>
            </Reveal>
            <StaggerGrid className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
              {features.map((feat, idx) => (
                <StaggerItem key={idx} className="h-full">
                  <div className="bg-white dark:bg-[#0E1E3C] rounded-[18px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_8px_22px_-10px_rgba(11,31,75,0.12)] hover:border-[#FF6A13] transition-colors h-full p-5 text-sm font-bold text-[#0B1F4B] dark:text-[#F1F5F9] flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{feat}</span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>

          <Reveal delay={0.1} className="lg:col-span-5">
            <SectionEyebrow align="left" className="mb-1.5">
              {lang === 'hi' ? 'व्यावसायिक लाभ' : 'Business Value'}
            </SectionEyebrow>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
              {lang === 'hi' ? 'मुख्य लाभ' : 'Key Business Benefits'}
            </h2>
            <ul className="mt-6 bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] divide-y divide-[#EBF0F7] dark:divide-white/10 px-6">
              {benefits.map((ben, idx) => (
                <li
                  key={idx}
                  className="py-4 text-sm sm:text-[15px] text-[#0B1F4B] dark:text-[#F1F5F9] font-medium leading-relaxed flex items-start gap-3"
                >
                  <span className="font-heading text-sm font-extrabold text-[#FF6A13] shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{ben}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 4. Delivery Process (Matches HomePage Process Pods) */}
      <section className="pb-12 lg:pb-16 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8 lg:p-10">
            <Reveal className="text-center max-w-2xl mx-auto mb-8">
              <SectionEyebrow>{lang === 'hi' ? 'हमारी कार्य प्रक्रिया' : 'Our Delivery Process'}</SectionEyebrow>
              <h2 className="mt-1.5 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'व्यवस्थित प्रोजेक्ट डिलीवरी चरण' : 'How We Deliver Step-by-Step'}
              </h2>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
              {service.process.map((step) => (
                <StaggerItem key={step.step} className="h-full">
                  <div className="h-full rounded-2xl bg-gradient-to-b from-white to-[#F6F9FD] dark:from-[#0A1730] dark:to-[#0E1E3C] border border-[#EBF0F7] dark:border-white/10 shadow-[0_6px_16px_-6px_rgba(11,31,75,0.1)] hover:border-[#FF6A13]/60 transition-colors p-6">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white font-heading text-sm font-extrabold tabular-nums shadow-[0_6px_14px_-4px_rgba(255,106,19,0.55)]">
                      {step.step}
                    </span>
                    <h3 className="mt-4 font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white">
                      {t(step.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {t(step.desc, lang)}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 5. Service FAQs */}
      {service.faqs.length > 0 && (
        <section className="pb-12 lg:pb-16 bg-[#F4F7FC] dark:bg-[#071124]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-8">
              <SectionEyebrow>FAQ</SectionEyebrow>
              <h2 className="mt-1.5 font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
                {lang === 'hi' ? 'इस सेवा से जुड़े सामान्य प्रश्न' : 'Frequently Asked Questions'}
              </h2>
            </Reveal>
            <Accordion
              defaultOpenId="faq-0"
              items={service.faqs.map((faq, idx) => ({
                id: `faq-${idx}`,
                title: t(faq.question, lang),
                content: t(faq.answer, lang),
              }))}
            />
          </div>
        </section>
      )}

      {/* 6. Related Portfolio, Related Services & Bottom CTA */}
      <section className="no-print pb-16 lg:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {relatedPortfolio.length > 0 && (
            <div>
              <div className="mb-6">
                <SectionEyebrow align="left" className="mb-1">
                  {lang === 'hi' ? 'पोर्टफोलियो' : 'Portfolio'}
                </SectionEyebrow>
                <h2 className="font-heading text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                  {lang === 'hi' ? 'संबंधित पोर्टफोलियो प्रोजेक्ट्स' : 'Featured Portfolio Work'}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedPortfolio.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => navigate(`/portfolio/${item.slug}`)}
                    className="group bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all p-5 cursor-pointer flex gap-5 items-center"
                  >
                    <div className="w-28 h-24 rounded-xl overflow-hidden shrink-0 bg-[#0B1F4B]">
                      <SafeImage src={item.image} alt={t(item.title, lang)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#FF6A13]">
                        {translateCategory(item.category, lang)}
                      </p>
                      <h3 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors mt-1 truncate">
                        {t(item.title, lang)}
                      </h3>
                      <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-1 line-clamp-2">
                        {t(item.shortDesc, lang)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="mb-6">
              <SectionEyebrow align="left" className="mb-1">
                {lang === 'hi' ? 'अन्य सेवाएं' : 'Explore More'}
              </SectionEyebrow>
              <h2 className="font-heading text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                {t(UI_TEXT.common.relatedServices, lang)}
              </h2>
            </div>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {relatedServices.map((rel) => (
                <StaggerItem key={rel.id} className="h-full">
                  <button
                    type="button"
                    onClick={() => navigate(`/services/${rel.slug}`)}
                    className="group w-full h-full bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all flex flex-col text-left p-6 cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#FFF3E6] dark:bg-[#FF6A13]/18 group-hover:bg-gradient-to-br group-hover:from-[#FF6A13] group-hover:to-[#FF8A00] text-[#FF6A13] group-hover:text-white flex items-center justify-center mb-4 transition-colors">
                      <ServiceIcon slug={rel.slug} className="w-5 h-5" />
                    </span>
                    <p className="text-xs font-bold text-[#FF6A13]">
                      {translateCategory(rel.category, lang)}
                    </p>
                    <h3 className="mt-1.5 font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors">
                      {t(rel.title, lang)}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] line-clamp-2">
                      {t(rel.shortDesc, lang)}
                    </p>
                  </button>
                </StaggerItem>
              ))}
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
                <h2 className="font-heading text-2xl sm:text-[1.7rem] font-extrabold">
                  {t(service.ctaText, lang)}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#CBD5E1]">
                  {lang === 'hi'
                    ? `HK COMPUTERS (${site.settings.phone}) से सीधी बात करें या ऑनलाइन कोटेशन अनुरोध भेजें।`
                    : `Speak directly with HK COMPUTERS (${site.settings.phone}) or submit your project details online.`}
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-3.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/quote?service=${encodeURIComponent(service.title.en)}`)
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all cursor-pointer"
                >
                  <span>{t(UI_TEXT.common.getQuote, lang)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`tel:${site.settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/16 border border-white/30 text-sm font-bold text-white whitespace-nowrap tabular-nums transition-colors"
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
