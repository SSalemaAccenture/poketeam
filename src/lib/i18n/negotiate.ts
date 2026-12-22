import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

import {
  DEFAULT_LOCALE,
  hasLocale,
  type Locale,
  LOCALES,
} from '@/lib/i18n/config';

/**
 * Picks the language for a visitor: the one they browsed in last time (cookie),
 * otherwise the best match for their browser languages (`Accept-Language`).
 */
export function getPreferredLocale(
  cookieLocale: string | undefined,
  acceptLanguage: string | null
): Locale {
  if (cookieLocale && hasLocale(cookieLocale)) {
    return cookieLocale;
  }

  const languages = new Negotiator({
    headers: { 'accept-language': acceptLanguage ?? '' },
  }).languages();

  try {
    return match(languages, LOCALES, DEFAULT_LOCALE) as Locale;
  } catch {
    // `match` throws on malformed language tags.
    return DEFAULT_LOCALE;
  }
}
