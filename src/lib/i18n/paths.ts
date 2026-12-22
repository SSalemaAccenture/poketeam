import { hasLocale, type Locale } from '@/lib/i18n/config';

/** Language at the start of a path: `/fr/pokemon` → `fr`, `/pokemon` → `null`. */
export function getPathLocale(pathname: string): Locale | null {
  const segment = pathname.split('/')[1] ?? '';
  return hasLocale(segment) ? segment : null;
}

/** Removes the language from a path: `/fr/pokemon/25` → `/pokemon/25`, `/fr` → `/`. */
export function stripLocale(pathname: string): string {
  const locale = getPathLocale(pathname);
  return locale ? pathname.slice(locale.length + 1) || '/' : pathname;
}

/** Puts a path in the given language: (`fr`, `/pokemon`) → `/fr/pokemon`, (`fr`, `/`) → `/fr`. */
export function localizePath(locale: Locale, path: string): string {
  const pathWithoutLocale = stripLocale(path);
  return pathWithoutLocale === '/'
    ? `/${locale}`
    : `/${locale}${pathWithoutLocale}`;
}
