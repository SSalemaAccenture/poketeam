'use client';

import { SearchX } from 'lucide-react';
import { useState } from 'react';

import { PokedexToolbar } from '@/components/pokemon/PokedexToolbar';
import { PokemonGrid } from '@/components/pokemon/PokemonGrid';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  DEFAULT_FILTERS,
  filterPokedex,
  type PokedexFilters,
} from '@/lib/pokedex-filters';
import type { PokemonSummary } from '@/schemas/pokemon';

/**
 * Interactive part of the Pokédex page. The filters are local state because
 * no other component needs them.
 */
export function PokedexBrowser({ pokedex }: { pokedex: PokemonSummary[] }) {
  const [filters, setFilters] = useState<PokedexFilters>(DEFAULT_FILTERS);
  const results = filterPokedex(pokedex, filters);

  return (
    <div className="space-y-6">
      <PokedexToolbar filters={filters} onChange={setFilters} />

      <p aria-live="polite" className="text-muted-foreground text-sm">
        Showing <strong className="text-foreground">{results.length}</strong> of{' '}
        {pokedex.length} Pokémon
      </p>

      {results.length > 0 ? (
        <PokemonGrid pokemon={results} />
      ) : (
        <EmptyState
          icon={<SearchX />}
          title="No Pokémon found"
          description="No Pokémon match your search. Try another name, number or type."
        >
          <Button
            type="button"
            size="lg"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            Clear filters
          </Button>
        </EmptyState>
      )}
    </div>
  );
}
