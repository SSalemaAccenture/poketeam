import Image from 'next/image';

import { formatPokemonName } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';

const SIZES = {
  sm: { box: 'size-8', pixels: 32 },
  md: { box: 'size-11', pixels: 44 },
  lg: { box: 'size-16', pixels: 64 },
};

interface PokemonAvatarProps {
  pokemon: PokemonSummary;
  size?: keyof typeof SIZES;
  /** Set to false when the name is already written next to the avatar. */
  labelled?: boolean;
  className?: string;
}

/** Small round artwork, tinted with the Pokémon's main type. */
export function PokemonAvatar({
  pokemon,
  size = 'md',
  labelled = true,
  className,
}: PokemonAvatarProps) {
  const { box, pixels } = SIZES[size];
  const name = formatPokemonName(pokemon.name);

  return (
    <span
      className={cn(
        'ring-card inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2',
        TYPE_STYLES[pokemon.types[0]].tint,
        box,
        className
      )}
      title={labelled ? name : undefined}
    >
      {pokemon.image ? (
        <Image
          src={pokemon.image}
          alt={labelled ? name : ''}
          width={pixels}
          height={pixels}
          className="size-full object-contain p-0.5"
        />
      ) : null}
    </span>
  );
}
