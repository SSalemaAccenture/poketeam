import 'server-only';

import { cookies } from 'next/headers';
import { cache } from 'react';

import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  type SessionPayload,
  signSessionToken,
  verifySessionToken,
} from '@/lib/server/session-token';
import {
  findUserById,
  getSessionVersion,
  revokeSessions,
} from '@/lib/server/users';
import type { PublicUser } from '@/schemas/auth';

/** Stores the session JWT in an httpOnly cookie: JavaScript in the browser cannot read it. */
export async function createSession(
  user: PublicUser,
  version: number
): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    username: user.username,
    version,
  });
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

/** Logs out: revokes every token of the user (even copied ones) and removes the cookie. */
export async function deleteSession(): Promise<void> {
  const session = await getSession();
  if (session) {
    await revokeSessions(session.userId);
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/**
 * Reads and verifies the session of the current request. Besides the JWT
 * signature and expiry, the user must still exist and the token must not have
 * been revoked by a logout.
 */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const session = await verifySessionToken(
    cookieStore.get(SESSION_COOKIE)?.value
  );
  if (!session) {
    return null;
  }

  const user = await findUserById(session.userId);
  return user && getSessionVersion(user) === session.version ? session : null;
});
