import { POKEDEX_SIZE } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE } from '@/schemas/team';
import type { CoachAnswer } from '@/schemas/coach';

export const MAX_COACH_SUGGESTIONS = 2;

type Suggestion = CoachAnswer['suggestions'][number];

/**
 * Keeps only the suggestions that can really be applied to the team:
 * a Kanto Pokémon that isn't in the team yet, replacing a real member
 * (or filling a free slot). An AI can make mistakes, so we never trust it blindly.
 */
export function filterSuggestions(
  suggestions: Suggestion[],
  teamIds: number[]
): Suggestion[] {
  const team = new Set(teamIds);
  const incoming = new Set<number>();
  const outgoing = new Set<number>();
  let freeSlots = MAX_TEAM_SIZE - teamIds.length;

  const valid: Suggestion[] = [];

  for (const suggestion of suggestions) {
    const { replacePokemonId, withPokemonId } = suggestion;

    const isKanto = withPokemonId >= 1 && withPokemonId <= POKEDEX_SIZE;
    const isNew = !team.has(withPokemonId) && !incoming.has(withPokemonId);
    const canTakeSpot =
      replacePokemonId === null
        ? freeSlots > 0
        : team.has(replacePokemonId) && !outgoing.has(replacePokemonId);

    if (!isKanto || !isNew || !canTakeSpot || suggestion.reason.trim() === '') {
      continue;
    }

    incoming.add(withPokemonId);
    if (replacePokemonId === null) {
      freeSlots -= 1;
    } else {
      outgoing.add(replacePokemonId);
    }
    valid.push({ ...suggestion, reason: suggestion.reason.trim() });

    if (valid.length === MAX_COACH_SUGGESTIONS) {
      break;
    }
  }

  return valid;
}
