import { describe, expect, it } from 'vitest';

import type { Locale } from '@/lib/i18n/config';
import { DEFAULT_FILTERS, filterPokedex } from '@/lib/pokedex-filters';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

function namesFor(
  filters: Partial<typeof DEFAULT_FILTERS>,
  locale: Locale = 'en'
): string[] {
  return filterPokedex(
    pokemonSummaries,
    { ...DEFAULT_FILTERS, ...filters },
    locale
  ).map((pokemon) => pokemon.names[locale]);
}

describe('filterPokedex', () => {
  it('returns every Pokémon by Pokédex number with the default filters', () => {
    expect(namesFor({})).toEqual([
      'Bulbasaur',
      'Charmander',
      'Pikachu',
      'Mr. Mime',
    ]);
  });

  it('searches by name, ignoring case and surrounding spaces', () => {
    expect(namesFor({ query: '  CHAR ' })).toEqual(['Charmander']);
    expect(namesFor({ query: 'mr. m' })).toEqual(['Mr. Mime']);
  });

  it('searches the names of every language', () => {
    expect(namesFor({ query: 'salam' })).toEqual(['Charmander']);
    expect(namesFor({ query: 'charm' }, 'fr')).toEqual(['Salamèche']);
  });

  it.each(['25', '#025'])('searches by Pokédex number "%s"', (query) => {
    expect(namesFor({ query })).toEqual(['Pikachu']);
  });

  it('filters by type, including secondary types', () => {
    expect(namesFor({ type: 'poison' })).toEqual(['Bulbasaur']);
  });

  it('sorts by name in both directions', () => {
    expect(namesFor({ sort: 'name-asc' })).toEqual([
      'Bulbasaur',
      'Charmander',
      'Mr. Mime',
      'Pikachu',
    ]);
    expect(namesFor({ sort: 'name-desc' })).toEqual([
      'Pikachu',
      'Mr. Mime',
      'Charmander',
      'Bulbasaur',
    ]);
  });

  it('sorts by the names of the current language', () => {
    expect(namesFor({ sort: 'name-asc' }, 'fr')).toEqual([
      'Bulbizarre',
      'M. Mime',
      'Pikachu',
      'Salamèche',
    ]);
  });
});
