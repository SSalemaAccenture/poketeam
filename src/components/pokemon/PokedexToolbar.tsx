'use client';

import { ChevronDown, Search } from 'lucide-react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeFilter } from '@/components/pokemon/TypeFilter';
import {
  type PokedexFilters,
  type PokedexSort,
  SORT_ORDERS,
} from '@/lib/pokedex-filters';

interface PokedexToolbarProps {
  filters: PokedexFilters;
  onChange: (filters: PokedexFilters) => void;
}

const FIELD_CLASSES =
  'h-11 w-full rounded-full border border-input bg-card px-4 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30';

export function PokedexToolbar({ filters, onChange }: PokedexToolbarProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <label htmlFor="pokedex-search" className="sr-only">
            {t.pokedex.searchLabel}
          </label>
          <Search
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2"
          />
          <input
            id="pokedex-search"
            type="search"
            placeholder={t.pokedex.searchPlaceholder}
            value={filters.query}
            onChange={(event) =>
              onChange({ ...filters, query: event.target.value })
            }
            className={`${FIELD_CLASSES} pl-10`}
          />
        </div>

        <div className="relative sm:w-48">
          <label htmlFor="pokedex-sort" className="sr-only">
            {t.pokedex.sortLabel}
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
            {SORT_ORDERS.map((order) => (
              <option key={order} value={order}>
                {t.pokedex.sort[order]}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2"
          />
        </div>
      </div>

      <TypeFilter
        value={filters.type}
        onChange={(type) => onChange({ ...filters, type })}
      />
    </div>
  );
}
