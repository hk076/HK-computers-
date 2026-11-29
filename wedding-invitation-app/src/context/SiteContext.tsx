import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Language } from '../types/cms.ts';

interface SiteContextValue {
  path: string;
  search: string;
  lang: Language;
  setLang: (lang: Language) => void;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
  adminToken: string | null;
  adminUsername: string | null;
  setAdminSession: (token: string, username: string) => void;
  clearAdminSession: () => void;
}

const LANG_STORAGE_KEY = 'hk_wedding_studio_lang_v1';
const ADMIN_TOKEN_KEY = 'hk_wedding_admin_token_v1';
const ADMIN_USER_KEY = 'hk_wedding_admin_user_v1';

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [search, setSearch] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.search || '' : ''
  );
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [adminUsername, setAdminUsername] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ADMIN_USER_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const handlePop = () => {
      setPath(window.location.pathname || '/');
      setSearch(window.location.search || '');
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    if (!to) return;
    if (/^https?:\/\//i.test(to)) {
      window.location.href = to;
      return;
    }
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const [nextPath, nextQuery] = normalized.split('?');
    const fullUrl = nextQuery ? `${nextPath}?${nextQuery}` : nextPath;

    if (opts?.replace) {
      window.history.replaceState({}, '', fullUrl);
    } else {
      window.history.pushState({}, '', fullUrl);
    }
    setPath(nextPath || '/');
    setSearch(nextQuery ? `?${nextQuery}` : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setAdminSession = useCallback((token: string, username: string) => {
    setAdminToken(token);
    setAdminUsername(username);
    try {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
      window.localStorage.setItem(ADMIN_USER_KEY, username);
    } catch {
      // ignore storage errors
    }
  }, []);

  const clearAdminSession = useCallback(() => {
    setAdminToken(null);
    setAdminUsername(null);
    try {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.localStorage.removeItem(ADMIN_USER_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <SiteContext.Provider
      value={{
        path,
        search,
        lang,
        setLang,
        navigate,
        adminToken,
        adminUsername,
        setAdminSession,
        clearAdminSession,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
