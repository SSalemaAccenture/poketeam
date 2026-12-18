import { jwtVerify, SignJWT } from 'jose';
import { z } from 'zod';

import { getSessionSecret } from '@/lib/server/env';

export const SESSION_COOKIE = 'poketeam_session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const SessionClaimsSchema = z.object({
  sub: z.string().min(1),
  username: z.string().min(1),
});

export interface SessionPayload {
  userId: string;
  username: string;
}

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(getSessionSecret());
}

/** Creates a signed JWT (HS256) that expires after seven days. */
export async function signSessionToken({
  userId,
  username,
}: SessionPayload): Promise<string> {
  return new SignJWT({ username })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

/** Returns the session stored in the token, or `null` if it is missing, tampered with or expired. */
export async function verifySessionToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ['HS256'],
    });
    const claims = SessionClaimsSchema.safeParse(payload);

    return claims.success
      ? { userId: claims.data.sub, username: claims.data.username }
      : null;
  } catch {
    return null;
  }
}
