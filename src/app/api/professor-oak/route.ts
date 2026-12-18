import { getPokemonSummaries } from '@/lib/api/pokemon';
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
  OAK_MESSAGES_PER_HOUR,
  type OakAnswer,
  OakRequestSchema,
  type OakResponse,
} from '@/schemas/professor-oak';

/** POST /api/professor-oak — chats with Professor Oak (Claude) about the trainer's team. */
export async function POST(request: Request) {
  if (!isCoachEnabled()) {
    return jsonError(503, 'Professor Oak is not available on this server.');
  }

  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  const body = OakRequestSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { messages, teamIds } = body.data;
    // Types come from PokéAPI, not from the browser, so the facts in the prompt are trusted.
    const team = await getPokemonSummaries(teamIds);

    const quota = await consumeOakRequest(session.userId);
    if (!quota.allowed) {
      return jsonError(
        429,
        `Professor Oak needs a break: you can send up to ${OAK_MESSAGES_PER_HOUR} messages per hour.`
      );
    }

    let answer: OakAnswer;
    try {
      answer = await askProfessorOak(messages, team);
    } catch (aiError) {
      console.error(aiError);
      if (quota.usageId) {
        await refundOakRequest(quota.usageId);
      }
      return jsonError(
        502,
        'Professor Oak could not answer right now. Please try again in a moment.'
      );
    }

    // Never trust the AI blindly: keep only suggestions that follow our rules.
    const swaps = filterSwaps(answer.swaps, teamIds);
    const newTeam = filterNewTeam(answer.newTeam);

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
