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

  it('searches by name, ignoring case and surrounding spaces', () => {
    expect(namesFor({ query: '  CHAR ' })).toEqual(['charmander']);
  });

  it('searches by display name', () => {
    expect(namesFor({ query: 'mr. m' })).toEqual(['mr-mime']);
  });

  it.each(['25', '025', '#025'])('searches by Pokédex number "%s"', (query) => {
    expect(namesFor({ query })).toEqual(['pikachu']);
  });

  it('filters by type, including secondary types', () => {
    expect(namesFor({ type: 'poison' })).toEqual(['bulbasaur']);
  });

  it('combines search and type filter', () => {
    expect(namesFor({ query: 'pika', type: 'fire' })).toEqual([]);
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

  it('does not mutate the original list', () => {
    const original = [...pokemonSummaries];

    filterPokedex(pokemonSummaries, { ...DEFAULT_FILTERS, sort: 'name-desc' });

    expect(pokemonSummaries).toEqual(original);
  });
});
