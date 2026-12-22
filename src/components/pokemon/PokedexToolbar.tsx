import { ChevronDown, Search } from 'lucide-react';

import { TypeIcon } from '@/components/pokemon/TypeIcon';
import {
  type PokedexFilters,
  SORT_OPTIONS,
  type PokedexSort,
} from '@/lib/pokedex-filters';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import { POKEMON_TYPES, type PokemonType } from '@/schemas/pokemon';

interface PokedexToolbarProps {
  filters: PokedexFilters;
  onChange: (filters: PokedexFilters) => void;
}

const FIELD_CLASSES =
  'h-11 w-full rounded-full border border-input bg-card px-4 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30';

const CHIP_CLASSES =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function PokedexToolbar({ filters, onChange }: PokedexToolbarProps) {
  function selectType(type: PokemonType | 'all') {
    onChange({ ...filters, type });
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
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

        <div className="relative sm:w-48">
          <label htmlFor="pokedex-sort" className="sr-only">
            Sort by
          </label>
          {/* The native arrow can't be padded, so it is replaced by an icon. */}
          <select
            id="pokedex-sort"
            value={filters.sort}
            onChange={(event) =>
              onChange({ ...filters, sort: event.target.value as PokedexSort })
            }
            className={`${FIELD_CLASSES} cursor-pointer appearance-none pr-10`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter by type"
        className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        <button
          type="button"
          aria-pressed={filters.type === 'all'}
          onClick={() => selectType('all')}
          className={cn(
            CHIP_CLASSES,
            'px-3',
            filters.type === 'all'
              ? 'bg-foreground text-background ring-foreground'
              : 'bg-card text-foreground ring-border hover:ring-foreground/40'
          )}
        >
          All types
        </button>
        {POKEMON_TYPES.map((type) => {
          const isSelected = filters.type === type;

          return (
            <button
              key={type}
              type="button"
              aria-pressed={isSelected}
              // Clicking the selected type again shows every type.
              onClick={() => selectType(isSelected ? 'all' : type)}
              className={cn(
                CHIP_CLASSES,
                'pr-3 pl-1',
                isSelected
                  ? cn(
                      TYPE_STYLES[type].soft,
                      'text-foreground ring-foreground/70 ring-2'
                    )
                  : 'bg-card text-foreground ring-border hover:ring-foreground/40'
              )}
            >
              <TypeIcon type={type} className="size-5" />
              {capitalize(type)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
