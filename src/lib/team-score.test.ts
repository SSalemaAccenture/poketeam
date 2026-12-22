import { describe, expect, it } from 'vitest';

import { getTeamGrade, scoreTeam } from '@/lib/team-score';
import type { PokemonSummary, PokemonType } from '@/schemas/pokemon';

function team(...typesList: PokemonType[][]): PokemonSummary[] {
  return typesList.map((types, index) => ({
    id: index + 1,
    names: { en: `Pokémon ${index + 1}`, fr: `Pokémon ${index + 1}` },
    types,
    image: null,
  }));
}

// Gengar, Dragonite, Snorlax, Alakazam, Rhydon, Lapras
const balancedTeam = team(
  ['ghost', 'poison'],
  ['dragon', 'flying'],
  ['normal'],
  ['psychic'],
  ['ground', 'rock'],
  ['water', 'ice']
);

describe('scoreTeam', () => {
  it('gives a varied, full team the top grade', () => {
    const score = scoreTeam(balancedTeam);

    expect(score.total).toBe(81);
    expect(score.grade).toBe('S');
    expect(score.criteria.map((criterion) => criterion.points)).toEqual([
      33, 28, 20,
    ]);
  });

  it('takes points off for shared weaknesses and ×4 weaknesses', () => {
    // Charizard, Gyarados, Moltres, Zapdos, Articuno, Aerodactyl
    const flyingTeam = team(
      ['fire', 'flying'],
      ['water', 'flying'],
      ['fire', 'flying'],
      ['electric', 'flying'],
      ['ice', 'flying'],
      ['rock', 'flying']
    );
    const [, defense] = scoreTeam(flyingTeam).criteria;

    expect(defense).toMatchObject({
      points: 24,
      resisted: 11,
      sharedWeaknesses: 4,
    });
  });

  it('rewards filling every slot', () => {
    const [, , variety] = scoreTeam(team(['electric'])).criteria;

    expect(variety).toMatchObject({ points: 3, distinctTypes: 1, filled: 1 });
  });
});

describe('getTeamGrade', () => {
  it.each([
    [80, 'S'],
    [79, 'A'],
    [41, 'D'],
  ] as const)('turns %d into %s', (total, grade) => {
    expect(getTeamGrade(total)).toBe(grade);
  });
});
