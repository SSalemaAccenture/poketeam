import { z } from 'zod';

export const POKEDEX_SIZE = 151;

export const POKEMON_TYPES = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const;

export const PokemonTypeSchema = z.enum(POKEMON_TYPES);

/** Validates a Pokédex number coming from the URL, e.g. `/pokemon/25`. */
export const PokemonIdSchema = z.coerce.number().int().min(1).max(POKEDEX_SIZE);

/** The small shape used by cards and the team, e.g. when read back from localStorage. */
export const PokemonSummarySchema = z.object({
  id: z.number().int().min(1).max(POKEDEX_SIZE),
  name: z.string().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  image: z.url().nullable(),
});

const NamedResourceSchema = z.object({ name: z.string() });

/**
 * Validates the raw `/pokemon/{id}` response from PokéAPI and reshapes it
 * into the small model used by the application.
 */
export const PokemonResponseSchema = z
  .object({
    id: z.number().int().positive(),
    name: z.string().min(1),
    height: z.number().nonnegative(),
    weight: z.number().nonnegative(),
    types: z
      .array(
        z.object({
          slot: z.number().int(),
          type: z.object({ name: PokemonTypeSchema }),
        })
      )
      .min(1),
    stats: z.array(
      z.object({
        base_stat: z.number().int().nonnegative(),
        stat: NamedResourceSchema,
      })
    ),
    abilities: z.array(
      z.object({
        ability: NamedResourceSchema,
        is_hidden: z.boolean(),
      })
    ),
    sprites: z.object({
      other: z.object({
        'official-artwork': z.object({ front_default: z.url().nullable() }),
      }),
    }),
  })
  .transform((raw) => ({
    id: raw.id,
    name: raw.name,
    // PokéAPI uses decimetres and hectograms.
    heightInMeters: raw.height / 10,
    weightInKg: raw.weight / 10,
    types: [...raw.types]
      .sort((a, b) => a.slot - b.slot)
      .map((entry) => entry.type.name),
    stats: raw.stats.map((entry) => ({
      name: entry.stat.name,
      value: entry.base_stat,
    })),
    abilities: raw.abilities.map((entry) => ({
      name: entry.ability.name,
      isHidden: entry.is_hidden,
    })),
    image: raw.sprites.other['official-artwork'].front_default,
  }));

/**
 * Validates the raw `/pokemon-species/{id}` response and keeps only the
 * English genus and description.
 */
export const PokemonSpeciesResponseSchema = z
  .object({
    genera: z.array(
      z.object({ genus: z.string(), language: NamedResourceSchema })
    ),
    flavor_text_entries: z.array(
      z.object({ flavor_text: z.string(), language: NamedResourceSchema })
    ),
  })
  .transform((raw) => {
    const genus = raw.genera.find((entry) => entry.language.name === 'en');
    const flavorText = raw.flavor_text_entries.find(
      (entry) => entry.language.name === 'en'
    );

    return {
      genus: genus?.genus ?? null,
      description: flavorText ? cleanFlavorText(flavorText.flavor_text) : null,
    };
  });

/** Old game texts contain line breaks, form feeds and "POKéMON" in capitals. */
function cleanFlavorText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/POKéMON/g, 'Pokémon')
    .trim();
}

export type PokemonType = z.infer<typeof PokemonTypeSchema>;
export type Pokemon = z.infer<typeof PokemonResponseSchema>;
export type PokemonSpecies = z.infer<typeof PokemonSpeciesResponseSchema>;
export type PokemonSummary = z.infer<typeof PokemonSummarySchema>;
