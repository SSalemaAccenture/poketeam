'use client';

import { Languages } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { LOCALE_NAMES, LOCALES } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/paths';

const LINK_CLASSES =
  'inline-flex items-center gap-1 rounded-full px-1.5 py-1.5 text-sm font-semibold text-white/85 uppercase transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-2.5';

function LanguageLinks({ query }: { query: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();

  return (
    <nav aria-label={t.language.label}>
      <ul className="flex items-center">
        {LOCALES.filter((other) => other !== locale).map((other) => (
          // The name is written in its own language, so anyone can find theirs.
          <li key={other}>
            <Link
              href={`${localizePath(other, pathname)}${query}`}
              hrefLang={other}
              lang={other}
              title={LOCALE_NAMES[other]}
              className={LINK_CLASSES}
            >
              <Languages aria-hidden="true" className="hidden size-4 lg:block" />
              <span aria-hidden="true">{other}</span>
              <span className="sr-only">{LOCALE_NAMES[other]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function LanguageLinksWithQuery() {
  const searchParams = useSearchParams();
  const query = searchParams.size > 0 ? `?${searchParams.toString()}` : '';
  return <LanguageLinks query={query} />;
}

/**
 * Links to the current page in the other languages, keeping the query string
 * (e.g. `?next=` on the login page).
 */
export function LanguageSwitcher() {
  // useSearchParams needs a Suspense boundary on statically rendered pages.
  return (
    <Suspense fallback={<LanguageLinks query="" />}>
      <LanguageLinksWithQuery />
    </Suspense>
  );
}
