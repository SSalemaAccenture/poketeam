import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { getSession } from '@/lib/server/session';
import {
  countTeams,
  createTeam,
  listTeams,
  toSavedTeam,
} from '@/lib/server/teams';
import { CreateTeamSchema, MAX_SAVED_TEAMS } from '@/schemas/team';

/** GET /api/teams — the logged-in user's saved teams, most recent first. */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  try {
    const teams = await listTeams(session.userId);
    return Response.json({ teams: await Promise.all(teams.map(toSavedTeam)) });
  } catch (error) {
    return serverError(error);
  }
}

/** POST /api/teams — saves a new team for the logged-in user. */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return jsonError(401, 'You need to be logged in');
  }

  const body = CreateTeamSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    if ((await countTeams(session.userId)) >= MAX_SAVED_TEAMS) {
      return jsonError(
        409,
        `You can save up to ${MAX_SAVED_TEAMS} teams. Delete one to make room.`
      );
    }

    const team = await createTeam(session.userId, body.data);
    return Response.json({ team: await toSavedTeam(team) }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
