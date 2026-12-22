import { describe, expect, it } from 'vitest';

import { filterNewTeam, filterSwaps } from '@/lib/oak-rules';

const team = [6, 25, 130];
const reason = 'Covers a weakness.';

describe('filterSwaps', () => {
  it('keeps valid swaps and additions', () => {
    const swaps = [
      { replacePokemonId: 25, withPokemonId: 76, reason },
      { replacePokemonId: null, withPokemonId: 65, reason },
    ];

    expect(filterSwaps(swaps, team)).toEqual(swaps);
  });

  it.each([
    [
      'a Pokémon outside Kanto',
      { replacePokemonId: 25, withPokemonId: 152, reason },
    ],
    [
      'a Pokémon already in the team',
      { replacePokemonId: 25, withPokemonId: 130, reason },
    ],
    [
      'a member that is not in the team',
      { replacePokemonId: 1, withPokemonId: 76, reason },
    ],
    [
      'an empty reason',
      { replacePokemonId: 25, withPokemonId: 76, reason: '  ' },
    ],
  ])('drops %s', (_, swap) => {
    expect(filterSwaps([swap], team)).toEqual([]);
  });

  it('drops additions when the team is full', () => {
    expect(
      filterSwaps(
        [{ replacePokemonId: null, withPokemonId: 65, reason }],
        [1, 4, 7, 25, 130, 143]
      )
    ).toEqual([]);
  });

  it('never suggests the same Pokémon twice or replaces the same member twice', () => {
    const result = filterSwaps(
      [
        { replacePokemonId: 25, withPokemonId: 76, reason },
        { replacePokemonId: 6, withPokemonId: 76, reason },
        { replacePokemonId: 25, withPokemonId: 65, reason },
      ],
      team
    );

    expect(result).toEqual([
      { replacePokemonId: 25, withPokemonId: 76, reason },
    ]);
  });

  it('keeps at most two swaps', () => {
    const result = filterSwaps(
      [65, 76, 94].map((withPokemonId) => ({
        replacePokemonId: null,
        withPokemonId,
        reason,
      })),
      team
    );

    expect(result.map((swap) => swap.withPokemonId)).toEqual([65, 76]);
  });
});

describe('filterNewTeam', () => {
  it('keeps up to six different Kanto Pokémon', () => {
    const result = filterNewTeam(
      {
        name: ' Rain dance ',
        members: [7, 7, 152, 54, 55, 60, 61, 62, 130].map((pokemonId) => ({
          pokemonId,
          reason: ' Water power ',
        })),
      },
      'Oak’s team'
    );

    expect(result?.name).toBe('Rain dance');
    expect(result?.members.map((member) => member.pokemonId)).toEqual([
      7, 54, 55, 60, 61, 62,
    ]);
    expect(result?.members[0].reason).toBe('Water power');
  });

  it('returns null when no member is valid', () => {
    expect(
      filterNewTeam(
        { name: 'Johto', members: [{ pokemonId: 152, reason }] },
        'Oak’s team'
      )
    ).toBeNull();
  });

  it('names an unnamed team with the fallback name', () => {
    expect(
      filterNewTeam(
        { name: '  ', members: [{ pokemonId: 25, reason }] },
        'L’équipe du Professeur Chen'
      )?.name
    ).toBe('L’équipe du Professeur Chen');
  });
});
