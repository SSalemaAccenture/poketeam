import type {
  Pokemon,
  PokemonSpecies,
  PokemonSummary,
} from '@/schemas/pokemon';

export function toPokemonSummary(
  pokemon: Pokemon,
  species: PokemonSpecies
): PokemonSummary {
  return {
    id: pokemon.id,
    names: species.names,
    types: pokemon.types,
    image: pokemon.image,
  };
}

/** Turns an API slug such as `swift-swim` into a readable name (`Swift Swim`). */
export function formatSlug(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** Formats a Pokédex number the way the games do: `25` → `#025`. */
export function formatPokedexNumber(id: number): string {
  return `#${String(id).padStart(3, '0')}`;
}
