import type { PokemonType } from '@/schemas/pokemon';

interface TypeStyle {
  /** Soft background behind Pokémon artwork. */
  tint: string;
  /** Tinted surface and outline used by type badges. */
  soft: string;
}

// Colours match the official type icons (see type-icon-data.ts).
// Tailwind only generates classes it can find as complete strings,
// so every class is written out in full.
export const TYPE_STYLES: Record<PokemonType, TypeStyle> = {
  normal: {
    tint: 'bg-[#828282]/12',
    soft: 'bg-[#828282]/10 ring-[#828282]/30',
  },
  fire: { tint: 'bg-[#e4613e]/12', soft: 'bg-[#e4613e]/10 ring-[#e4613e]/30' },
  water: { tint: 'bg-[#3099e1]/12', soft: 'bg-[#3099e1]/10 ring-[#3099e1]/30' },
  electric: {
    tint: 'bg-[#dfbc28]/15',
    soft: 'bg-[#dfbc28]/12 ring-[#dfbc28]/40',
  },
  grass: { tint: 'bg-[#439837]/12', soft: 'bg-[#439837]/10 ring-[#439837]/30' },
  ice: { tint: 'bg-[#47c8c8]/15', soft: 'bg-[#47c8c8]/12 ring-[#47c8c8]/40' },
  fighting: {
    tint: 'bg-[#e49021]/12',
    soft: 'bg-[#e49021]/10 ring-[#e49021]/30',
  },
  poison: {
    tint: 'bg-[#9354cb]/12',
    soft: 'bg-[#9354cb]/10 ring-[#9354cb]/30',
  },
  ground: {
    tint: 'bg-[#a4733c]/12',
    soft: 'bg-[#a4733c]/10 ring-[#a4733c]/30',
  },
  flying: {
    tint: 'bg-[#74aad0]/15',
    soft: 'bg-[#74aad0]/12 ring-[#74aad0]/40',
  },
  psychic: {
    tint: 'bg-[#e96c8c]/12',
    soft: 'bg-[#e96c8c]/10 ring-[#e96c8c]/30',
  },
  bug: { tint: 'bg-[#9f9f28]/12', soft: 'bg-[#9f9f28]/10 ring-[#9f9f28]/30' },
  rock: { tint: 'bg-[#a9a481]/15', soft: 'bg-[#a9a481]/12 ring-[#a9a481]/40' },
  ghost: { tint: 'bg-[#6f4570]/12', soft: 'bg-[#6f4570]/10 ring-[#6f4570]/30' },
  dragon: {
    tint: 'bg-[#576fbc]/12',
    soft: 'bg-[#576fbc]/10 ring-[#576fbc]/30',
  },
  dark: { tint: 'bg-[#4f4747]/12', soft: 'bg-[#4f4747]/10 ring-[#4f4747]/30' },
  steel: { tint: 'bg-[#74b0cb]/15', soft: 'bg-[#74b0cb]/12 ring-[#74b0cb]/40' },
  fairy: { tint: 'bg-[#e18ce1]/15', soft: 'bg-[#e18ce1]/12 ring-[#e18ce1]/40' },
};
