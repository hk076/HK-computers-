import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { WeddingCustomerUser } from '../types/wedding.ts';

interface WeddingAuthContextValue {
  token: string | null;
  customer: WeddingCustomerUser | null;
  setSession: (token: string, customer: WeddingCustomerUser) => void;
  clearSession: () => void;
  customerFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const WeddingAuthContext = createContext<WeddingAuthContextValue | null>(null);

/**
 * Holds customer Bearer token strictly in React memory (never localStorage/sessionStorage).
 */
export function WeddingAuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<WeddingCustomerUser | null>(null);

  const setSession = useCallback((nextToken: string, nextUser: WeddingCustomerUser) => {
    setToken(nextToken);
    setCustomer(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setCustomer(null);
  }, []);

  const customerFetch = useCallback(
    (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
        headers.set('Content-Type', 'application/json');
      }
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  const contextValue = useMemo(
    () => ({ token, customer, setSession, clearSession, customerFetch }),
    [token, customer, setSession, clearSession, customerFetch]
  );

  return (
    <WeddingAuthContext.Provider value={contextValue}>
      {children}
    </WeddingAuthContext.Provider>
  );
}

export function useWeddingAuth() {
  const ctx = useContext(WeddingAuthContext);
  if (!ctx) {
    throw new Error('useWeddingAuth must be used inside WeddingAuthProvider');
  }
  return ctx;
}
