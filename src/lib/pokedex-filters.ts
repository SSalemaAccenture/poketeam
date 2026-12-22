import type { Locale } from '@/lib/i18n/config';
import type { PokemonSummary, PokemonType } from '@/schemas/pokemon';

export const SORT_ORDERS = ['number', 'name-asc', 'name-desc'] as const;

export type PokedexSort = (typeof SORT_ORDERS)[number];

export interface PokedexFilters {
  query: string;
  type: PokemonType | 'all';
  sort: PokedexSort;
}

export const DEFAULT_FILTERS: PokedexFilters = {
  query: '',
  type: 'all',
  sort: 'number',
};

function matchesQuery(pokemon: PokemonSummary, query: string): boolean {
  if (query === '') {
    return true;
  }

  // "25", "025" and "#025" all find Pikachu.
  const number = query.replace(/^#?0*/, '');
  if (/^\d+$/.test(number)) {
    return String(pokemon.id) === number;
  }

  // Every language is searched: "Bulbizarre" and "Bulbasaur" both find #1.
  return Object.values(pokemon.names).some((name) =>
    name.toLowerCase().includes(query)
  );
}

/** Returns the Pokémon matching the search, type filter and sort order (by name in `locale`). */
export function filterPokedex(
  pokedex: PokemonSummary[],
  filters: PokedexFilters,
  locale: Locale
): PokemonSummary[] {
  const query = filters.query.trim().toLowerCase();

  const results = pokedex.filter(
    (pokemon) =>
      matchesQuery(pokemon, query) &&
      (filters.type === 'all' || pokemon.types.includes(filters.type))
  );

  const byName = (a: PokemonSummary, b: PokemonSummary) =>
    a.names[locale].localeCompare(b.names[locale], locale);

  return results.sort((a, b) => {
    if (filters.sort === 'name-asc') {
      return byName(a, b);
    }
    if (filters.sort === 'name-desc') {
      return byName(b, a);
    }
    return a.id - b.id;
  });
}
