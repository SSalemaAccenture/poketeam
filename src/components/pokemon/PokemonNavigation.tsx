import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { localizePath } from '@/lib/i18n/paths';
import { getDictionary, getLocale } from '@/lib/i18n/server';
import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';
import type { PokemonSummary } from '@/schemas/pokemon';

interface PokemonNavigationProps {
  previous: PokemonSummary | null;
  next: PokemonSummary | null;
}

const LINK_CLASSES =
  'group flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm ring-1 ring-border transition hover:ring-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Links to the previous and next Pokémon in the Pokédex. */
export async function PokemonNavigation({
  previous,
  next,
}: PokemonNavigationProps) {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);

  return (
    <nav
      aria-label={t.pokemon.navigationLabel}
      className="flex justify-between gap-4"
    >
      {previous ? (
        <Link
          href={localizePath(locale, `/pokemon/${previous.id}`)}
          className={LINK_CLASSES}
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-5 transition group-hover:-translate-x-1"
          />
          <span>
            <span className="text-muted-foreground block text-xs">
              {t.pokemon.previous} · {formatPokedexNumber(previous.id)}
            </span>
            <span className="font-heading font-semibold">
              {formatPokemonName(previous.name)}
            </span>
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={localizePath(locale, `/pokemon/${next.id}`)}
          className={`${LINK_CLASSES} text-right`}
        >
          <span>
            <span className="text-muted-foreground block text-xs">
              {t.pokemon.next} · {formatPokedexNumber(next.id)}
            </span>
            <span className="font-heading font-semibold">
              {formatPokemonName(next.name)}
            </span>
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-5 transition group-hover:translate-x-1"
          />
        </Link>
      ) : null}
    </nav>
  );
}
