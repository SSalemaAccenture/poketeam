import { z } from 'zod';

import { DEFAULT_LOCALE, type Locale, LOCALES } from '@/lib/i18n/config';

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

/** A text in every language of the app, e.g. `{ en: 'Bulbasaur', fr: 'Bulbizarre' }`. */
export const LocalizedTextSchema = z.record(z.enum(LOCALES), z.string().min(1));

/**
 * The small shape used by cards and the team, e.g. when read back from localStorage.
 * It holds the names in every language, so switching language needs no new request.
 */
export const PokemonSummarySchema = z.object({
  id: z.number().int().min(1).max(POKEDEX_SIZE),
  names: LocalizedTextSchema,
  types: z.array(PokemonTypeSchema).min(1).max(2),
  image: z.url().nullable(),
});

const NamedResourceSchema = z.object({ name: z.string() });

const TranslatedEntrySchema = z.object({ language: NamedResourceSchema });

/**
 * Picks one PokéAPI entry per app language (the first one, e.g. the oldest
 * Pokédex text), falling back to English when a translation is missing.
 */
function pickTranslations<Entry extends z.infer<typeof TranslatedEntrySchema>>(
  entries: Entry[],
  getText: (entry: Entry) => string
): Record<Locale, string | null> {
  const byLanguage = (language: string) => {
    const entry = entries.find((item) => item.language.name === language);
    return entry ? getText(entry) : null;
  };
  const fallback = byLanguage(DEFAULT_LOCALE);

  return Object.fromEntries(
    LOCALES.map((locale) => [locale, byLanguage(locale) ?? fallback])
  ) as Record<Locale, string | null>;
}

const NamesSchema = z.array(
  TranslatedEntrySchema.extend({ name: z.string().min(1) })
);

/** Official names in each language, or the API slug if PokéAPI has none at all. */
function pickNames(
  entries: z.infer<typeof NamesSchema>,
  slug: string
): Record<Locale, string> {
  const names = pickTranslations(entries, (entry) => entry.name);
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, names[locale] ?? slug])
  ) as Record<Locale, string>;
}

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
 * Validates the raw `/pokemon-species/{id}` response and keeps the official
 * name, genus and Pokédex description in each language of the app.
 */
export const PokemonSpeciesResponseSchema = z
  .object({
    name: z.string().min(1),
    names: NamesSchema,
    genera: z.array(TranslatedEntrySchema.extend({ genus: z.string() })),
    flavor_text_entries: z.array(
      TranslatedEntrySchema.extend({ flavor_text: z.string() })
    ),
  })
  .transform((raw) => ({
    names: pickNames(raw.names, raw.name),
    genus: pickTranslations(raw.genera, (entry) => entry.genus),
    description: pickTranslations(raw.flavor_text_entries, (entry) =>
      cleanFlavorText(entry.flavor_text)
    ),
  }));

/** Validates the raw `/ability/{name}` response and keeps its name in each language. */
export const AbilityResponseSchema = z
  .object({ name: z.string().min(1), names: NamesSchema })
  .transform((raw) => pickNames(raw.names, raw.name));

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
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
