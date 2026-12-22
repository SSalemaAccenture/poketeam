import { MAX_TEAM_SIZE } from '@/schemas/team';
import { POKEMON_TYPES, type PokemonSummary } from '@/schemas/pokemon';
import { analyzeTeam, type TeamAnalysis } from '@/lib/type-chart';

export type TeamGrade = 'S' | 'A' | 'B' | 'C' | 'D';

/**
 * The facts behind each criterion. Components turn them into sentences in the
 * user's language, so this file stays free of any text.
 */
export type ScoreCriterion = { points: number; max: number } & (
  | { id: 'offense'; covered: number; total: number }
  | {
      id: 'defense';
      resisted: number;
      total: number;
      sharedWeaknesses: number;
    }
  | { id: 'variety'; distinctTypes: number; filled: number; slots: number }
);

export interface TeamScore {
  /** Sum of the criteria, out of 100. */
  total: number;
  grade: TeamGrade;
  criteria: ScoreCriterion[];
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
        id: 'offense',
        points: offense,
        max: 40,
        covered,
        total: TYPE_COUNT,
      },
      {
        id: 'defense',
        points: defense,
        max: 40,
        resisted: answered,
        total: TYPE_COUNT,
        sharedWeaknesses: analysis.threats.length,
      },
      {
        id: 'variety',
        points: variety,
        max: 20,
        distinctTypes,
        filled: members.length,
        slots: MAX_TEAM_SIZE,
      },
    ],
  };
}
