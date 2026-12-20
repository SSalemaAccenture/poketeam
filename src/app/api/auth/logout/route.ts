import { serverError } from '@/lib/server/http';
import { deleteSession } from '@/lib/server/session';

/** POST /api/auth/logout — revokes the user's sessions and removes the cookie. */
export async function POST() {
  try {
    await deleteSession();
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
