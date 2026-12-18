// @vitest-environment node
import { SignJWT } from 'jose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  signSessionToken,
  verifySessionToken,
} from '@/lib/server/session-token';

const SECRET = 'test-secret-that-is-at-least-32-characters-long';
const session = { userId: '507f1f77bcf86cd799439011', username: 'ash' };

describe('session tokens', () => {
  beforeEach(() => {
    vi.stubEnv('SESSION_SECRET', SECRET);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('reads back the session it signed', async () => {
    const token = await signSessionToken(session);

    await expect(verifySessionToken(token)).resolves.toEqual(session);
  });

  it('returns null when there is no token', async () => {
    await expect(verifySessionToken(undefined)).resolves.toBeNull();
  });

  it('rejects a token that has been tampered with', async () => {
    const [header, , signature] = (await signSessionToken(session)).split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({ sub: 'someone-else', username: 'mewtwo' })
    ).toString('base64url');

    await expect(
      verifySessionToken(`${header}.${forgedPayload}.${signature}`)
    ).resolves.toBeNull();
  });

  it('rejects a token signed with another secret', async () => {
    const token = await new SignJWT({ username: 'ash' })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(session.userId)
      .sign(
        new TextEncoder().encode('another-secret-that-is-also-32-characters')
      );

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it('rejects an expired token', async () => {
    const token = await signSessionToken(session);

    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it('refuses to work with a weak secret', async () => {
    vi.stubEnv('SESSION_SECRET', 'too-short');

    await expect(signSessionToken(session)).rejects.toThrow('SESSION_SECRET');
  });
});
