import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t, translateCategory } from '../data/translations.ts';
import { ServiceIcon } from './ServiceIcon.tsx';

type SearchScope = 'all' | 'services' | 'blog' | 'portfolio';

interface SearchResultItem {
  id: string;
  type: 'services' | 'blog' | 'portfolio';
  title: string;
  subtitle: string;
  categoryLabel: string;
  href: string;
  slug: string;
  meta?: string;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={i}
        className="bg-[#FF7A00]/18 dark:bg-[#FF7A00]/30 text-[#0B1F4D] dark:text-white font-bold rounded px-0.5 not-italic"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

interface GlobalSearchPanelProps {
  query: string;
  scope: SearchScope;
  onScopeChange: (scope: SearchScope) => void;
  activeIndex: number;
  onHoverIndex: (idx: number) => void;
  onSelect: (href: string) => void;
  onNavigateFooter: (href: string) => void;
  results: SearchResultItem[];
  counts: { all: number; services: number; blog: number; portfolio: number };
  hasPortfolioItems: boolean;
  listboxId: string;
}

function GlobalSearchResultsPanel({
  query,
  scope,
  onScopeChange,
  activeIndex,
  onHoverIndex,
  onSelect,
  onNavigateFooter,
  results,
  counts,
  hasPortfolioItems,
  listboxId,
}: GlobalSearchPanelProps) {
  const { lang } = useSite();
  const hasQuery = query.trim().length > 0;

  const grouped = useMemo(() => {
    const groups: {
      key: 'services' | 'blog' | 'portfolio';
      label: string;
      items: { item: SearchResultItem; flatIndex: number }[];
    }[] = [];

    const order: ('services' | 'blog' | 'portfolio')[] = ['services', 'blog', 'portfolio'];
    let flatIdx = 0;

    for (const type of order) {
      const matched = results.filter((r) => r.type === type);
      if (matched.length > 0) {
        const label =
          type === 'services'
            ? t(UI_TEXT.search.services, lang)
            : type === 'blog'
            ? t(UI_TEXT.search.blog, lang)
            : t(UI_TEXT.search.portfolio, lang);
        groups.push({
          key: type,
          label,
          items: matched.map((item) => ({ item, flatIndex: flatIdx++ })),
        });
      }
    }
    return groups;
  }, [results, lang]);

  const scopeTabs: { value: SearchScope; label: string; count: number }[] = [
    { value: 'all', label: t(UI_TEXT.search.all, lang), count: counts.all },
    { value: 'services', label: t(UI_TEXT.search.services, lang), count: counts.services },
    { value: 'blog', label: t(UI_TEXT.search.blog, lang), count: counts.blog },
    ...(hasPortfolioItems
      ? [{ value: 'portfolio' as const, label: t(UI_TEXT.search.portfolio, lang), count: counts.portfolio }]
      : []),
  ];

  return (
    <div
      id={listboxId}
      role="listbox"
      aria-label={t(UI_TEXT.search.ariaLabel, lang)}
      className="rounded-2xl bg-white dark:bg-[#0E1E3C] border border-[#0B1F4D]/14 dark:border-white/14 shadow-[0_24px_54px_-14px_rgba(11,31,77,0.28)] dark:shadow-[0_28px_60px_-14px_rgba(2,6,23,0.82)] overflow-hidden"
    >
      {/* Scope Filter Bar when searching */}
      {hasQuery && (
        <div className="px-3.5 py-2.5 bg-[#F7F9FC] dark:bg-[#0A1730] border-b border-[#E5EAF2] dark:border-white/12 flex items-center gap-1.5 overflow-x-auto">
          {scopeTabs.map((tab) => {
            const active = scope === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onScopeChange(tab.value)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1F4D] dark:bg-[#FF7A00] text-white'
                    : 'bg-white dark:bg-[#0E1E3C] text-[#0B1F4D]/80 dark:text-[#CBD5E1] border border-[#E5EAF2] dark:border-white/14 hover:border-[#0B1F4D]/30 dark:hover:border-[#FF7A00]/50 hover:text-[#0B1F4D] dark:hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-[#FF7A00] dark:bg-black/25 text-white'
                      : 'bg-[#F1F5F9] dark:bg-white/10 text-[#5B6B82] dark:text-[#CBD5E1]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Results List */}
      <div className="max-h-[min(62vh,400px)] overflow-y-auto p-2">
        {!hasQuery && (
          <p className="px-3 pt-2 pb-1.5 text-sm font-bold text-[#5B6B82] dark:text-[#CBD5E1]">
            {t(UI_TEXT.search.quickAccess, lang)}
          </p>
        )}

        {results.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="w-11 h-11 rounded-xl bg-[#F7F9FC] dark:bg-[#13264A] border border-[#E5EAF2] dark:border-white/12 text-[#FF7A00] flex items-center justify-center mx-auto mb-3">
              <Search className="w-5 h-5" />
            </div>
            <p className="text-base font-extrabold text-[#0B1F4D] dark:text-white">
              {t(UI_TEXT.search.noResultsTitle, lang)}
            </p>
            <p className="mt-1 text-sm text-[#5B6B82] dark:text-[#CBD5E1] max-w-xs mx-auto leading-relaxed">
              {t(UI_TEXT.search.noResultsDesc, lang)}
            </p>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onNavigateFooter('/quote')}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{t(UI_TEXT.search.askTeam, lang)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {grouped.map((group) => (
              <div key={group.key}>
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#FF7A00] tracking-wide">
                    {group.label}
                  </span>
                  <span className="text-xs font-mono text-[#5B6B82] dark:text-[#CBD5E1] tabular-nums">
                    {group.items.length}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {group.items.map(({ item, flatIndex }) => {
                    const isActive = flatIndex === activeIndex;
                    return (
                      <button
                        key={item.id}
                        id={`${listboxId}-opt-${flatIndex}`}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => onHoverIndex(flatIndex)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => onSelect(item.href)}
                        className={`group w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#F5F7FC] dark:bg-[#13264A]'
                            : 'hover:bg-[#F5F7FC] dark:hover:bg-[#13264A]'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isActive
                              ? 'bg-[#FF7A00] text-white'
                              : 'bg-[#FF7A00]/12 dark:bg-[#FF7A00]/18 text-[#FF7A00] group-hover:bg-[#FF7A00] group-hover:text-white'
                          }`}
                        >
                          {item.type === 'services' ? (
                            <ServiceIcon slug={item.slug} className="w-4 h-4" />
                          ) : item.type === 'blog' ? (
                            <FileText className="w-4 h-4" />
                          ) : (
                            <Briefcase className="w-4 h-4" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm font-extrabold leading-snug transition-colors ${
                              isActive
                                ? 'text-[#FF7A00]'
                                : 'text-[#0B1F4D] dark:text-white group-hover:text-[#FF7A00]'
                            }`}
                          >
                            {highlightMatch(item.title, query)}
                          </span>
                          <span className="mt-0.5 block text-sm text-[#5B6B82] dark:text-[#CBD5E1] line-clamp-1">
                            {item.categoryLabel}
                            {item.meta ? ` · ${item.meta}` : ''}
                            {item.subtitle ? ` — ${item.subtitle}` : ''}
                          </span>
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 mt-2 transition-transform ${
                            isActive
                              ? 'text-[#FF7A00] translate-x-0.5'
                              : 'text-[#5B6B82] dark:text-[#CBD5E1] group-hover:text-[#FF7A00] group-hover:translate-x-0.5'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Quick Links */}
      <div className="px-3.5 py-2.5 bg-[#F7F9FC] dark:bg-[#0A1730] border-t border-[#E5EAF2] dark:border-white/12 flex items-center justify-between gap-3 text-sm">
        <span className="hidden sm:inline text-[#5B6B82] dark:text-[#CBD5E1] text-xs font-medium">
          {t(UI_TEXT.search.navigateHint, lang)}
        </span>
        <div className="flex items-center gap-4 ml-auto">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onNavigateFooter('/services')}
            className="text-sm font-bold text-[#0B1F4D] dark:text-white hover:text-[#FF7A00] transition-colors cursor-pointer"
          >
            {t(UI_TEXT.common.backToServices, lang)}
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onNavigateFooter('/blog')}
            className="text-sm font-bold text-[#0B1F4D] dark:text-white hover:text-[#FF7A00] transition-colors cursor-pointer"
          >
            {t(UI_TEXT.common.backToBlog, lang)}
          </button>
        </div>
      </div>
    </div>
  );
}

export function useGlobalSearchData(query: string, scope: SearchScope) {
  const { lang, site } = useSite();

  return useMemo(() => {
    const q = query.trim().toLowerCase();

    const matchedServices: SearchResultItem[] = site.services
      .filter((srv) => {
        if (!q) return false;
        const catEn = srv.category.toLowerCase();
        const catLocalized = translateCategory(srv.category, lang).toLowerCase();
        return (
          srv.title.en.toLowerCase().includes(q) ||
          srv.title.hi.toLowerCase().includes(q) ||
          srv.shortDesc.en.toLowerCase().includes(q) ||
          srv.shortDesc.hi.toLowerCase().includes(q) ||
          srv.intro.en.toLowerCase().includes(q) ||
          srv.intro.hi.toLowerCase().includes(q) ||
          srv.slug.toLowerCase().includes(q) ||
          catEn.includes(q) ||
          catLocalized.includes(q) ||
          srv.features.en.some((f) => f.toLowerCase().includes(q)) ||
          srv.features.hi.some((f) => f.toLowerCase().includes(q))
        );
      })
      .map((srv) => ({
        id: `srv-${srv.id}`,
        type: 'services',
        title: t(srv.title, lang),
        subtitle: t(srv.shortDesc, lang),
        categoryLabel: translateCategory(srv.category, lang),
        href: `/services/${srv.slug}`,
        slug: srv.slug,
      }));

    const matchedBlog: SearchResultItem[] = site.blog
      .filter((post) => {
        if (!q) return false;
        const catLocalized = translateCategory(post.category, lang).toLowerCase();
        return (
          post.title.en.toLowerCase().includes(q) ||
          post.title.hi.toLowerCase().includes(q) ||
          post.excerpt.en.toLowerCase().includes(q) ||
          post.excerpt.hi.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          catLocalized.includes(q) ||
          post.tags.some((tag) => tag.toLowerCase().includes(q)) ||
          post.sections.some(
            (sec) =>
              sec.heading.en.toLowerCase().includes(q) || sec.heading.hi.toLowerCase().includes(q)
          )
        );
      })
      .map((post) => ({
        id: `blog-${post.id}`,
        type: 'blog',
        title: t(post.title, lang),
        subtitle: t(post.excerpt, lang),
        categoryLabel: translateCategory(post.category, lang),
        href: `/blog/${post.slug}`,
        slug: post.slug,
        meta: `${post.readMinutes} ${t(UI_TEXT.common.minRead, lang)}`,
      }));

    const matchedPortfolio: SearchResultItem[] = site.portfolio
      .filter((item) => {
        if (!q) return false;
        const catLocalized = translateCategory(item.category, lang).toLowerCase();
        return (
          item.title.en.toLowerCase().includes(q) ||
          item.title.hi.toLowerCase().includes(q) ||
          item.shortDesc.en.toLowerCase().includes(q) ||
          item.shortDesc.hi.toLowerCase().includes(q) ||
          item.description.en.toLowerCase().includes(q) ||
          item.description.hi.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          catLocalized.includes(q) ||
          item.features.en.some((f) => f.toLowerCase().includes(q)) ||
          item.features.hi.some((f) => f.toLowerCase().includes(q)) ||
          item.technologies.some((tech) => tech.toLowerCase().includes(q))
        );
      })
      .map((item) => ({
        id: `port-${item.id}`,
        type: 'portfolio',
        title: t(item.title, lang),
        subtitle: t(item.shortDesc, lang),
        categoryLabel: translateCategory(item.category, lang),
        href: `/portfolio/${item.slug}`,
        slug: item.slug,
        meta: item.technologies.slice(0, 2).join(', '),
      }));

    // Quick-access defaults when input is focused without a query yet
    if (!q) {
      const quickServices: SearchResultItem[] = site.services.slice(0, 4).map((srv) => ({
        id: `srv-${srv.id}`,
        type: 'services',
        title: t(srv.title, lang),
        subtitle: t(srv.shortDesc, lang),
        categoryLabel: translateCategory(srv.category, lang),
        href: `/services/${srv.slug}`,
        slug: srv.slug,
      }));
      const quickBlog: SearchResultItem[] = site.blog.slice(0, 2).map((post) => ({
        id: `blog-${post.id}`,
        type: 'blog',
        title: t(post.title, lang),
        subtitle: t(post.excerpt, lang),
        categoryLabel: translateCategory(post.category, lang),
        href: `/blog/${post.slug}`,
        slug: post.slug,
        meta: `${post.readMinutes} ${t(UI_TEXT.common.minRead, lang)}`,
      }));
      const quickPortfolio: SearchResultItem[] = site.portfolio.slice(0, 2).map((item) => ({
        id: `port-${item.id}`,
        type: 'portfolio',
        title: t(item.title, lang),
        subtitle: t(item.shortDesc, lang),
        categoryLabel: translateCategory(item.category, lang),
        href: `/portfolio/${item.slug}`,
        slug: item.slug,
      }));
      return {
        results: [...quickServices, ...quickBlog, ...quickPortfolio],
        counts: {
          all: quickServices.length + quickBlog.length + quickPortfolio.length,
          services: quickServices.length,
          blog: quickBlog.length,
          portfolio: quickPortfolio.length,
        },
        hasPortfolioItems: site.portfolio.length > 0,
      };
    }

    const allMatched = [...matchedServices, ...matchedBlog, ...matchedPortfolio];
    const scoped =
      scope === 'services'
        ? matchedServices
        : scope === 'blog'
        ? matchedBlog
        : scope === 'portfolio'
        ? matchedPortfolio
        : allMatched;

    return {
      results: scoped,
      counts: {
        all: allMatched.length,
        services: matchedServices.length,
        blog: matchedBlog.length,
        portfolio: matchedPortfolio.length,
      },
      hasPortfolioItems: site.portfolio.length > 0,
    };
  }, [query, scope, lang, site.services, site.blog, site.portfolio]);
}

export function DesktopHeaderSearch({ onNavigate }: { onNavigate: (href: string) => void }) {
  const { lang } = useSite();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const { results, counts, hasPortfolioItems } = useGlobalSearchData(query, scope);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery('');
    setScope('all');
    inputRef.current?.blur();
    onNavigate(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) handleSelect(target.href);
    }
  };

  return (
    <div ref={containerRef} className="relative hidden lg:block">
      <div
        className={`relative flex items-center transition-[width] duration-200 ${
          open || query ? 'w-56 xl:w-68' : 'w-40 xl:w-52'
        }`}
      >
        <Search
          className={`w-4 h-4 absolute left-3 pointer-events-none transition-colors ${
            open ? 'text-[#FF7A00]' : 'text-[#5B6B82] dark:text-[#CBD5E1]'
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={
            open && results.length > 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          aria-label={t(UI_TEXT.search.ariaLabel, lang)}
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t(open ? UI_TEXT.search.placeholder : UI_TEXT.search.shortPlaceholder, lang)}
          className={`w-full h-10 pl-9 ${
            query ? 'pr-8' : 'pr-3 xl:pr-12'
          } rounded-lg text-sm bg-[#F7F9FC] dark:bg-[#0E1E3C] border text-[#0B1F4D] dark:text-white placeholder:text-[#5B6B82] dark:placeholder:text-[#94A3B8] outline-none transition-all ${
            open
              ? 'border-[#FF7A00] bg-white dark:bg-[#13264A] ring-2 ring-[#FF7A00]/20'
              : 'border-[#E2E8F0] dark:border-white/15 hover:border-[#0B1F4D]/30 dark:hover:border-white/30'
          }`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setScope('all');
              inputRef.current?.focus();
            }}
            aria-label={t(UI_TEXT.search.clearSearch, lang)}
            className="absolute right-2.5 p-0.5 rounded text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono font-semibold text-[#5B6B82] dark:text-[#CBD5E1] bg-white dark:bg-[#0A1730] border border-[#E2E8F0] dark:border-white/15 rounded absolute right-2.5 pointer-events-none"
          >
            ⌘K
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full pt-2.5 w-[min(92vw,460px)] z-50"
          >
            <GlobalSearchResultsPanel
              query={query}
              scope={scope}
              onScopeChange={setScope}
              activeIndex={activeIndex}
              onHoverIndex={setActiveIndex}
              onSelect={handleSelect}
              onNavigateFooter={handleSelect}
              results={results}
              counts={counts}
              hasPortfolioItems={hasPortfolioItems}
              listboxId={listboxId}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function MobileHeaderSearchDrawer({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (href: string) => void;
}) {
  const { lang } = useSite();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const { results, counts, hasPortfolioItems } = useGlobalSearchData(query, scope);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scope]);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    } else {
      setQuery('');
      setScope('all');
    }
  }, [open]);

  const handleSelect = (href: string) => {
    setQuery('');
    setScope('all');
    onClose();
    onNavigate(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) handleSelect(target.href);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="lg:hidden overflow-hidden border-t border-[#E5EAF2] dark:border-white/12 bg-[#F7F9FC] dark:bg-[#0A1730] shadow-xl"
        >
          <div className="px-4 py-3.5 space-y-3">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#FF7A00] absolute left-3.5 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-activedescendant={
                  results.length > 0 ? `${listboxId}-opt-${activeIndex}` : undefined
                }
                aria-label={t(UI_TEXT.search.ariaLabel, lang)}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t(UI_TEXT.search.placeholder, lang)}
                className="w-full h-11 pl-10 pr-10 rounded-xl text-sm bg-white dark:bg-[#0E1E3C] border border-[#FF7A00] ring-2 ring-[#FF7A00]/15 text-[#0B1F4D] dark:text-white placeholder:text-[#5B6B82] dark:placeholder:text-[#94A3B8] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setScope('all');
                    inputRef.current?.focus();
                  }}
                  aria-label={t(UI_TEXT.search.clearSearch, lang)}
                  className="absolute right-3 p-1 rounded text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <GlobalSearchResultsPanel
              query={query}
              scope={scope}
              onScopeChange={setScope}
              activeIndex={activeIndex}
              onHoverIndex={setActiveIndex}
              onSelect={handleSelect}
              onNavigateFooter={handleSelect}
              results={results}
              counts={counts}
              hasPortfolioItems={hasPortfolioItems}
              listboxId={listboxId}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
