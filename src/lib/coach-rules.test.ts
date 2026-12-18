import { describe, expect, it } from 'vitest';

import { filterSuggestions } from '@/lib/coach-rules';

const team = [6, 25, 130];
const reason = 'Covers a weakness.';

describe('filterSuggestions', () => {
  it('keeps valid swaps and additions', () => {
    const suggestions = [
      { replacePokemonId: 25, withPokemonId: 76, reason },
      { replacePokemonId: null, withPokemonId: 65, reason },
    ];

    expect(filterSuggestions(suggestions, team)).toEqual(suggestions);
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
  ])('drops %s', (_, suggestion) => {
    expect(filterSuggestions([suggestion], team)).toEqual([]);
  });

  it('drops additions when the team is full', () => {
    const fullTeam = [1, 4, 7, 25, 130, 143];

    expect(
      filterSuggestions(
        [{ replacePokemonId: null, withPokemonId: 65, reason }],
        fullTeam
      )
    ).toEqual([]);
  });

  it('never suggests the same Pokémon twice or replaces the same member twice', () => {
    const result = filterSuggestions(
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

  it('keeps at most two suggestions', () => {
    const result = filterSuggestions(
      [
        { replacePokemonId: null, withPokemonId: 65, reason },
        { replacePokemonId: null, withPokemonId: 76, reason },
        { replacePokemonId: null, withPokemonId: 94, reason },
      ],
      team
    );

    expect(result.map((suggestion) => suggestion.withPokemonId)).toEqual([
      65, 76,
    ]);
  });
});
