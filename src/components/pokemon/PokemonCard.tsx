'use client';

import Image from 'next/image';
import Link from 'next/link';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { AddToTeamButton } from '@/components/team/AddToTeamButton';
import { format } from '@/lib/i18n/format';
import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';

interface PokemonCardProps {
  pokemon: PokemonSummary;
  /** Load the artwork immediately for cards visible above the fold. */
  eager?: boolean;
}

export function PokemonCard({ pokemon, eager = false }: PokemonCardProps) {
  const { t, localePath } = useI18n();
  const name = formatPokemonName(pokemon.name);

  return (
    // The name link is stretched over the whole card, so the card stays a single tab stop.
    <article className="group bg-card border-border has-[a:focus-visible]:ring-ring relative flex h-full flex-col overflow-hidden rounded-2xl border shadow-xs transition hover:-translate-y-0.5 hover:shadow-md has-[a:focus-visible]:ring-2">
      <div
        className={cn(
          'relative flex aspect-square items-center justify-center',
          TYPE_STYLES[pokemon.types[0]].tint
        )}
      >
        <span className="font-heading text-foreground/60 absolute top-3 left-4 text-sm font-semibold">
          {formatPokedexNumber(pokemon.id)}
        </span>
        {pokemon.image ? (
          <Image
            src={pokemon.image}
            alt={format(t.pokemon.artworkAlt, { name })}
            width={160}
            height={160}
            sizes="160px"
            loading={eager ? 'eager' : 'lazy'}
            className="size-3/4 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-heading text-foreground/30 text-5xl"
          >
            ?
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="text-lg leading-tight font-semibold">
          <Link
            href={localePath(`/pokemon/${pokemon.id}`)}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h2>
        <ul
          className="flex flex-wrap gap-1.5"
          aria-label={t.pokemon.typesLabel}
        >
          {pokemon.types.map((type) => (
            <li key={type}>
              <TypeBadge type={type} />
            </li>
          ))}
        </ul>
      </div>
      {/* Sits above the stretched link so it stays clickable. */}
      <div className="absolute top-2.5 right-2.5 z-10">
        <AddToTeamButton pokemon={pokemon} variant="compact" />
      </div>
    </article>
  );
}
