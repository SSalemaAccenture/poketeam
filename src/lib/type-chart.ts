import {
  POKEMON_TYPES,
  type PokemonSummary,
  type PokemonType,
} from '@/schemas/pokemon';

type Effectiveness = Partial<Record<PokemonType, number>>;

/**
 * How effective an attack of each type is against each defending type.
 * Types that are not listed take normal (×1) damage.
 */
export const TYPE_CHART: Record<PokemonType, Effectiveness> = {
  normal: { rock: 0.5, steel: 0.5, ghost: 0 },
  fire: {
    grass: 2,
    ice: 2,
    bug: 2,
    steel: 2,
    fire: 0.5,
    water: 0.5,
    rock: 0.5,
    dragon: 0.5,
  },
  water: { fire: 2, ground: 2, rock: 2, water: 0.5, grass: 0.5, dragon: 0.5 },
  electric: {
    water: 2,
    flying: 2,
    electric: 0.5,
    grass: 0.5,
    dragon: 0.5,
    ground: 0,
  },
  grass: {
    water: 2,
    ground: 2,
    rock: 2,
    fire: 0.5,
    grass: 0.5,
    poison: 0.5,
    flying: 0.5,
    bug: 0.5,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    grass: 2,
    ground: 2,
    flying: 2,
    dragon: 2,
    fire: 0.5,
    water: 0.5,
    ice: 0.5,
    steel: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    rock: 2,
    dark: 2,
    steel: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    fairy: 0.5,
    ghost: 0,
  },
  poison: {
    grass: 2,
    fairy: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
  },
  ground: {
    fire: 2,
    electric: 2,
    poison: 2,
    rock: 2,
    steel: 2,
    grass: 0.5,
    bug: 0.5,
    flying: 0,
  },
  flying: {
    grass: 2,
    fighting: 2,
    bug: 2,
    electric: 0.5,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
  bug: {
    grass: 2,
    psychic: 2,
    dark: 2,
    fire: 0.5,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    ghost: 0.5,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    flying: 2,
    bug: 2,
    fighting: 0.5,
    ground: 0.5,
    steel: 0.5,
  },
  ghost: { psychic: 2, ghost: 2, dark: 0.5, normal: 0 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  steel: {
    ice: 2,
    rock: 2,
    fairy: 2,
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    steel: 0.5,
  },
  fairy: {
    fighting: 2,
    dragon: 2,
    dark: 2,
    fire: 0.5,
    poison: 0.5,
    steel: 0.5,
  },
};

/** Damage multiplier of an attack against a Pokémon, e.g. Electric vs Water/Flying = ×4. */
export function getDamageMultiplier(
  attackType: PokemonType,
  defenderTypes: PokemonType[]
): number {
  return defenderTypes.reduce(
    (multiplier, defenderType) =>
      multiplier * (TYPE_CHART[attackType][defenderType] ?? 1),
    1
  );
}

export interface TypeMatchup {
  type: PokemonType;
  /** Damage multiplier for each team member, in team order (×4, ×2, ×1, ×½, ×¼ or ×0). */
  multipliers: number[];
  /** Team members taking more than normal damage from this type. */
  weak: number;
  /** Team members taking less damage (including immunities). */
  resistant: number;
}

export interface TeamAnalysis {
  /** Defensive matchup of the whole team against every attacking type. */
  matchups: TypeMatchup[];
  /** Types hitting at least two members super-effectively and resisted by fewer. */
  threats: TypeMatchup[];
  /** Defending types that none of the team's own types hit super-effectively. */
  uncoveredTypes: PokemonType[];
}

export function analyzeTeam(members: PokemonSummary[]): TeamAnalysis {
  const matchups = POKEMON_TYPES.map((attackType) => {
    const multipliers = members.map((member) =>
      getDamageMultiplier(attackType, member.types)
    );

    return {
      type: attackType,
      multipliers,
      weak: multipliers.filter((multiplier) => multiplier > 1).length,
      resistant: multipliers.filter((multiplier) => multiplier < 1).length,
    };
  });

  const threats = matchups
    .filter((matchup) => matchup.weak >= 2 && matchup.weak > matchup.resistant)
    .sort((a, b) => b.weak - b.resistant - (a.weak - a.resistant));

  const teamTypes = new Set(members.flatMap((member) => member.types));
  const uncoveredTypes = POKEMON_TYPES.filter(
    (defendingType) =>
      ![...teamTypes].some(
        (attackType) => (TYPE_CHART[attackType][defendingType] ?? 1) > 1
      )
  );

  return { matchups, threats, uncoveredTypes };
}

/** Writes a damage multiplier the way the games do: ×2, ×½, ×¼, ×0. */
export function formatMultiplier(multiplier: number): string {
  const fractions: Record<number, string> = { 0.5: '½', 0.25: '¼' };
  return `×${fractions[multiplier] ?? multiplier}`;
}

function listTypes(types: PokemonType[]): string {
  const names = types.map(
    (type) => type.charAt(0).toUpperCase() + type.slice(1)
  );
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
    : names[0];
}

/** One plain-language sentence summing up the analysis. */
export function getTeamVerdict({ threats }: TeamAnalysis): string {
  if (threats.length === 0) {
    return 'Well balanced: no attack type hits more than one of your Pokémon hard.';
  }

  const mainThreats = threats.slice(0, 2).map((threat) => threat.type);
  return `Watch out for ${listTypes(mainThreats)} attacks: they hit several of your Pokémon hard.`;
}
