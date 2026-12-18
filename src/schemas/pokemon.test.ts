import { describe, expect, it } from 'vitest';

import {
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

  it('rejects a response with missing required fields', () => {
    const result = PokemonResponseSchema.safeParse({
      ...bulbasaurResponse,
      name: undefined,
    });

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) => issue.path.join('.') === 'name')
    ).toBe(true);
  });
});

describe('PokemonSpeciesResponseSchema', () => {
  it('keeps the English genus and a cleaned-up description', () => {
    const result = PokemonSpeciesResponseSchema.parse(bulbasaurSpeciesResponse);

    expect(result).toEqual({
      genus: 'Seed Pokémon',
      description:
        'A strange seed was planted on its back at birth. This Pokémon grows.',
    });
  });

  it('returns null values when no English text is available', () => {
    const result = PokemonSpeciesResponseSchema.parse({
      genera: [],
      flavor_text_entries: [],
    });

    expect(result).toEqual({ genus: null, description: null });
  });
});

describe('PokemonIdSchema', () => {
  it.each(['1', '25', '151'])('accepts the route parameter "%s"', (id) => {
    expect(PokemonIdSchema.safeParse(id).success).toBe(true);
  });

  it.each(['0', '152', '2.5', 'pikachu'])(
    'rejects the route parameter "%s"',
    (id) => {
      expect(PokemonIdSchema.safeParse(id).success).toBe(false);
    }
  );
});
