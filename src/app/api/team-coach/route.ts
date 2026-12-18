import { getPokemonSummaries } from '@/lib/api/pokemon';
import { filterSuggestions } from '@/lib/coach-rules';
import { consumeCoachRequest, refundCoachRequest } from '@/lib/server/ai-usage';
import { isCoachEnabled } from '@/lib/server/env';
import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { getSession } from '@/lib/server/session';
import { askProfessorOak } from '@/lib/server/team-coach';
import {
  type CoachAnswer,
  COACH_REQUESTS_PER_HOUR,
  type CoachResponse,
  CoachRequestSchema,
  type CoachSuggestion,
} from '@/schemas/coach';

/** POST /api/team-coach — asks Professor Oak (Claude) for advice about a team. */
export async function POST(request: Request) {
  if (!isCoachEnabled()) {
    return jsonError(503, 'Professor Oak is not available on this server.');
  }

  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  const body = CoachRequestSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { pokemonIds } = body.data;
    // Types come from PokéAPI, not from the browser, so the prompt only contains trusted data.
    const team = await getPokemonSummaries(pokemonIds);

    const quota = await consumeCoachRequest(session.userId);
    if (!quota.allowed) {
      return jsonError(
        429,
        `Professor Oak needs a break: you can ask up to ${COACH_REQUESTS_PER_HOUR} questions per hour.`
      );
    }

    let answer: CoachAnswer;
    try {
      answer = await askProfessorOak(team);
    } catch (aiError) {
      console.error(aiError);
      if (quota.usageId) {
        await refundCoachRequest(quota.usageId);
      }
      return jsonError(
        502,
        'Professor Oak could not answer right now. Please try again in a moment.'
      );
    }

    const validSuggestions = filterSuggestions(answer.suggestions, pokemonIds);

    const suggestions: CoachSuggestion[] = await Promise.all(
      validSuggestions.map(
        async ({ replacePokemonId, withPokemonId, reason }) => {
          const [incoming] = await getPokemonSummaries([withPokemonId]);
          const outgoing =
            team.find((member) => member.id === replacePokemonId) ?? null;
          return { replace: outgoing, with: incoming, reason };
        }
      )
    );

    const response: CoachResponse = {
      summary: answer.summary.trim(),
      suggestions,
      remainingRequests: quota.remaining,
    };
    return Response.json(response);
  } catch (error) {
    return serverError(error);
  }
}
