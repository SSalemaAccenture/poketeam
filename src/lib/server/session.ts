import 'server-only';

import { cookies } from 'next/headers';
import { cache } from 'react';

import {
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySessionToken,
} from '@/lib/server/session-token';
import type { PublicUser } from '@/schemas/auth';

/** Stores the session JWT in an httpOnly cookie: JavaScript in the browser cannot read it. */
export async function createSession(user: PublicUser): Promise<void> {
  const token = await signSessionToken({
    userId: user.id,
    username: user.username,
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

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Reads and verifies the session of the current request. */
export const getSession = cache(async () => {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
});
