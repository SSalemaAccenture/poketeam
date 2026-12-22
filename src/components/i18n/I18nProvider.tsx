'use client';

import { createContext, type ReactNode, use, useMemo } from 'react';

import type { Locale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/paths';
import type { Dictionary } from '@/lib/i18n/types';

interface I18nContextValue {
  locale: Locale;
  /** The translations of the current language. */
  t: Dictionary;
  /** Puts an app path in the current language: `/team` → `/fr/team`. */
  localePath: (path: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  locale: Locale;
  dictionary: Dictionary;
  children: ReactNode;
}

/**
 * Gives Client Components the language and translations loaded by the
 * `[lang]` layout on the server. Server Components use `getDictionary()` instead.
 */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: I18nProviderProps) {
  const value = useMemo(
    () => ({
      locale,
      t: dictionary,
      localePath: (path: string) => localizePath(locale, path),
    }),
    [locale, dictionary]
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18nContextValue {
  const context = use(I18nContext);
  if (!context) {
    throw new Error('useI18n() must be used inside <I18nProvider>');
  }
  return context;
}
