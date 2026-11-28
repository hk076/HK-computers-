import React, { useEffect, useMemo } from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { useSite } from '../context/SiteContext.tsx';
import { UI_TEXT, t } from '../data/translations.ts';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

function humanizeSlug(segment: string): string {
  return decodeURIComponent(segment)
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Dynamically builds a hierarchical, bilingual breadcrumb trail based on the
 * current URL depth and live CMS content (services, blog posts, portfolio items).
 */
export function useDynamicBreadcrumbs(): BreadcrumbItem[] {
  const { path, lang, site } = useSite();

  return useMemo(() => {
    const cleanPath = path.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
    if (cleanPath === '/') return [];

    const segments = cleanPath.split('/').filter(Boolean);
    const homeCrumb: BreadcrumbItem = {
      label: t(UI_TEXT.nav.home, lang),
      href: '/',
    };

    const [first, second] = segments;

    // 1. Services hierarchy: Home > Services > [Service Title]
    if (first === 'services') {
      if (!second) {
        return [homeCrumb, { label: t(UI_TEXT.nav.services, lang) }];
      }
      const slug = decodeURIComponent(second);
      const service = site.services.find((s) => s.slug === slug);
      return [
        homeCrumb,
        { label: t(UI_TEXT.nav.services, lang), href: '/services' },
        { label: service ? t(service.title, lang) : humanizeSlug(slug) },
      ];
    }

    // 2. Blog hierarchy: Home > Blog > [Article Title]
    if (first === 'blog') {
      if (!second) {
        return [homeCrumb, { label: t(UI_TEXT.nav.blog, lang) }];
      }
      const slug = decodeURIComponent(second);
      const post = site.blog.find((b) => b.slug === slug);
      return [
        homeCrumb,
        { label: t(UI_TEXT.nav.blog, lang), href: '/blog' },
        { label: post ? t(post.title, lang) : humanizeSlug(slug) },
      ];
    }

    // 3. Portfolio hierarchy: Home > Portfolio > [Project Title]
    if (first === 'portfolio') {
      if (!second) {
        return [homeCrumb, { label: t(UI_TEXT.nav.portfolio, lang) }];
      }
      const slug = decodeURIComponent(second);
      const project = site.portfolio.find((p) => p.slug === slug);
      return [
        homeCrumb,
        { label: t(UI_TEXT.nav.portfolio, lang), href: '/portfolio' },
        { label: project ? t(project.title, lang) : humanizeSlug(slug) },
      ];
    }

    // 4. Case Studies: Home > Portfolio > Case Studies
    if (first === 'case-studies') {
      return [
        homeCrumb,
        { label: t(UI_TEXT.nav.portfolio, lang), href: '/portfolio' },
        { label: t(UI_TEXT.nav.caseStudies, lang) },
      ];
    }

    // 5. Company hierarchy: Home > About > Founder
    if (first === 'founder') {
      return [
        homeCrumb,
        { label: t(UI_TEXT.nav.about, lang), href: '/about' },
        { label: t(UI_TEXT.nav.founder, lang) },
      ];
    }

    // 6. Standard single-depth static routes
    const staticRouteMap: Record<string, string> = {
      about: t(UI_TEXT.nav.about, lang),
      contact: t(UI_TEXT.nav.contact, lang),
      quote: t(UI_TEXT.nav.quote, lang),
      faq: t(UI_TEXT.nav.faq, lang),
      testimonials: t(UI_TEXT.nav.testimonials, lang),
      'privacy-policy': t(UI_TEXT.common.privacyPolicy, lang),
      'terms-conditions': t(UI_TEXT.common.termsConditions, lang),
      disclaimer: t(UI_TEXT.common.disclaimer, lang),
    };

    if (segments.length === 1 && staticRouteMap[first]) {
      return [homeCrumb, { label: staticRouteMap[first] }];
    }

    // 7. Generic fallback for any deeper or unknown nested URL paths
    const trail: BreadcrumbItem[] = [homeCrumb];
    let cumulative = '';
    segments.forEach((seg, idx) => {
      cumulative += `/${seg}`;
      const isLast = idx === segments.length - 1;
      const label = idx === 0 && staticRouteMap[seg] ? staticRouteMap[seg] : humanizeSlug(seg);
      trail.push(isLast ? { label } : { label, href: cumulative });
    });
    return trail;
  }, [path, lang, site.services, site.blog, site.portfolio]);
}

interface BreadcrumbsProps {
  /** Optional explicit trail override; omitted by default to auto-resolve from current URL depth */
  items?: BreadcrumbItem[];
  /** Render light contrast colors for dark-navy hero banners */
  light?: boolean;
  /** Emit Schema.org BreadcrumbList JSON-LD structured data in document.head (defaults to true) */
  emitJsonLd?: boolean;
  className?: string;
}

const JSON_LD_SCRIPT_ID = 'hk-breadcrumb-jsonld';

export function Breadcrumbs({
  items,
  light = false,
  emitJsonLd = true,
  className = 'mb-4',
}: BreadcrumbsProps) {
  const { lang, navigate, path } = useSite();
  const dynamicItems = useDynamicBreadcrumbs();
  const resolvedItems = items && items.length > 0 ? items : dynamicItems;

  useEffect(() => {
    if (!emitJsonLd || typeof document === 'undefined') return;

    if (resolvedItems.length === 0) {
      document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
      return;
    }

    const origin = window.location.origin;
    const cleanCurrentPath = path.split('?')[0].split('#')[0] || '/';
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: resolvedItems.map((item, idx) => {
        const isLast = idx === resolvedItems.length - 1;
        const itemPath = item.href || (isLast ? cleanCurrentPath : '/');
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: item.label,
          item: `${origin}${itemPath.startsWith('/') ? itemPath : `/${itemPath}`}`,
        };
      }),
    };

    let script = document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = JSON_LD_SCRIPT_ID;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(jsonLd);

    return () => {
      document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
    };
  }, [resolvedItems, emitJsonLd, path]);

  if (resolvedItems.length === 0) return null;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate(href);
  };

  return (
    <nav
      aria-label={lang === 'hi' ? 'ब्रेडक्रंब नेविगेशन' : 'Breadcrumb'}
      className={className}
    >
      <ol
        itemScope
        itemType="https://schema.org/BreadcrumbList"
        className={`flex flex-wrap items-center gap-1.5 text-sm font-medium ${
          light ? 'text-[#CBD5E1]' : 'text-[#5B6B82] dark:text-[#CBD5E1]'
        }`}
      >
        {resolvedItems.map((item, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === resolvedItems.length - 1;
          const isClickable = Boolean(item.href) && !isLast;

          return (
            <li
              key={`${item.href || 'current'}-${item.label}-${idx}`}
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
              className="inline-flex items-center gap-1.5 min-w-0"
            >
              {idx > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 ${
                    light ? 'text-[#FF7A00]/85' : 'text-[#FF7A00]'
                  }`}
                />
              )}

              {isClickable ? (
                <a
                  href={item.href}
                  itemProp="item"
                  onClick={(e) => handleLinkClick(e, item.href!)}
                  className={`inline-flex items-center gap-1.5 rounded px-1 py-0.5 -mx-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FF7A00] ${
                    light
                      ? 'text-[#CBD5E1] hover:text-white'
                      : 'text-[#5B6B82] dark:text-[#CBD5E1] hover:text-[#0B1F4D] dark:hover:text-white'
                  }`}
                >
                  {isFirst && item.href === '/' && (
                    <Home className="w-3.5 h-3.5 text-[#FF7A00] shrink-0" aria-hidden="true" />
                  )}
                  <span itemProp="name">{item.label}</span>
                </a>
              ) : (
                <span
                  aria-current="page"
                  itemProp="name"
                  className={`inline-flex items-center gap-1.5 font-semibold truncate max-w-[260px] sm:max-w-md ${
                    light ? 'text-white' : 'text-[#0B1F4D] dark:text-white'
                  }`}
                >
                  {item.label}
                </span>
              )}
              <meta itemProp="position" content={String(idx + 1)} />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
