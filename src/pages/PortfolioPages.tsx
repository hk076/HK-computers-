import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, FolderKanban } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs } from '../components/PublicLayout.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { isSafeHref } from '../utils/safeUrl.ts';
import { PageHeroBanner, Reveal, SectionEyebrow } from '../components/PremiumMotion.tsx';
import { Button, EmptyState } from '../components/DesignSystem.tsx';

export function PortfolioPage() {
  const { lang, navigate, site } = useSite();
  const [filter, setFilter] = useState<string>('All');

  // Strictly dynamic categories & projects from CMS — zero fabricated projects
  const categories = useMemo(() => {
    const unique = Array.from(new Set(site.portfolio.map((p) => p.category)));
    return ['All', ...unique];
  }, [site.portfolio]);

  const filteredItems = useMemo(() => {
    if (filter === 'All') return site.portfolio;
    return site.portfolio.filter((item) => item.category === filter);
  }, [site.portfolio, filter]);

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'हमारा पोर्टफोलियो | HK COMPUTERS' : 'Our Portfolio | HK COMPUTERS'}
        description={
          lang === 'hi'
            ? 'HK COMPUTERS द्वारा विकसित वास्तविक वेबसाइट, ई-कॉमर्स, सॉफ्टवेयर, शिक्षा, होटल और कृषि प्रोजेक्ट्स।'
            : 'Real websites, e-commerce platforms, education portals, hospitality sites, and business software built by HK COMPUTERS.'
        }
        canonicalPath="/portfolio"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'हमारा पोर्टफोलियो' : 'Our Portfolio'}
        title={lang === 'hi' ? 'हमारे प्रमुख डिजिटल' : 'Featured Projects &'}
        accentTitle={lang === 'hi' ? 'प्रोजेक्ट्स' : 'Case Studies'}
        description={
          lang === 'hi'
            ? 'हमारे द्वारा विकसित वास्तविक वेबसाइट, सॉफ्टवेयर, ई-कॉमर्स और डिजिटल प्रोजेक्ट्स।'
            : 'Explore real websites, applications, and digital platforms delivered by HK COMPUTERS and managed live through our CMS.'
        }
      />

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Flanked Heading + Category Filter Pills */}
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <SectionEyebrow>{lang === 'hi' ? 'हमारा पोर्टफोलियो' : 'Our Portfolio'}</SectionEyebrow>
              <p className="mt-1.5 font-hindi text-xs sm:text-sm font-medium text-[#475569] dark:text-[#CBD5E1]">
                {lang === 'hi'
                  ? 'हमारे द्वारा विकसित कुछ प्रमुख डिजिटल प्रोजेक्ट्स'
                  : 'Filter our live client work across web, software, education, hospitality & agriculture'}
              </p>
            </div>

            {categories.length > 2 && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {categories.map((cat) => {
                  const active = filter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilter(cat)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-[0_8px_18px_-5px_rgba(255,106,19,0.55)]'
                          : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4B] dark:text-[#CBD5E1] border border-[#DCE4F0] dark:border-white/14 hover:border-[#FF6A13] hover:text-[#FF6A13]'
                      }`}
                    >
                      {cat === 'All'
                        ? lang === 'hi'
                          ? 'सभी प्रोजेक्ट्स'
                          : 'All Projects'
                        : translateCategory(cat, lang)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
              <EmptyState
                icon={<FolderKanban className="w-6 h-6" />}
                title={
                  lang === 'hi'
                    ? 'इस श्रेणी में अभी कोई प्रोजेक्ट प्रकाशित नहीं है।'
                    : 'No projects published in this category yet.'
                }
                description={
                  lang === 'hi'
                    ? 'सभी प्रकाशित प्रोजेक्ट्स देखने के लिए फ़िल्टर रीसेट करें।'
                    : 'Reset the filter to view all published portfolio projects.'
                }
                action={
                  <Button variant="secondary" size="sm" onClick={() => setFilter('All')}>
                    {lang === 'hi' ? 'सभी प्रोजेक्ट्स देखें' : 'Show All Projects'}
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="group bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 hover:shadow-[0_16px_30px_-10px_rgba(11,31,75,0.22)] transition-all duration-200 overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/portfolio/${item.slug}`)}
                    className="block relative aspect-[16/10] bg-[#0B1F4B] overflow-hidden shrink-0 text-left cursor-pointer"
                  >
                    <SafeImage
                      src={item.image}
                      alt={t(item.title, lang)}
                      fallbackTitle={t(item.title, lang)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      lazyObserve
                    />
                  </button>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#FF6A13]">
                        {translateCategory(item.category, lang)}
                      </p>
                      <h2 className="mt-1.5 font-heading text-lg font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors leading-snug">
                        <button
                          type="button"
                          onClick={() => navigate(`/portfolio/${item.slug}`)}
                          className="text-left cursor-pointer"
                        >
                          {t(item.title, lang)}
                        </button>
                      </h2>
                      <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] line-clamp-2 leading-relaxed">
                        {t(item.shortDesc, lang)}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#EBF0F7] dark:border-white/10 flex items-center justify-between text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => navigate(`/portfolio/${item.slug}`)}
                        className="inline-flex items-center gap-1 text-[#0B1F4B] dark:text-white hover:text-[#FF6A13] transition-colors cursor-pointer"
                      >
                        <span>{lang === 'hi' ? 'प्रोजेक्ट देखें' : 'View Project'}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#FF6A13]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/case-studies')}
                        className="inline-flex items-center gap-1 text-[#64748B] dark:text-[#CBD5E1] hover:text-[#FF6A13] transition-colors cursor-pointer"
                      >
                        <span>{lang === 'hi' ? 'केस स्टडी' : 'Case Study'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Dark Navy CTA Banner */}
          <Reveal>
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -right-12 w-64 h-64 rounded-full opacity-35 blur-3xl"
                style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
              />
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-xs font-semibold text-[#FF8A00] mb-3">
                  {lang === 'hi' ? 'अपना प्रोजेक्ट शुरू करें' : 'Start Your Project'}
                </span>
                <h2 className="font-heading text-2xl sm:text-[1.7rem] font-extrabold text-white leading-snug">
                  {lang === 'hi'
                    ? 'क्या आप अपने व्यवसाय के लिए ऐसी ही वेबसाइट या सॉफ्टवेयर चाहते हैं?'
                    : 'Ready to build a website, e-commerce store, or custom software?'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/quote')}
                className="relative z-10 inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] shrink-0 cursor-pointer"
              >
                <span>{lang === 'hi' ? 'मुफ्त परामर्श लें' : 'Get Free Consultation'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function PortfolioDetailPage({ slug }: { slug: string }) {
  const { lang, navigate, site } = useSite();
  const project = site.portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="py-24 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-xl mx-auto px-4 text-center bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
            {lang === 'hi' ? 'प्रोजेक्ट नहीं मिला' : 'Project Not Found'}
          </h1>
          <Button variant="secondary" className="mt-6" onClick={() => navigate('/portfolio')}>
            {t(UI_TEXT.common.backToPortfolio, lang)}
          </Button>
        </div>
      </section>
    );
  }

  const title = t(project.title, lang);
  const categoryLabel = translateCategory(project.category, lang);
  const description = t(project.description, lang);
  const features = lang === 'hi' ? project.features.hi : project.features.en;
  const challenge = t(project.caseStudy.challenge, lang);
  const solution = t(project.caseStudy.solution, lang);
  const deliverables =
    lang === 'hi' ? project.caseStudy.deliverables.hi : project.caseStudy.deliverables.en;

  return (
    <>
      <SeoHead
        title={t(project.seoTitle, lang) || `${title} | HK COMPUTERS`}
        description={t(project.seoDesc, lang) || description}
        canonicalPath={`/portfolio/${slug}`}
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={categoryLabel}
        title={title}
        description={description}
      >
        {isSafeHref(project.projectUrl) && (
          <div className="mt-6">
            <a
              href={project.projectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-white text-sm font-bold shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] transition-all"
            >
              <span>{lang === 'hi' ? 'लाइव वेबसाइट देखें' : 'Visit Live Project'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        )}
      </PageHeroBanner>

      <section className="pt-4 pb-16 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal>
            <div className="rounded-[24px] overflow-hidden border border-[#E6ECF5] dark:border-white/12 shadow-[0_16px_38px_-14px_rgba(11,31,75,0.22)] h-72 sm:h-[440px] bg-[#0B1F4B]">
              <SafeImage
                src={project.image}
                alt={title}
                className="w-full h-full object-cover"
                priority
              />
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Reveal className="lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8 space-y-7">
                <div>
                  <SectionEyebrow align="left" className="mb-1.5">
                    {lang === 'hi' ? 'चुनौती' : 'Challenge'}
                  </SectionEyebrow>
                  <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi' ? 'प्रोजेक्ट चुनौती' : 'Project Challenge'}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {challenge}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#EBF0F7] dark:border-white/10">
                  <SectionEyebrow align="left" className="mb-1.5">
                    {lang === 'hi' ? 'समाधान' : 'Solution'}
                  </SectionEyebrow>
                  <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi' ? 'हमारा समाधान' : 'Implemented Solution'}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {solution}
                  </p>
                </div>

                {features.length > 0 && (
                  <div className="pt-6 border-t border-[#EBF0F7] dark:border-white/10">
                    <SectionEyebrow align="left" className="mb-1.5">
                      {lang === 'hi' ? 'विशेषताएं' : 'Highlights'}
                    </SectionEyebrow>
                    <h2 className="font-heading text-xl font-extrabold text-[#0B1F4B] dark:text-white mb-4">
                      {lang === 'hi' ? 'मुख्य विशेषताएं' : 'Key Features'}
                    </h2>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {features.map((f, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F4F7FC] dark:bg-[#0A1730] border border-[#E6ECF5] dark:border-white/10 text-sm text-[#0B1F4B] dark:text-[#F1F5F9] font-semibold"
                        >
                          <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-4">
              <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 space-y-5 lg:sticky lg:top-24">
                {project.technologies.length > 0 && (
                  <div>
                    <h3 className="font-heading text-sm font-extrabold text-[#0B1F4B] dark:text-white">
                      {lang === 'hi' ? 'प्रयुक्त तकनीक' : 'Technologies Used'}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                )}

                {deliverables.length > 0 && (
                  <div className="pt-4 border-t border-[#EBF0F7] dark:border-white/10">
                    <h3 className="font-heading text-sm font-extrabold text-[#0B1F4B] dark:text-white mb-3">
                      {lang === 'hi' ? 'डिलीवरेबल्स' : 'Deliverables'}
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#0B1F4B] dark:text-[#E2E8F0] font-medium">
                      {deliverables.map((d, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <span className="w-4 h-4 rounded-full bg-gradient-to-br from-[#FF6A13] to-[#FF8A00] text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.6)] inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span>{lang === 'hi' ? 'ऐसा ही प्रोजेक्ट बनवाएं' : 'Build a Similar Project'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

export function CaseStudiesPage() {
  const { lang, navigate, site } = useSite();
  const cmsStudies = site.portfolio.filter(
    (p) => p.caseStudy?.challenge?.en || p.caseStudy?.solution?.en
  );

  return (
    <>
      <SeoHead
        title={lang === 'hi' ? 'केस स्टडीज | HK COMPUTERS' : 'Case Studies | HK COMPUTERS'}
        description={
          lang === 'hi'
            ? 'HK COMPUTERS द्वारा तैयार किए गए डिजिटल और सॉफ्टवेयर प्रोजेक्ट्स की केस स्टडीज।'
            : 'Structured project case studies covering challenges, engineering architecture, and deliverables by HK COMPUTERS.'
        }
        canonicalPath="/case-studies"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'प्रोजेक्ट विश्लेषण' : 'Project Deep Dives'}
        title={lang === 'hi' ? 'विस्तृत' : 'Client'}
        accentTitle={t(UI_TEXT.nav.caseStudies, lang)}
        description={
          lang === 'hi'
            ? 'ग्राहक की समस्या, तकनीकी रणनीति और अंतिम डिलीवरी का विस्तृत विश्लेषण।'
            : 'Detailed technical breakdowns of real websites, portals, and software delivered by HK COMPUTERS.'
        }
      />

      <section className="pt-4 pb-16 lg:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {cmsStudies.length === 0 ? (
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
              <EmptyState
                icon={<FolderKanban className="w-6 h-6" />}
                title={
                  lang === 'hi'
                    ? 'केस स्टडीज शीघ्र प्रकाशित होंगी।'
                    : 'Case studies will appear here as projects are published.'
                }
                description={
                  lang === 'hi'
                    ? 'एडमिन पैनल से प्रकाशित प्रोजेक्ट्स यहाँ स्वतः दिखाई देंगे।'
                    : 'Published client projects added via the CMS will appear here automatically.'
                }
              />
            </div>
          ) : (
            cmsStudies.map((cs) => (
              <Reveal key={cs.id}>
                <article
                  onClick={() => navigate(`/portfolio/${cs.slug}`)}
                  className="group bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all duration-200 p-6 sm:p-8 cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
                  <div className="lg:col-span-5 aspect-[16/10] rounded-2xl overflow-hidden bg-[#0B1F4B]">
                    <SafeImage
                      src={cs.image}
                      alt={t(cs.title, lang)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="lg:col-span-7 space-y-3">
                    <SectionEyebrow align="left">
                      {translateCategory(cs.category, lang)}
                    </SectionEyebrow>
                    <h2 className="font-heading text-2xl font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors">
                      {t(cs.title, lang)}
                    </h2>
                    <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {t(cs.caseStudy.challenge, lang)}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6A13] pt-2">
                      <span>{lang === 'hi' ? 'केस स्टडी पढ़ें' : 'Read Case Study'}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </article>
              </Reveal>
            ))
          )}
        </div>
      </section>
    </>
  );
}
