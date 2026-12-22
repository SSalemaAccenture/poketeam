import { notFound } from 'next/navigation';
import { lang } from 'next/root-params';

import { hasLocale, type Locale } from '@/lib/i18n/config';
import { loadDictionary } from '@/lib/i18n/dictionaries';
import type { Dictionary } from '@/lib/i18n/types';

/**
 * Language of the current page, read from the `[lang]` root segment, so
 * Server Components don't need it passed down as a prop.
 */
export async function getLocale(): Promise<Locale> {
  const locale = await lang();
  if (!hasLocale(locale)) {
    notFound();
  }
  return locale;
}

/** Translations of the current page's language (Server Components only). */
export async function getDictionary(): Promise<Dictionary> {
  return loadDictionary(await getLocale());
}
