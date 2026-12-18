import {
  jsonError,
  readJsonBody,
  serverError,
  validationError,
} from '@/lib/server/http';
import { hashPassword } from '@/lib/server/password';
import { createSession } from '@/lib/server/session';
import { createUser } from '@/lib/server/users';
import { SignupSchema } from '@/schemas/auth';

/** POST /api/auth/signup — creates an account and logs the user in. */
export async function POST(request: Request) {
  const body = SignupSchema.safeParse(await readJsonBody(request));
  if (!body.success) {
    return validationError(body.error);
  }

  try {
    const { username, password } = body.data;
    const user = await createUser(username, await hashPassword(password));

    if (!user) {
      return jsonError(409, 'This username is already taken', {
        username: ['This username is already taken'],
      });
    }

    await createSession(user);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
