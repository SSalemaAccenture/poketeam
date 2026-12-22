import type { z } from 'zod';

import { toPokemonSummary } from '@/lib/pokemon';
import {
  AbilityResponseSchema,
  type LocalizedText,
  POKEDEX_SIZE,
  type Pokemon,
  PokemonResponseSchema,
  type PokemonSpecies,
  PokemonSpeciesResponseSchema,
  type PokemonSummary,
} from '@/schemas/pokemon';

const POKE_API_URL = 'https://pokeapi.co/api/v2';

/**
 * Fetches a PokéAPI resource and validates it with the given Zod schema.
 * Returns `null` when the resource does not exist (HTTP 404).
 */
async function fetchFromPokeApi<Schema extends z.ZodType>(
  path: string,
  schema: Schema
): Promise<z.output<Schema> | null> {
  // Pokémon data never changes, so responses can be cached indefinitely.
  const response = await fetch(`${POKE_API_URL}${path}`, {
    cache: 'force-cache',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`PokéAPI request to ${path} failed (${response.status})`);
  }

  const result = schema.safeParse(await response.json());

  if (!result.success) {
    throw new Error(`PokéAPI returned unexpected data for ${path}`);
  }

  return result.data;
}

export function getPokemon(id: number): Promise<Pokemon | null> {
  return fetchFromPokeApi(`/pokemon/${id}`, PokemonResponseSchema);
}

export function getPokemonSpecies(id: number): Promise<PokemonSpecies | null> {
  return fetchFromPokeApi(
    `/pokemon-species/${id}`,
    PokemonSpeciesResponseSchema
  );
}

/** Names of an ability in each language, e.g. `{ en: 'Overgrow', fr: 'Engrais' }`. */
export function getAbility(name: string): Promise<LocalizedText | null> {
  return fetchFromPokeApi(
    `/ability/${encodeURIComponent(name)}`,
    AbilityResponseSchema
  );
}

/** A Pokémon's card data: types and artwork from `/pokemon`, names from `/pokemon-species`. */
export async function getPokemonSummary(
  id: number
): Promise<PokemonSummary | null> {
  const [pokemon, species] = await Promise.all([
    getPokemon(id),
    getPokemonSpecies(id),
  ]);

  return pokemon && species ? toPokemonSummary(pokemon, species) : null;
}

/** Loads the first-generation Pokédex (#1 to #151). */
export async function getPokedex(): Promise<PokemonSummary[]> {
  const ids = Array.from({ length: POKEDEX_SIZE }, (_, index) => index + 1);
  const pokedex = await Promise.all(ids.map(getPokemonSummary));

  return pokedex.map((pokemon, index) => {
    if (!pokemon) {
      throw new Error(`Pokémon #${ids[index]} is missing from PokéAPI`);
    }

    return pokemon;
  });
}

/** Resolves Pokédex numbers into summaries, keeping the order. Unknown ids are skipped. */
export async function getPokemonSummaries(
  ids: number[]
): Promise<PokemonSummary[]> {
  const pokemon = await Promise.all(ids.map(getPokemonSummary));

  return pokemon.filter((entry) => entry !== null);
}
