import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { I18nProvider } from '@/components/i18n/I18nProvider';
import type { Locale } from '@/lib/i18n/config';
import en from '@/lib/i18n/dictionaries/en.json';
import fr from '@/lib/i18n/dictionaries/fr.json';

const DICTIONARIES = { en, fr };

interface I18nRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  /** English by default, like most tests. */
  locale?: Locale;
}

/** Renders a component inside the provider the `[lang]` layout adds in the app. */
function renderWithI18n(
  ui: ReactElement,
  { locale = 'en', ...options }: I18nRenderOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <I18nProvider locale={locale} dictionary={DICTIONARIES[locale]}>
        {children}
      </I18nProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react';
export { renderWithI18n as render };
