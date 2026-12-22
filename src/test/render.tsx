import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';

import { I18nProvider } from '@/components/i18n/I18nProvider';
import en from '@/lib/i18n/dictionaries/en.json';

function EnglishProvider({ children }: { children: ReactNode }) {
  return (
    <I18nProvider locale="en" dictionary={en}>
      {children}
    </I18nProvider>
  );
}

/** Renders a component in English, inside the provider the `[lang]` layout adds in the app. */
function renderInEnglish(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: EnglishProvider, ...options });
}

export * from '@testing-library/react';
export { renderInEnglish as render };
