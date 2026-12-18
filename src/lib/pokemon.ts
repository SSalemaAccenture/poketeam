import type { Pokemon, PokemonSummary } from '@/schemas/pokemon';

const ARTWORK_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';

// PokéAPI uses URL-friendly slugs; a few names need their real spelling.
const SPECIAL_NAMES: Record<string, string> = {
  'nidoran-f': 'Nidoran ♀',
  'nidoran-m': 'Nidoran ♂',
  'mr-mime': 'Mr. Mime',
  farfetchd: "Farfetch'd",
};

export function toPokemonSummary(pokemon: Pokemon): PokemonSummary {
  return {
    id: pokemon.id,
    name: pokemon.name,
    types: pokemon.types,
    image: pokemon.image,
  };
}

/** Turns an API slug such as `mr-mime` into a display name (`Mr. Mime`). */
export function formatPokemonName(name: string): string {
  return (
    SPECIAL_NAMES[name] ??
    name
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  );
}

/** Formats a Pokédex number the way the games do: `25` → `#025`. */
export function formatPokedexNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}

export function getOfficialArtworkUrl(id: number): string {
  return `${ARTWORK_URL}/${id}.png`;
}
