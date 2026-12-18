import { deleteSession } from '@/lib/server/session';

/** POST /api/auth/logout — removes the session cookie. */
export async function POST() {
  await deleteSession();
  return new Response(null, { status: 204 });
}
