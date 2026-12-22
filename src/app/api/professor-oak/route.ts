import { getPokemonSummaries } from '@/lib/api/pokemon';
import { loadDictionary } from '@/lib/i18n/dictionaries';
import { filterNewTeam, filterSwaps } from '@/lib/oak-rules';
import { consumeOakRequest, refundOakRequest } from '@/lib/server/ai-usage';
import { isCoachEnabled } from '@/lib/server/env';
import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { askProfessorOak } from '@/lib/server/professor-oak';
import { getSession } from '@/lib/server/session';
import {
  type OakAnswer,
  OakRequestSchema,
  type OakResponse,
} from '@/schemas/professor-oak';

/** POST /api/professor-oak — chats with Professor Oak (Claude) about the trainer's team. */
export async function POST(request: Request) {
  if (!isCoachEnabled()) {
    return jsonError(503, 'oakUnavailable');
  }

  const session = await getSession();
  if (!session) {
    return jsonError(401, 'unauthenticated');
  }

  const body = OakRequestSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { messages, teamIds, locale } = body.data;
    // Types come from PokéAPI, not from the browser, so the facts in the prompt are trusted.
    const team = await getPokemonSummaries(teamIds);

    const quota = await consumeOakRequest(session.userId);
    if (!quota.allowed) {
      return jsonError(429, quota.code);
    }

    let answer: OakAnswer;
    try {
      answer = await askProfessorOak(messages, team, locale);
    } catch (aiError) {
      console.error(aiError);
      await refundOakRequest(quota.counterIds);
      return jsonError(502, 'oakFailed');
    }

    // Never trust the AI blindly: keep only suggestions that follow our rules.
    const swaps = filterSwaps(answer.swaps, teamIds);
    const { oak } = await loadDictionary(locale);
    const newTeam = filterNewTeam(answer.newTeam, oak.defaultTeamName);

    const ids = [
      ...swaps.map((swap) => swap.withPokemonId),
      ...(newTeam?.members.map((member) => member.pokemonId) ?? []),
    ];
    const details = new Map(
      (await getPokemonSummaries(ids)).map((pokemon) => [pokemon.id, pokemon])
    );

    const response: OakResponse = {
      message: answer.message.trim(),
      swaps: swaps.flatMap(({ replacePokemonId, withPokemonId, reason }) => {
        const incoming = details.get(withPokemonId);
        const outgoing =
          team.find((member) => member.id === replacePokemonId) ?? null;
        return incoming ? [{ replace: outgoing, with: incoming, reason }] : [];
      }),
      newTeam: newTeam && {
        name: newTeam.name,
        members: newTeam.members.flatMap(({ pokemonId, reason }) => {
          const pokemon = details.get(pokemonId);
          return pokemon ? [{ pokemon, reason }] : [];
        }),
      },
      remainingRequests: quota.remaining,
    };
    return Response.json(response);
  } catch (error) {
    return serverError(error);
  }
}
