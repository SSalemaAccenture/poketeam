// @vitest-environment node
import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/auth/signup/route';
import { createSession } from '@/lib/server/session';
import { createUser } from '@/lib/server/users';

vi.mock('@/lib/server/session', () => ({ createSession: vi.fn() }));
vi.mock('@/lib/server/users', () => ({ createUser: vi.fn() }));
vi.mock('@/lib/server/rate-limit', () => ({
  getClientIp: () => '127.0.0.1',
  hitRateLimit: async () => ({
    allowed: true,
    remaining: 4,
    retryAfter: 3600,
    counterId: 'signup',
  }),
}));
// A low cost factor keeps the tests fast.
vi.mock('@/lib/server/password', () => ({
  hashPassword: (password: string) => bcrypt.hash(password, 4),
}));

function signupRequest(body: unknown) {
  return new Request('http://localhost/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/auth/signup', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the account with a hashed password and logs the user in', async () => {
    const user = { id: 'user-1', username: 'misty' };
    vi.mocked(createUser).mockResolvedValue(user);

    const response = await POST(
      signupRequest({ username: 'Misty', password: 'starmie123' })
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ user });

    const [username, passwordHash] = vi.mocked(createUser).mock.calls[0];
    expect(username).toBe('misty');
    expect(passwordHash).not.toBe('starmie123');
    await expect(bcrypt.compare('starmie123', passwordHash)).resolves.toBe(
      true
    );
    expect(createSession).toHaveBeenCalledWith(user, 0);
  });

  it('returns 409 when the username is already taken', async () => {
    vi.mocked(createUser).mockResolvedValue(null);

    const response = await POST(
      signupRequest({ username: 'misty', password: 'starmie123' })
    );

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      code: 'usernameTaken',
      fieldErrors: { username: ['usernameTaken'] },
    });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('rejects a weak password before touching the database', async () => {
    const response = await POST(
      signupRequest({ username: 'misty', password: 'short' })
    );

    expect(response.status).toBe(400);
    // Validation messages are keys, translated by the browser.
    expect((await response.json()).fieldErrors.password).toEqual([
      'passwordTooShort',
    ]);
    expect(createUser).not.toHaveBeenCalled();
  });
});
