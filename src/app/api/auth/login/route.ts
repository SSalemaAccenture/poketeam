import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { verifyPassword } from '@/lib/server/password';
import { createSession } from '@/lib/server/session';
import { findUserByUsername, toPublicUser } from '@/lib/server/users';
import { LoginSchema } from '@/schemas/auth';

/** POST /api/auth/login — checks the credentials and sets the session cookie. */
export async function POST(request: Request) {
  const body = LoginSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { username, password } = body.data;
    const user = await findUserByUsername(username);
    const isValid = await verifyPassword(password, user?.passwordHash ?? null);

    if (!user || !isValid) {
      // Same message in both cases, so nobody can find out which usernames exist.
      return jsonError(401, 'Invalid username or password');
    }

    const publicUser = toPublicUser(user);
    await createSession(publicUser);
    return Response.json({ user: publicUser });
  } catch (error) {
    return serverError(error);
  }
}
