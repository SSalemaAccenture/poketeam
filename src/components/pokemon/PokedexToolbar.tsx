import { Search } from 'lucide-react';

import {
  type PokedexFilters,
  SORT_OPTIONS,
  type PokedexSort,
} from '@/lib/pokedex-filters';
import { POKEMON_TYPES, type PokemonType } from '@/schemas/pokemon';

interface PokedexToolbarProps {
  filters: PokedexFilters;
  onChange: (filters: PokedexFilters) => void;
}

const FIELD_CLASSES =
  'h-11 w-full rounded-full border border-input bg-card px-4 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30';

export function PokedexToolbar({ filters, onChange }: PokedexToolbarProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
      <div className="relative">
        <label htmlFor="pokedex-search" className="sr-only">
          Search by name or number
        </label>
        <Search
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
        />
        <input
          id="pokedex-search"
          type="search"
          placeholder="Search by name or number…"
          value={filters.query}
          onChange={(event) =>
            onChange({ ...filters, query: event.target.value })
          }
          className={`${FIELD_CLASSES} pl-10`}
        />
      </div>

      <div>
        <label htmlFor="pokedex-type" className="sr-only">
          Filter by type
        </label>
        <select
          id="pokedex-type"
          value={filters.type}
          onChange={(event) =>
            onChange({
              ...filters,
              type: event.target.value as PokemonType | 'all',
            })
          }
          className={`${FIELD_CLASSES} sm:w-40`}
        >
          <option value="all">All types</option>
          {POKEMON_TYPES.map((type) => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="pokedex-sort" className="sr-only">
          Sort by
        </label>
        <select
          id="pokedex-sort"
          value={filters.sort}
          onChange={(event) =>
            onChange({ ...filters, sort: event.target.value as PokedexSort })
          }
          className={`${FIELD_CLASSES} sm:w-48`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
