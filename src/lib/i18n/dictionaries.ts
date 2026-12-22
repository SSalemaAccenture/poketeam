import 'server-only';

import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';

// Each dictionary is a separate chunk, loaded only for the requested language.
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () =>
    import('@/lib/i18n/dictionaries/en.json').then((module) => module.default),
  fr: () =>
    import('@/lib/i18n/dictionaries/fr.json').then(
      (module) => module.default satisfies Dictionary
    ),
};

export function loadDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
