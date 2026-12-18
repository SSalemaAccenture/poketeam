import { describe, expect, it } from 'vitest';

import { getTeamGrade, scoreTeam } from '@/lib/team-score';
import type { PokemonSummary, PokemonType } from '@/schemas/pokemon';

function team(...typesList: PokemonType[][]): PokemonSummary[] {
  return typesList.map((types, index) => ({
    id: index + 1,
    name: `pokemon-${index + 1}`,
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

  it('rates a single-type team below a varied one', () => {
    const electricTeam = team(
      ['electric'],
      ['electric'],
      ['electric', 'steel'],
      ['electric'],
      ['electric'],
      ['electric']
    );

    expect(scoreTeam(electricTeam).total).toBeLessThan(
      scoreTeam(balancedTeam).total
    );
    expect(scoreTeam(electricTeam).grade).toBe('C');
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

    expect(defense.points).toBe(24);
    expect(defense.description).toBe(
      'Resists 11 of 18 attack types, 4 shared weaknesses'
    );
  });

  it('rewards filling every slot', () => {
    const [, , variety] = scoreTeam(team(['electric'])).criteria;

    expect(variety.points).toBe(3);
    expect(variety.description).toBe('1 type, 1 of 6 slots filled');
  });

  it('scores an empty team zero', () => {
    expect(scoreTeam([]).total).toBe(0);
  });
});

describe('getTeamGrade', () => {
  it.each([
    [100, 'S'],
    [80, 'S'],
    [79, 'A'],
    [68, 'A'],
    [56, 'B'],
    [42, 'C'],
    [41, 'D'],
    [0, 'D'],
  ] as const)('turns %d into %s', (total, grade) => {
    expect(getTeamGrade(total)).toBe(grade);
  });
});
