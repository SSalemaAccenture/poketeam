'use client';

import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { format } from '@/lib/i18n/format';
import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';

interface TeamMemberCardProps {
  pokemon: PokemonSummary;
  onRemove: (pokemon: PokemonSummary) => void;
}

export function TeamMemberCard({ pokemon, onRemove }: TeamMemberCardProps) {
  const { t, localePath } = useI18n();
  const name = formatPokemonName(pokemon.name);

  return (
    <article className="bg-card border-border relative flex h-full flex-col overflow-hidden rounded-2xl border shadow-xs">
      <div
        className={cn(
          'flex aspect-square items-center justify-center',
          TYPE_STYLES[pokemon.types[0]].tint
        )}
      >
        {pokemon.image ? (
          <Image
            src={pokemon.image}
            alt={format(t.pokemon.artworkAlt, { name })}
            width={140}
            height={140}
            sizes="140px"
            className="size-3/4 object-contain drop-shadow-md"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-muted-foreground text-xs font-semibold">
          {formatPokedexNumber(pokemon.id)}
        </p>
        <h3 className="leading-tight font-semibold">
          <Link
            href={localePath(`/pokemon/${pokemon.id}`)}
            className="hover:text-primary hover:underline"
          >
            {name}
          </Link>
        </h3>
        <ul className="flex flex-wrap gap-1" aria-label={t.pokemon.typesLabel}>
          {pokemon.types.map((type) => (
            <li key={type}>
              <TypeBadge type={type} />
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={() => onRemove(pokemon)}
        aria-label={format(t.team.removeNamed, { name })}
        title={format(t.team.removeNamed, { name })}
        className="bg-card text-muted-foreground ring-border hover:text-destructive focus-visible:outline-ring absolute top-2 right-2 flex size-8 items-center justify-center rounded-full shadow ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </article>
  );
}
