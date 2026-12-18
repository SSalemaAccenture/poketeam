import type { PokemonType } from '@/schemas/pokemon';

interface TypeStyle {
  /** Solid colour used by type badges. */
  badge: string;
  /** Soft background used behind Pokémon artwork. */
  tint: string;
}

// Tailwind only generates classes it can find as complete strings,
// so every class is written out in full.
export const TYPE_STYLES: Record<PokemonType, TypeStyle> = {
  normal: { badge: 'bg-[#A8A77A] text-zinc-950', tint: 'bg-[#A8A77A]/20' },
  fire: { badge: 'bg-[#EE8130] text-zinc-950', tint: 'bg-[#EE8130]/20' },
  water: { badge: 'bg-[#6390F0] text-zinc-950', tint: 'bg-[#6390F0]/20' },
  electric: { badge: 'bg-[#F7D02C] text-zinc-950', tint: 'bg-[#F7D02C]/25' },
  grass: { badge: 'bg-[#7AC74C] text-zinc-950', tint: 'bg-[#7AC74C]/20' },
  ice: { badge: 'bg-[#96D9D6] text-zinc-950', tint: 'bg-[#96D9D6]/25' },
  fighting: { badge: 'bg-[#C22E28] text-white', tint: 'bg-[#C22E28]/15' },
  poison: { badge: 'bg-[#A33EA1] text-white', tint: 'bg-[#A33EA1]/15' },
  ground: { badge: 'bg-[#E2BF65] text-zinc-950', tint: 'bg-[#E2BF65]/25' },
  flying: { badge: 'bg-[#A98FF3] text-zinc-950', tint: 'bg-[#A98FF3]/20' },
  psychic: { badge: 'bg-[#F95587] text-zinc-950', tint: 'bg-[#F95587]/20' },
  bug: { badge: 'bg-[#A6B91A] text-zinc-950', tint: 'bg-[#A6B91A]/20' },
  rock: { badge: 'bg-[#B6A136] text-zinc-950', tint: 'bg-[#B6A136]/20' },
  ghost: { badge: 'bg-[#735797] text-white', tint: 'bg-[#735797]/15' },
  dragon: { badge: 'bg-[#6F35FC] text-white', tint: 'bg-[#6F35FC]/15' },
  dark: { badge: 'bg-[#705746] text-white', tint: 'bg-[#705746]/15' },
  steel: { badge: 'bg-[#B7B7CE] text-zinc-950', tint: 'bg-[#B7B7CE]/25' },
  fairy: { badge: 'bg-[#D685AD] text-zinc-950', tint: 'bg-[#D685AD]/20' },
};
