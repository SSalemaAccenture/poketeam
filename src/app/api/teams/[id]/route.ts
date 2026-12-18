import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { getSession } from '@/lib/server/session';
import {
  deleteTeam,
  parseTeamId,
  toSavedTeam,
  updateTeam,
} from '@/lib/server/teams';
import { UpdateTeamSchema } from '@/schemas/team';

const NOT_FOUND = 'Team not found';

/** PATCH /api/teams/:id — renames a team and/or replaces its Pokémon. */
export async function PATCH(
  request: Request,
  ctx: RouteContext<'/api/teams/[id]'>
) {
  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  const teamId = parseTeamId((await ctx.params).id);
  if (!teamId) {
    return jsonError(404, NOT_FOUND);
  }

  const body = UpdateTeamSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const team = await updateTeam(session.userId, teamId, body.data);
    // Someone else's team answers 404 too: we don't reveal that it exists.
    return team
      ? Response.json({ team: await toSavedTeam(team) })
      : jsonError(404, NOT_FOUND);
  } catch (error) {
    return serverError(error);
  }
}

/** DELETE /api/teams/:id */
export async function DELETE(
  _request: Request,
  ctx: RouteContext<'/api/teams/[id]'>
) {
  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  const teamId = parseTeamId((await ctx.params).id);
  if (!teamId) {
    return jsonError(404, NOT_FOUND);
  }

  try {
    const deleted = await deleteTeam(session.userId, teamId);
    return deleted
      ? new Response(null, { status: 204 })
      : jsonError(404, NOT_FOUND);
  } catch (error) {
    return serverError(error);
  }
}
