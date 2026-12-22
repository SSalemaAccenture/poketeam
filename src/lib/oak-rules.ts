import { POKEDEX_SIZE } from '@/schemas/pokemon';
import type { OakAnswer } from '@/schemas/professor-oak';
import { MAX_TEAM_SIZE } from '@/schemas/team';

export const MAX_SWAPS = 2;

type Swap = OakAnswer['swaps'][number];
type NewTeam = NonNullable<OakAnswer['newTeam']>;

function isKanto(id: number): boolean {
  return Number.isInteger(id) && id >= 1 && id <= POKEDEX_SIZE;
}

/**
 * Keeps only the swaps that can really be applied to the team:
 * a Kanto Pokémon that isn't in the team yet, replacing a real member
 * (or filling a free slot). An AI can make mistakes, so we never trust it blindly.
 */
export function filterSwaps(swaps: Swap[], teamIds: number[]): Swap[] {
  const team = new Set(teamIds);
  const incoming = new Set<number>();
  const outgoing = new Set<number>();
  let freeSlots = MAX_TEAM_SIZE - teamIds.length;

  const valid: Swap[] = [];

  for (const swap of swaps) {
    const { replacePokemonId, withPokemonId } = swap;

    const isNew = !team.has(withPokemonId) && !incoming.has(withPokemonId);
    const canTakeSpot =
      replacePokemonId === null
        ? freeSlots > 0
        : team.has(replacePokemonId) && !outgoing.has(replacePokemonId);

    if (
      !isKanto(withPokemonId) ||
      !isNew ||
      !canTakeSpot ||
      swap.reason.trim() === ''
    ) {
      continue;
    }

    incoming.add(withPokemonId);
    if (replacePokemonId === null) {
      freeSlots -= 1;
    } else {
      outgoing.add(replacePokemonId);
    }
    valid.push({ ...swap, reason: swap.reason.trim() });

    if (valid.length === MAX_SWAPS) {
      break;
    }
  }

  return valid;
}

/**
 * Keeps up to six different Kanto Pokémon, or returns null when nothing usable is left.
 * `fallbackName` names the team when the AI gave it none.
 */
export function filterNewTeam(
  newTeam: OakAnswer['newTeam'],
  fallbackName: string
): NewTeam | null {
  if (!newTeam) {
    return null;
  }

  const seen = new Set<number>();
  const members = newTeam.members
    .filter(({ pokemonId }) => {
      if (!isKanto(pokemonId) || seen.has(pokemonId)) {
        return false;
      }
      seen.add(pokemonId);
      return true;
    })
    .slice(0, MAX_TEAM_SIZE)
    .map((member) => ({ ...member, reason: member.reason.trim() }));

  if (members.length === 0) {
    return null;
  }

  return { name: newTeam.name.trim() || fallbackName, members };
}
