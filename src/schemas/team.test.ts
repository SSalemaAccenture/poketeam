import { describe, expect, it } from 'vitest';

import { CreateTeamSchema, UpdateTeamSchema } from '@/schemas/team';

describe('CreateTeamSchema', () => {
  it('accepts a named team of up to six different Pokémon', () => {
    const result = CreateTeamSchema.safeParse({
      name: '  Kanto champions ',
      pokemonIds: [6, 25, 130, 143, 149, 150],
    });

    expect(result.success).toBe(true);
    expect(result.data?.name).toBe('Kanto champions');
  });

  it.each([
    [
      'an empty name',
      { name: '   ', pokemonIds: [25] },
      'Give your team a name',
    ],
    [
      'seven Pokémon',
      { name: 'Team', pokemonIds: [1, 2, 3, 4, 5, 6, 7] },
      'A team has at most 6 Pokémon',
    ],
    [
      'the same Pokémon twice',
      { name: 'Team', pokemonIds: [25, 25] },
      'A Pokémon can only appear once in a team',
    ],
  ])('rejects %s', (_, input, message) => {
    const result = CreateTeamSchema.safeParse(input);

    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it('rejects Pokémon outside the Kanto Pokédex', () => {
    expect(
      CreateTeamSchema.safeParse({ name: 'Team', pokemonIds: [152] }).success
    ).toBe(false);
  });
});

describe('UpdateTeamSchema', () => {
  it('rejects an empty update', () => {
    expect(UpdateTeamSchema.safeParse({}).error?.issues[0]?.message).toBe(
      'Nothing to update'
    );
  });
});
