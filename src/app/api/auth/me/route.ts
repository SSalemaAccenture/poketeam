import { jsonError } from '@/lib/server/http';
import { getSession } from '@/lib/server/session';

/** GET /api/auth/me — returns the logged-in user, or 401. */
export async function GET() {
  const session = await getSession();

  if (!session) {
    return jsonError(401, 'Not authenticated');
  }

  return Response.json({
    user: { id: session.userId, username: session.username },
  });
}
