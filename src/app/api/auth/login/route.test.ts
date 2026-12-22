// @vitest-environment node
import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/auth/login/route';
import { hitRateLimit } from '@/lib/server/rate-limit';
import { createSession } from '@/lib/server/session';
import { findUserByUsername } from '@/lib/server/users';

vi.mock('@/lib/server/session', () => ({ createSession: vi.fn() }));
vi.mock('@/lib/server/rate-limit', () => ({
  getClientIp: () => '127.0.0.1',
  hitRateLimit: vi.fn(),
}));
vi.mock('@/lib/server/users', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/users')>()),
  findUserByUsername: vi.fn(),
}));

const userId = new ObjectId();

function loginRequest(body: unknown, contentType = 'application/json') {
  return new Request('http://localhost/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body: JSON.stringify(body),
  });
}

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    vi.mocked(hitRateLimit).mockResolvedValue({
      allowed: true,
      remaining: 9,
      retryAfter: 900,
      counterId: 'login',
    });
    vi.mocked(findUserByUsername).mockImplementation(async (username) =>
      username === 'ash'
        ? {
            _id: userId,
            username: 'ash',
            passwordHash: await bcrypt.hash('pikachu123', 4),
            createdAt: new Date(),
          }
        : null
    );
  });

  it('logs the user in and creates a session', async () => {
    const response = await POST(
      loginRequest({ username: ' ASH ', password: 'pikachu123' })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      user: { id: userId.toHexString(), username: 'ash' },
    });
    expect(createSession).toHaveBeenCalledWith(
      { id: userId.toHexString(), username: 'ash' },
      0
    );
  });

  it('gives the same generic answer for a wrong password or an unknown user', async () => {
    for (const credentials of [
      { username: 'ash', password: 'wrong-password' },
      { username: 'gary', password: 'pikachu123' },
    ]) {
      const response = await POST(loginRequest(credentials));

      expect(response.status).toBe(401);
      expect(await response.json()).toEqual({
        code: 'invalidCredentials',
        error: 'Invalid username or password',
      });
    }
    expect(createSession).not.toHaveBeenCalled();
  });

  it('blocks password guessing after too many attempts', async () => {
    vi.mocked(hitRateLimit).mockResolvedValue({
      allowed: false,
      remaining: 0,
      retryAfter: 600,
      counterId: 'login',
    });

    const response = await POST(
      loginRequest({ username: 'ash', password: 'pikachu123' })
    );

    expect(response.status).toBe(429);
    expect(response.headers.get('Retry-After')).toBe('600');
    expect(await response.json()).toMatchObject({ code: 'tooManyAttempts' });
    expect(findUserByUsername).not.toHaveBeenCalled();
  });

  it('returns field errors for an incomplete body', async () => {
    const response = await POST(loginRequest({ username: 'ash' }));

    expect(response.status).toBe(400);
    expect((await response.json()).fieldErrors).toHaveProperty('password');
  });

  it('refuses a body that is not JSON', async () => {
    const response = await POST(
      loginRequest({ username: 'ash', password: 'pikachu123' }, 'text/plain')
    );

    expect(response.status).toBe(400);
    expect(findUserByUsername).not.toHaveBeenCalled();
  });

  it('returns a 500 without leaking details when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(findUserByUsername).mockRejectedValue(
      new Error('connection string with password')
    );

    const response = await POST(
      loginRequest({ username: 'ash', password: 'pikachu123' })
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      code: 'serverError',
      error: 'Something went wrong',
    });
  });
});
