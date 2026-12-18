import { MAX_TEAM_SIZE } from '@/schemas/team';
import { POKEMON_TYPES, type PokemonSummary } from '@/schemas/pokemon';
import { analyzeTeam, type TeamAnalysis } from '@/lib/type-chart';

export type TeamGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface ScoreCriterion {
  label: string;
  description: string;
  points: number;
  max: number;
}

export interface TeamScore {
  /** Sum of the criteria, out of 100. */
  total: number;
  grade: TeamGrade;
  criteria: [ScoreCriterion, ScoreCriterion, ScoreCriterion];
}

const TYPE_COUNT = POKEMON_TYPES.length;
/** Distinct types needed for full variety points (six dual-type Pokémon rarely share fewer). */
const VARIETY_TARGET = 8;
const QUAD_WEAKNESS_PENALTY = 1;

const GRADE_THRESHOLDS: [number, TeamGrade][] = [
  [80, 'S'],
  [68, 'A'],
  [56, 'B'],
  [42, 'C'],
];

function plural(count: number, word: string, pluralWord = `${word}s`) {
  return `${count} ${count === 1 ? word : pluralWord}`;
}

export function getTeamGrade(total: number): TeamGrade {
  return GRADE_THRESHOLDS.find(([minimum]) => total >= minimum)?.[1] ?? 'D';
}

/**
 * Rates how versatile a team is, from its types only:
 * - Offense (40): types the team hits super-effectively.
 * - Defense (40): types at least one member resists, and types that are not a
 *   shared weakness, minus a point per ×4 weakness.
 * - Variety (20): distinct types and a full team of six.
 */
export function scoreTeam(
  members: PokemonSummary[],
  analysis: TeamAnalysis = analyzeTeam(members)
): TeamScore {
  const covered = TYPE_COUNT - analysis.uncoveredTypes.length;
  const offense = Math.round((40 * covered) / TYPE_COUNT);

  const answered = analysis.matchups.filter(
    (matchup) => matchup.resistant > 0
  ).length;
  const quadWeaknesses = analysis.matchups
    .flatMap((matchup) => matchup.multipliers)
    .filter((multiplier) => multiplier === 4).length;
  const safe = members.length === 0 ? 0 : TYPE_COUNT - analysis.threats.length;
  const defense = Math.max(
    0,
    Math.round(
      (20 * answered) / TYPE_COUNT +
        (20 * safe) / TYPE_COUNT -
        QUAD_WEAKNESS_PENALTY * quadWeaknesses
    )
  );

  const distinctTypes = new Set(members.flatMap((member) => member.types)).size;
  const variety = Math.round(
    (10 * Math.min(distinctTypes, VARIETY_TARGET)) / VARIETY_TARGET +
      (10 * Math.min(members.length, MAX_TEAM_SIZE)) / MAX_TEAM_SIZE
  );

  const total = offense + defense + variety;

  return {
    total,
    grade: getTeamGrade(total),
    criteria: [
      {
        label: 'Offense',
        description: `Hits ${covered} of ${TYPE_COUNT} types super-effectively`,
        points: offense,
        max: 40,
      },
      {
        label: 'Defense',
        description: `Resists ${answered} of ${TYPE_COUNT} attack types, ${plural(analysis.threats.length, 'shared weakness', 'shared weaknesses')}`,
        points: defense,
        max: 40,
      },
      {
        label: 'Variety',
        description: `${plural(distinctTypes, 'type')}, ${members.length} of ${MAX_TEAM_SIZE} slots filled`,
        points: variety,
        max: 20,
      },
    ],
  };
}
