import { describe, expect, it } from 'vitest';

import { getPathLocale, localizePath, stripLocale } from '@/lib/i18n/paths';

describe('i18n paths', () => {
  it('reads the language at the start of a path only', () => {
    expect(getPathLocale('/fr/pokemon')).toBe('fr');
    expect(getPathLocale('/en')).toBe('en');
    expect(getPathLocale('/pokemon/fr')).toBeNull();
    expect(getPathLocale('/french')).toBeNull();
  });

  it('removes the language from a path', () => {
    expect(stripLocale('/fr/pokemon/25')).toBe('/pokemon/25');
    expect(stripLocale('/fr')).toBe('/');
    expect(stripLocale('/team')).toBe('/team');
  });

  it('puts a path in a language, replacing the current one', () => {
    expect(localizePath('fr', '/pokemon')).toBe('/fr/pokemon');
    expect(localizePath('fr', '/')).toBe('/fr');
    expect(localizePath('en', '/fr/team')).toBe('/en/team');
  });
});
