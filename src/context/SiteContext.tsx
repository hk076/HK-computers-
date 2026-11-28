import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createInitialDatabase } from '../data/seedData.ts';
import type {
  BlogPost,
  FaqItem,
  FounderProfile,
  Lang,
  ManagedPage,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/cms.ts';

export interface PublicSiteData {
  settings: SiteSettings;
  founder: FounderProfile;
  pages: ManagedPage[];
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  blog: BlogPost[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
}

export type ThemeMode = 'light' | 'dark';

interface SiteContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  path: string;
  search: string;
  navigate: (to: string) => void;
  site: PublicSiteData;
  loading: boolean;
  refreshSite: () => Promise<void>;
  adminToken: string | null;
  adminUsername: string | null;
  setAdminSession: (token: string | null, username: string | null) => void;
  logoutAdmin: () => Promise<void>;
}

const initialDb = createInitialDatabase();
const FALLBACK_SITE: PublicSiteData = {
  settings: initialDb.settings,
  founder: initialDb.founder,
  pages: initialDb.pages,
  services: initialDb.services,
  portfolio: initialDb.portfolio,
  blog: initialDb.blog,
  faqs: initialDb.faqs,
  testimonials: initialDb.testimonials,
};

const ADMIN_TOKEN_KEY = 'hkc_admin_token';
const ADMIN_USER_KEY = 'hkc_admin_user';
const THEME_STORAGE_KEY = 'hk_theme_v1';

const SiteContext = createContext<SiteContextValue | null>(null);

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#071124' : '#0B1F4D');
  }
}

function detectDevice(): 'desktop' | 'mobile' | 'tablet' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 768) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function readSessionValue(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [search, setSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search || '' : ''
  );
  const [site, setSite] = useState<PublicSiteData>(FALLBACK_SITE);
  const [loading, setLoading] = useState<boolean>(true);
  const [adminToken, setAdminToken] = useState<string | null>(() => readSessionValue(ADMIN_TOKEN_KEY));
  const [adminUsername, setAdminUsername] = useState<string | null>(() => readSessionValue(ADMIN_USER_KEY));

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'hi' : 'en');
  }, [lang, setLang]);

  const refreshSite = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site');
      if (res.ok) {
        const data = (await res.json()) as PublicSiteData;
        if (data && data.settings) {
          setSite(data);
        }
      }
    } catch {
      // Keep fallback data smoothly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDocument(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname || '/');
      setSearch(window.location.search || '');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Track real non-admin page views
  useEffect(() => {
    if (!path || path.startsWith('/admin')) return;
    fetch('/api/public/analytics/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path,
        device: detectDevice(),
        referrer: document.referrer || 'Direct',
        lang,
      }),
    }).catch(() => {
      // Non-blocking analytics
    });
  }, [path, lang]);

  const navigate = useCallback((to: string) => {
    if (!to) return;
    if (to.startsWith('http://') || to.startsWith('https://') || to.startsWith('tel:') || to.startsWith('mailto:')) {
      window.location.href = to;
      return;
    }
    const raw = to.startsWith('/') ? to : `/${to}`;
    const url = new URL(raw, window.location.origin);
    const fullTarget = `${url.pathname}${url.search}${url.hash}`;
    const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (fullTarget !== currentFull) {
      window.history.pushState({}, '', fullTarget);
    }
    setPath(url.pathname || '/');
    setSearch(url.search || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setAdminSession = useCallback((token: string | null, username: string | null) => {
    setAdminToken(token);
    setAdminUsername(username);
    try {
      if (token) {
        window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
        if (username) window.sessionStorage.setItem(ADMIN_USER_KEY, username);
      } else {
        window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        window.sessionStorage.removeItem(ADMIN_USER_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    if (adminToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminSession(null, null);
  }, [adminToken, setAdminSession]);

  return (
    <SiteContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        setTheme,
        toggleTheme,
        path,
        search,
        navigate,
        site,
        loading,
        refreshSite,
        adminToken,
        adminUsername,
        setAdminSession,
        logoutAdmin,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
