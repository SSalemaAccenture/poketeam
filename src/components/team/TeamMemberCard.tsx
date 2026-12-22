import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';

interface TeamMemberCardProps {
  pokemon: PokemonSummary;
  onRemove: (pokemon: PokemonSummary) => void;
}

export function TeamMemberCard({ pokemon, onRemove }: TeamMemberCardProps) {
  const { localePath } = useI18n();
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
            alt={`Official artwork of ${name}`}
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
        <ul className="flex flex-wrap gap-1" aria-label="Types">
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
        aria-label={`Remove ${name} from team`}
        title={`Remove ${name} from team`}
        className="bg-card text-muted-foreground ring-border hover:text-destructive focus-visible:outline-ring absolute top-2 right-2 flex size-8 items-center justify-center rounded-full shadow ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </article>
  );
}
