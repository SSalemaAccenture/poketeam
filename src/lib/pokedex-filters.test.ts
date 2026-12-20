import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTERS, filterPokedex } from '@/lib/pokedex-filters';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

function namesFor(filters: Partial<typeof DEFAULT_FILTERS>): string[] {
  return filterPokedex(pokemonSummaries, {
    ...DEFAULT_FILTERS,
    ...filters,
  }).map((pokemon) => pokemon.name);
}

describe('filterPokedex', () => {
  it('returns every Pokémon by Pokédex number with the default filters', () => {
    expect(namesFor({})).toEqual([
      'bulbasaur',
      'charmander',
      'pikachu',
      'mr-mime',
    ]);
  });

  it('searches by name or display name, ignoring case and surrounding spaces', () => {
    expect(namesFor({ query: '  CHAR ' })).toEqual(['charmander']);
    expect(namesFor({ query: 'mr. m' })).toEqual(['mr-mime']);
  });

  it.each(['25', '#025'])('searches by Pokédex number "%s"', (query) => {
    expect(namesFor({ query })).toEqual(['pikachu']);
  });

  it('filters by type, including secondary types', () => {
    expect(namesFor({ type: 'poison' })).toEqual(['bulbasaur']);
  });

  it('sorts by name in both directions', () => {
    expect(namesFor({ sort: 'name-asc' })).toEqual([
      'bulbasaur',
      'charmander',
      'mr-mime',
      'pikachu',
    ]);
    expect(namesFor({ sort: 'name-desc' })).toEqual([
      'pikachu',
      'mr-mime',
      'charmander',
      'bulbasaur',
    ]);
  });
});
