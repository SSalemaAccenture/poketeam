// @vitest-environment node
import bcrypt from 'bcryptjs';
import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/auth/login/route';
import { createSession } from '@/lib/server/session';
import { findUserByUsername } from '@/lib/server/users';

vi.mock('@/lib/server/session', () => ({ createSession: vi.fn() }));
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
    expect(createSession).toHaveBeenCalledWith({
      id: userId.toHexString(),
      username: 'ash',
    });
  });

  it('rejects a wrong password with a generic message', async () => {
    const response = await POST(
      loginRequest({ username: 'ash', password: 'wrong-password' })
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: 'Invalid username or password',
    });
    expect(createSession).not.toHaveBeenCalled();
  });

  it('gives the same answer for an unknown user', async () => {
    const response = await POST(
      loginRequest({ username: 'gary', password: 'pikachu123' })
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: 'Invalid username or password',
    });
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
      error: 'Something went wrong. Please try again.',
    });
  });
});
