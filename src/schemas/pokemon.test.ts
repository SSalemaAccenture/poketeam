import { describe, expect, it } from 'vitest';

import {
  AbilityResponseSchema,
  PokemonIdSchema,
  PokemonResponseSchema,
  PokemonSpeciesResponseSchema,
} from '@/schemas/pokemon';
import {
  bulbasaurResponse,
  bulbasaurSpeciesResponse,
} from '@/test/fixtures/pokemon';

describe('PokemonResponseSchema', () => {
  it('validates a PokéAPI response and reshapes it for the app', () => {
    const result = PokemonResponseSchema.safeParse(bulbasaurResponse);

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      id: 1,
      name: 'bulbasaur',
      heightInMeters: 0.7,
      weightInKg: 6.9,
      types: ['grass', 'poison'],
      stats: [
        { name: 'hp', value: 45 },
        { name: 'attack', value: 49 },
      ],
      abilities: [
        { name: 'overgrow', isHidden: false },
        { name: 'chlorophyll', isHidden: true },
      ],
      image:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
    });
  });

  it('accepts a Pokémon without artwork', () => {
    const result = PokemonResponseSchema.safeParse({
      ...bulbasaurResponse,
      sprites: { other: { 'official-artwork': { front_default: null } } },
    });

    expect(result.success).toBe(true);
    expect(result.data?.image).toBeNull();
  });

  it('rejects an unknown Pokémon type', () => {
    const result = PokemonResponseSchema.safeParse({
      ...bulbasaurResponse,
      types: [{ slot: 1, type: { name: 'cosmic' } }],
    });

    expect(result.success).toBe(false);
  });
});

describe('PokemonSpeciesResponseSchema', () => {
  it('keeps the name, genus and a cleaned-up description in each language', () => {
    const result = PokemonSpeciesResponseSchema.parse(bulbasaurSpeciesResponse);

    expect(result).toEqual({
      names: { en: 'Bulbasaur', fr: 'Bulbizarre' },
      genus: { en: 'Seed Pokémon', fr: 'Graine' },
      description: {
        en: 'A strange seed was planted on its back at birth. This Pokémon grows.',
        fr: 'Une graine…',
      },
    });
  });

  it('falls back to English, then to the slug or null', () => {
    const result = PokemonSpeciesResponseSchema.parse({
      name: 'missingno',
      names: [],
      genera: [{ genus: 'Glitch Pokémon', language: { name: 'en' } }],
      flavor_text_entries: [],
    });

    expect(result).toEqual({
      names: { en: 'missingno', fr: 'missingno' },
      genus: { en: 'Glitch Pokémon', fr: 'Glitch Pokémon' },
      description: { en: null, fr: null },
    });
  });
});

describe('AbilityResponseSchema', () => {
  it('keeps the ability name in each language', () => {
    const result = AbilityResponseSchema.parse({
      name: 'overgrow',
      names: [
        { name: 'Engrais', language: { name: 'fr' } },
        { name: 'Overgrow', language: { name: 'en' } },
        { name: 'Notdünger', language: { name: 'de' } },
      ],
    });

    expect(result).toEqual({ en: 'Overgrow', fr: 'Engrais' });
  });
});

describe('PokemonIdSchema', () => {
  it('accepts the Kanto Pokédex numbers from 1 to 151', () => {
    expect(PokemonIdSchema.safeParse('1').success).toBe(true);
    expect(PokemonIdSchema.safeParse('151').success).toBe(true);
  });

  it.each(['0', '152', 'pikachu'])('rejects the route parameter "%s"', (id) => {
    expect(PokemonIdSchema.safeParse(id).success).toBe(false);
  });
});
