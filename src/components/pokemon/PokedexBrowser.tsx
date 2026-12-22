'use client';

import { SearchX } from 'lucide-react';
import { useState } from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { PokedexToolbar } from '@/components/pokemon/PokedexToolbar';
import { PokemonGrid } from '@/components/pokemon/PokemonGrid';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  DEFAULT_FILTERS,
  filterPokedex,
  type PokedexFilters,
} from '@/lib/pokedex-filters';
import { formatNodes, pluralForm } from '@/lib/i18n/format';
import type { PokemonSummary } from '@/schemas/pokemon';

/**
 * Interactive part of the Pokédex page. The filters are local state because
 * no other component needs them.
 */
export function PokedexBrowser({ pokedex }: { pokedex: PokemonSummary[] }) {
  const { t, locale } = useI18n();
  const [filters, setFilters] = useState<PokedexFilters>(DEFAULT_FILTERS);
  const results = filterPokedex(pokedex, filters, locale);

  return (
    <div className="space-y-6">
      <PokedexToolbar filters={filters} onChange={setFilters} />

      <p aria-live="polite" className="text-muted-foreground text-sm">
        {formatNodes(pluralForm(locale, results.length, t.pokedex.results), {
          shown: <strong className="text-foreground">{results.length}</strong>,
          total: pokedex.length,
        })}
      </p>

      {results.length > 0 ? (
        <PokemonGrid pokemon={results} />
      ) : (
        <EmptyState
          icon={<SearchX />}
          title={t.pokedex.noResultsTitle}
          description={t.pokedex.noResultsDescription}
        >
          <Button
            type="button"
            size="lg"
            onClick={() => setFilters(DEFAULT_FILTERS)}
          >
            {t.pokedex.clearFilters}
          </Button>
        </EmptyState>
      )}
    </div>
  );
}
