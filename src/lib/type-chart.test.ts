import { describe, expect, it } from 'vitest';

import {
  analyzeTeam,
  formatMultiplier,
  getDamageMultiplier,
  getTeamVerdict,
} from '@/lib/type-chart';
import type { PokemonSummary, PokemonType } from '@/schemas/pokemon';

function member(id: number, types: PokemonType[]): PokemonSummary {
  return { id, name: `pokemon-${id}`, types, image: null };
}

describe('getDamageMultiplier', () => {
  it.each([
    ['fire', ['grass'], 2],
    ['water', ['water'], 0.5],
    ['ground', ['flying'], 0],
    ['electric', ['water', 'flying'], 4],
    ['fire', ['grass', 'water'], 1],
    ['normal', ['fire'], 1],
  ] as const)('%s against %j deals ×%d', (attack, defender, expected) => {
    expect(getDamageMultiplier(attack, [...defender])).toBe(expected);
  });
});

describe('analyzeTeam', () => {
  it('reports types that hit several members super-effectively', () => {
    // Charizard (fire/flying), Gyarados (water/flying), Moltres (fire/flying)
    const team = [
      member(6, ['fire', 'flying']),
      member(130, ['water', 'flying']),
      member(146, ['fire', 'flying']),
    ];

    const { threats } = analyzeTeam(team);

    // Electric and Rock hit all three; Water hits two but Gyarados resists it.
    expect(threats).toEqual([
      { type: 'electric', multipliers: [2, 4, 2], weak: 3, resistant: 0 },
      { type: 'rock', multipliers: [4, 2, 4], weak: 3, resistant: 0 },
      { type: 'water', multipliers: [2, 0.5, 2], weak: 2, resistant: 1 },
    ]);
  });

  it('counts immunities as resistances', () => {
    const { matchups } = analyzeTeam([member(16, ['normal', 'flying'])]);

    expect(matchups.find((matchup) => matchup.type === 'ground')).toEqual({
      type: 'ground',
      multipliers: [0],
      weak: 0,
      resistant: 1,
    });
  });

  it('lists the types the team cannot hit super-effectively', () => {
    const { uncoveredTypes } = analyzeTeam([member(25, ['electric'])]);

    expect(uncoveredTypes).not.toContain('water');
    expect(uncoveredTypes).not.toContain('flying');
    expect(uncoveredTypes).toContain('ground');
    expect(uncoveredTypes).toHaveLength(16);
  });

  it('returns no threats for an empty team', () => {
    expect(analyzeTeam([]).threats).toEqual([]);
  });
});

describe('getTeamVerdict', () => {
  it('names the two biggest threats', () => {
    const analysis = analyzeTeam([
      member(6, ['fire', 'flying']),
      member(130, ['water', 'flying']),
    ]);

    expect(getTeamVerdict(analysis)).toBe(
      'Watch out for Electric and Rock attacks: they hit several of your Pokémon hard.'
    );
  });

  it('praises a balanced team', () => {
    expect(getTeamVerdict(analyzeTeam([member(25, ['electric'])]))).toMatch(
      /^Well balanced/
    );
  });
});

describe('formatMultiplier', () => {
  it.each([
    [4, '×4'],
    [2, '×2'],
    [0.5, '×½'],
    [0.25, '×¼'],
    [0, '×0'],
  ])('writes %d as %s', (multiplier, expected) => {
    expect(formatMultiplier(multiplier)).toBe(expected);
  });
});
