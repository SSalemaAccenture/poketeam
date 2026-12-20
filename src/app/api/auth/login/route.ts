import {
  jsonError,
  readJsonBody,
  serverError,
  tooManyRequests,
  validationError,
} from '@/lib/server/http';
import { verifyPassword } from '@/lib/server/password';
import { getClientIp, hitRateLimit } from '@/lib/server/rate-limit';
import { createSession } from '@/lib/server/session';
import {
  findUserByUsername,
  getSessionVersion,
  toPublicUser,
} from '@/lib/server/users';
import { LoginSchema } from '@/schemas/auth';

const WINDOW_SECONDS = 15 * 60;
const ATTEMPTS_PER_IP = 20;
const ATTEMPTS_PER_USERNAME = 10;

/** POST /api/auth/login — checks the credentials and sets the session cookie. */
export async function POST(request: Request) {
  const body = LoginSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { username, password } = body.data;

    // Slows down password guessing, from one machine or against one account.
    for (const [key, limit] of [
      [`login:ip:${getClientIp(request)}`, ATTEMPTS_PER_IP],
      [`login:user:${username}`, ATTEMPTS_PER_USERNAME],
    ] as const) {
      const attempt = await hitRateLimit(key, limit, WINDOW_SECONDS);
      if (!attempt.allowed) {
        return tooManyRequests(attempt.retryAfter);
      }
    }

    const user = await findUserByUsername(username);
    const isValid = await verifyPassword(password, user?.passwordHash ?? null);

    if (!user || !isValid) {
      // Same message in both cases, so nobody can find out which usernames exist.
      return jsonError(401, 'Invalid username or password');
    }

    const publicUser = toPublicUser(user);
    await createSession(publicUser, getSessionVersion(user));
    return Response.json({ user: publicUser });
  } catch (error) {
    return serverError(error);
  }
}
