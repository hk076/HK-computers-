import { useState, useMemo } from 'react';
import { Share2, Check, ArrowRight, FileText } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { Breadcrumbs } from '../components/PublicLayout.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { SeoHead } from '../components/SeoHead.tsx';
import { formatDate } from '../utils/safeUrl.ts';
import { PageHeroBanner, Reveal, SectionEyebrow } from '../components/PremiumMotion.tsx';
import {
  Button,
  EmptyState,
  Pagination,
  SearchBox,
  useToast,
} from '../components/DesignSystem.tsx';
import { NewsletterSubscription } from '../components/NewsletterSubscription.tsx';

const BLOG_CATEGORIES = [
  'All',
  'Website Development',
  'WordPress',
  'SEO',
  'Digital Marketing',
  'Computer Tips',
  'Laptop Tips',
  'Data Recovery',
  'AI & Technology',
  'Business Technology',
] as const;

export function BlogListPage() {
  const { lang, navigate, site } = useSite();
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return site.blog.filter((post) => {
      const catOk = category === 'All' || post.category === category;
      const textOk =
        !q ||
        post.title.en.toLowerCase().includes(q) ||
        post.title.hi.toLowerCase().includes(q) ||
        post.excerpt.en.toLowerCase().includes(q) ||
        post.excerpt.hi.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q));
      return catOk && textOk;
    });
  }, [site.blog, category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <>
      <SeoHead
        title={
          lang === 'hi'
            ? 'ब्लॉग और नवीनतम लेख | HK COMPUTERS'
            : 'Blog — Latest Articles & Technology Guides | HK COMPUTERS'
        }
        description={
          lang === 'hi'
            ? 'वेबसाइट डेवलपमेंट, SEO, डिजिटल मार्केटिंग, लैपटॉप मेंटेनेंस और डेटा रिकवरी पर उपयोगी हिंदी-अंग्रेजी लेख।'
            : 'Latest technology guides, website insights, SEO checklists, laptop care, and data recovery articles by HK COMPUTERS.'
        }
        canonicalPath="/blog"
      />

      <PageHeroBanner
        breadcrumbs={<Breadcrumbs light />}
        kicker={lang === 'hi' ? 'ब्लॉग एवं गाइड्स' : 'Insights & Guides'}
        title={lang === 'hi' ? 'नवीनतम लेख एवं' : 'Latest Articles &'}
        accentTitle={lang === 'hi' ? 'अपडेट्स' : 'Updates'}
        description={
          lang === 'hi'
            ? 'वेबसाइट डिज़ाइन, लैपटॉप स्पीड, डेटा रिकवरी, SEO और बिज़नेस टेक्नोलॉजी पर व्यावहारिक जानकारी।'
            : 'Practical editorial guides on web development, business software, laptop care, data recovery, and SEO.'
        }
      >
        <div className="mt-6 max-w-md">
          <SearchBox
            dark
            value={query}
            onChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            placeholder={t(UI_TEXT.common.searchPlaceholder, lang)}
          />
        </div>
      </PageHeroBanner>

      <section className="pt-4 pb-16 sm:pb-20 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Flanked Eyebrow + Category Filter Pills */}
          <div className="space-y-5">
            <div className="text-center">
              <SectionEyebrow>{lang === 'hi' ? 'विषय चुनें' : 'Browse by Topic'}</SectionEyebrow>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {BLOG_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setPage(1);
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] text-white shadow-[0_8px_18px_-5px_rgba(255,106,19,0.55)]'
                        : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4B] dark:text-[#CBD5E1] border border-[#DCE4F0] dark:border-white/14 hover:border-[#FF6A13] hover:text-[#FF6A13]'
                    }`}
                  >
                    {translateCategory(cat, lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Blog Grid */}
          {paginated.length === 0 ? (
            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
              <EmptyState
                icon={<FileText className="w-6 h-6" />}
                title={
                  lang === 'hi'
                    ? 'इस श्रेणी में कोई लेख नहीं मिला।'
                    : 'No articles match your current filter.'
                }
                description={
                  lang === 'hi'
                    ? 'अन्य विषय खोजें या सभी प्रकाशित लेख देखने के लिए फ़िल्टर रीसेट करें।'
                    : 'Try another search query or reset filters to browse all published articles.'
                }
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setCategory('All');
                      setQuery('');
                    }}
                  >
                    {lang === 'hi' ? 'सभी लेख देखें' : 'Show All Articles'}
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {paginated.map((post) => (
                <article
                  key={post.id}
                  onClick={() => navigate(`/blog/${post.slug}`)}
                  className="group bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 hover:shadow-[0_16px_30px_-10px_rgba(11,31,75,0.22)] transition-all duration-200 overflow-hidden cursor-pointer flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#0B1F4B] overflow-hidden shrink-0">
                    <SafeImage
                      src={post.featuredImage}
                      alt={t(post.title, lang)}
                      fallbackTitle={t(post.title, lang)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      lazyObserve
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        <span className="font-bold text-[#FF6A13]">
                          {translateCategory(post.category, lang)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(post.publishedAt, lang)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {post.readMinutes} {t(UI_TEXT.common.minRead, lang)}
                        </span>
                      </div>

                      <h2 className="mt-2.5 font-heading text-lg font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors leading-snug line-clamp-2">
                        {t(post.title, lang)}
                      </h2>

                      <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] line-clamp-3 leading-relaxed">
                        {t(post.excerpt, lang)}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EBF0F7] dark:border-white/10 flex items-center justify-between text-xs font-bold">
                      <span className="text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] inline-flex items-center gap-1.5 transition-colors">
                        <span>{lang === 'hi' ? 'लेख पढ़ें' : 'Read Article'}</span>
                        <ArrowRight className="w-4 h-4 text-[#FF6A13] transition-transform group-hover:translate-x-0.5" />
                      </span>
                      <span className="text-[#64748B] dark:text-[#94A3B8] font-medium">
                        {post.author}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onChange={setPage} />

          <Reveal>
            <NewsletterSubscription variant="card" sourcePage="/blog" />
          </Reveal>
        </div>
      </section>
    </>
  );
}

export function BlogDetailPage({ slug }: { slug: string }) {
  const { lang, navigate, site } = useSite();
  const { pushToast } = useToast();
  const [copied, setCopied] = useState(false);

  const post = site.blog.find((b) => b.slug === slug);

  if (!post) {
    return (
      <section className="py-24 bg-[#F4F7FC] dark:bg-[#071124]">
        <div className="max-w-xl mx-auto px-4 text-center bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-10">
          <h1 className="font-heading text-3xl font-extrabold text-[#0B1F4B] dark:text-white">
            {lang === 'hi' ? 'लेख नहीं मिला' : 'Article Not Found'}
          </h1>
          <Button variant="secondary" className="mt-6" onClick={() => navigate('/blog')}>
            {t(UI_TEXT.common.backToBlog, lang)}
          </Button>
        </div>
      </section>
    );
  }

  const related = site.blog.filter((b) => b.id !== post.id).slice(0, 3);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        pushToast(
          lang === 'hi' ? 'लेख का लिंक कॉपी किया गया!' : 'Article link copied to clipboard!',
          'success'
        );
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <>
      <SeoHead
        title={t(post.seoTitle, lang) || `${t(post.title, lang)} | HK COMPUTERS`}
        description={t(post.seoDesc, lang) || t(post.excerpt, lang)}
        canonicalPath={`/blog/${post.slug}`}
      />

      <article className="bg-[#F4F7FC] dark:bg-[#071124]">
        <PageHeroBanner
          maxWidth="max-w-6xl"
          breadcrumbs={<Breadcrumbs light />}
          kicker={`${translateCategory(post.category, lang)} · ${formatDate(post.publishedAt, lang)} · ${post.author} · ${post.readMinutes} ${t(UI_TEXT.common.minRead, lang)}`}
          title={t(post.title, lang)}
          description={t(post.excerpt, lang)}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="lg:col-span-4 lg:order-2 space-y-6">
            {post.sections.length > 0 && (
              <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 lg:sticky lg:top-24">
                <h2 className="font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white mb-4">
                  {t(UI_TEXT.common.tableOfContents, lang)}
                </h2>
                <ol className="space-y-2.5 text-sm text-[#0B1F4B] dark:text-[#F1F5F9]">
                  {post.sections.map((sec, idx) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className="hover:text-[#FF6A13] transition-colors flex items-start gap-2.5 font-medium"
                      >
                        <span className="font-mono text-xs font-extrabold text-[#FF6A13] tabular-nums shrink-0 mt-0.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{t(sec.heading, lang)}</span>
                      </a>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 pt-5 border-t border-[#EBF0F7] dark:border-white/10">
                  <p className="text-sm font-bold text-[#0B1F4B] dark:text-white mb-3">
                    {t(UI_TEXT.common.shareArticle, lang)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`${t(post.title, lang)} ${shareUrl}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full border border-[#DCE4F0] dark:border-white/15 bg-white dark:bg-[#0A1730] text-xs sm:text-sm font-bold text-[#0B1F4B] dark:text-white hover:border-[#25D366] transition-colors"
                    >
                      WhatsApp
                    </a>
                    <Button variant="outline" size="sm" onClick={handleCopy} className="rounded-full">
                      {copied ? (
                        <Check className="w-4 h-4 text-[#15803D] dark:text-[#4ADE80]" />
                      ) : (
                        <Share2 className="w-4 h-4" />
                      )}
                      <span>
                        {copied
                          ? lang === 'hi'
                            ? 'कॉपी हुआ'
                            : 'Copied'
                          : lang === 'hi'
                          ? 'लिंक कॉपी करें'
                          : 'Copy Link'}
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </aside>

          <div className="lg:col-span-8 lg:order-1 space-y-8">
            <Reveal>
              <div className="rounded-[22px] overflow-hidden border border-[#E6ECF5] dark:border-white/12 shadow-[0_14px_34px_-12px_rgba(11,31,75,0.18)] aspect-[16/9] bg-[#0B1F4B]">
                <SafeImage src={post.featuredImage} alt={t(post.title, lang)} priority />
              </div>
            </Reveal>

            <div className="bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] p-6 sm:p-8 space-y-8">
              {post.sections.map((sec) => (
                <section key={sec.id} id={sec.id} className="scroll-mt-24">
                  <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                    {t(sec.heading, lang)}
                  </h2>
                  <p className="mt-3 text-base text-[#334155] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                    {t(sec.body, lang)}
                  </p>
                </section>
              ))}

              {post.tags.length > 0 && (
                <div className="pt-6 border-t border-[#EBF0F7] dark:border-white/10 text-sm text-[#64748B] dark:text-[#CBD5E1]">
                  <span className="font-bold text-[#0B1F4B] dark:text-white">
                    {lang === 'hi' ? 'विषय:' : 'Topics:'}
                  </span>{' '}
                  {post.tags.join(' · ')}
                </div>
              )}
            </div>

            <Reveal>
              <NewsletterSubscription variant="card" sourcePage={`/blog/${post.slug}`} />
            </Reveal>

            <Reveal>
              <div className="no-print relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#132F73] border border-[#1E3A8A]/60 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_14px_34px_-10px_rgba(11,31,75,0.45)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -right-10 w-52 h-52 rounded-full opacity-35 blur-3xl"
                  style={{ background: 'radial-gradient(circle, #FF8A00 0%, transparent 70%)' }}
                />
                <div className="relative z-10">
                  <h3 className="font-heading text-lg font-extrabold">
                    {lang === 'hi'
                      ? 'क्या आपको इस विषय पर सहायता चाहिए?'
                      : 'Need professional help with this topic?'}
                  </h3>
                  <p className="text-sm text-[#CBD5E1] mt-1">
                    {lang === 'hi'
                      ? 'HK COMPUTERS की टीम से सीधा परामर्श लें।'
                      : 'Reach out to HK COMPUTERS for practical consultation.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/quote')}
                  className="relative z-10 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#FF6A13] to-[#FF8A00] hover:brightness-105 text-sm font-bold text-white shadow-[0_10px_22px_-6px_rgba(255,106,19,0.65)] shrink-0 cursor-pointer"
                >
                  <span>{t(UI_TEXT.common.getQuote, lang)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>

        {related.length > 0 && (
          <section className="pb-16 pt-4 bg-[#F4F7FC] dark:bg-[#071124]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-6">
                <SectionEyebrow align="left" className="mb-1">
                  {lang === 'hi' ? 'आगे पढ़ें' : 'Continue Reading'}
                </SectionEyebrow>
                <h2 className="font-heading text-2xl font-extrabold text-[#0B1F4B] dark:text-white">
                  {t(UI_TEXT.common.relatedPosts, lang)}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => navigate(`/blog/${rel.slug}`)}
                    className="group h-full bg-white dark:bg-[#0E1E3C] rounded-[20px] border border-[#E6ECF5] dark:border-white/12 shadow-[0_10px_28px_-10px_rgba(11,31,75,0.14)] hover:border-[#FF6A13] hover:-translate-y-1 transition-all flex flex-col justify-between text-left p-5 cursor-pointer"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#FF6A13]">
                        {translateCategory(rel.category, lang)} · {rel.readMinutes}{' '}
                        {t(UI_TEXT.common.minRead, lang)}
                      </p>
                      <h3 className="mt-1.5 font-heading text-base font-extrabold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors leading-snug">
                        {t(rel.title, lang)}
                      </h3>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0B1F4B] dark:text-white group-hover:text-[#FF6A13] transition-colors">
                      <span>{lang === 'hi' ? 'लेख पढ़ें' : 'Read Article'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FF6A13]" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
