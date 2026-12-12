'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  STORAGE_KEY,
  type Locale,
  getDictionary,
  getInitialLocale,
  resolveTranslation,
} from '@/i18n';
import { useAuthStore } from '@/stores/auth-store';

interface TranslationContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (path: string) => string;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  const userLanguage = useAuthStore((state) => state.user?.language);

  useEffect(() => {
    const savedLocale = window.localStorage.getItem(STORAGE_KEY);
    const nextLocale = getInitialLocale(savedLocale ?? undefined);
    setLocaleState(nextLocale);
    document.documentElement.lang = nextLocale;
  }, []);

  useEffect(() => {
    if (!userLanguage) {
      return;
    }

    const nextLocale = getInitialLocale(userLanguage);
    setLocaleState(nextLocale);
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
    document.documentElement.lang = nextLocale;
  }, [userLanguage]);

  const setLocale = (nextLocale: Locale) => {
    setLocaleState(nextLocale);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
      document.documentElement.lang = nextLocale;
    }
  };

  const value = useMemo<TranslationContextValue>(() => ({
    locale,
    setLocale,
    t: (path: string) => resolveTranslation(locale, path),
  }), [locale]);

  return (
    <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);

  if (!context) {
    throw new Error('useTranslation must be used inside I18nProvider');
  }

  return context;
}
