import { formatPokemonName } from '@/lib/pokemon';
import type { PokemonSummary, PokemonType } from '@/schemas/pokemon';

export const SORT_OPTIONS = [
  { value: 'number', label: 'Pokédex number' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
] as const;

export type PokedexSort = (typeof SORT_OPTIONS)[number]['value'];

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

  return formatPokemonName(pokemon.name).toLowerCase().includes(query);
}

/** Returns the Pokémon matching the search, type filter and sort order. */
export function filterPokedex(
  pokedex: PokemonSummary[],
  filters: PokedexFilters
): PokemonSummary[] {
  const query = filters.query.trim().toLowerCase();

  const results = pokedex.filter(
    (pokemon) =>
      matchesQuery(pokemon, query) &&
      (filters.type === 'all' || pokemon.types.includes(filters.type))
  );

  return results.sort((a, b) => {
    if (filters.sort === 'name-asc') {
      return a.name.localeCompare(b.name);
    }
    if (filters.sort === 'name-desc') {
      return b.name.localeCompare(a.name);
    }
    return a.id - b.id;
  });
}
