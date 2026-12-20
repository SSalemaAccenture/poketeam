// @vitest-environment node
import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getSession } from '@/lib/server/session';
import { signSessionToken } from '@/lib/server/session-token';
import { findUserById } from '@/lib/server/users';

const cookieJar = new Map<string, string>();

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined,
  }),
}));
vi.mock('@/lib/server/users', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/users')>()),
  findUserById: vi.fn(),
}));

const userId = new ObjectId();

async function logInWithVersion(version: number) {
  cookieJar.set(
    'poketeam_session',
    await signSessionToken({
      userId: userId.toHexString(),
      username: 'ash',
      version,
    })
  );
}

function userWithVersion(sessionVersion: number) {
  return {
    _id: userId,
    username: 'ash',
    passwordHash: 'hash',
    createdAt: new Date(),
    sessionVersion,
  };
}

describe('getSession', () => {
  beforeEach(() => {
    cookieJar.clear();
    vi.stubEnv(
      'SESSION_SECRET',
      'test-secret-that-is-at-least-32-characters-long'
    );
  });

  it('accepts a token with the current session version', async () => {
    await logInWithVersion(2);
    vi.mocked(findUserById).mockResolvedValue(userWithVersion(2));

    await expect(getSession()).resolves.toMatchObject({ username: 'ash' });
  });

  it('rejects a token revoked by a logout', async () => {
    await logInWithVersion(1);
    vi.mocked(findUserById).mockResolvedValue(userWithVersion(2));

    await expect(getSession()).resolves.toBeNull();
  });

  it('rejects a token whose user no longer exists', async () => {
    await logInWithVersion(0);
    vi.mocked(findUserById).mockResolvedValue(null);

    await expect(getSession()).resolves.toBeNull();
  });
});
