import {
  jsonError,
  readJsonBody,
  serverError,
  tooManyRequests,
  validationError,
} from '@/lib/server/http';
import { hashPassword } from '@/lib/server/password';
import { getClientIp, hitRateLimit } from '@/lib/server/rate-limit';
import { createSession } from '@/lib/server/session';
import { createUser } from '@/lib/server/users';
import { SignupSchema } from '@/schemas/auth';
import type { ValidationMessage } from '@/schemas/errors';

const ONE_HOUR_IN_SECONDS = 60 * 60;
const SIGNUPS_PER_IP = 5;

/** POST /api/auth/signup — creates an account and logs the user in. */
export async function POST(request: Request) {
  const body = SignupSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    // Stops scripts from creating many accounts (and multiplying the AI quota).
    const attempt = await hitRateLimit(
      `signup:ip:${getClientIp(request)}`,
      SIGNUPS_PER_IP,
      ONE_HOUR_IN_SECONDS
    );
    if (!attempt.allowed) {
      return tooManyRequests(attempt.retryAfter);
    }

    const { username, password } = body.data;
    const user = await createUser(username, await hashPassword(password));

    if (!user) {
      return jsonError(409, 'usernameTaken', {
        username: ['usernameTaken' satisfies ValidationMessage],
      });
    }

    await createSession(user, 0);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
