import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ApiError, apiRequest } from '@/lib/api/client';

const fetchMock = vi.fn<typeof fetch>();
const UserSchema = z.object({ user: z.object({ username: z.string() }) });

describe('apiRequest', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('sends JSON and validates the response', async () => {
    fetchMock.mockResolvedValue(Response.json({ user: { username: 'ash' } }));

    const data = await apiRequest('/api/auth/login', UserSchema, {
      method: 'POST',
      body: { username: 'ash' },
    });

    expect(data).toEqual({ user: { username: 'ash' } });
    expect(fetchMock).toHaveBeenCalledWith('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"username":"ash"}',
    });
  });

  it('turns API errors into an ApiError with field errors', async () => {
    fetchMock.mockResolvedValue(
      Response.json(
        {
          code: 'usernameTaken',
          error: 'This username is already taken',
          fieldErrors: { username: ['usernameTaken'] },
        },
        { status: 409, headers: { 'Retry-After': '120' } }
      )
    );

    const error = await apiRequest('/api/auth/signup', UserSchema).catch(
      (e: unknown) => e
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      code: 'usernameTaken',
      status: 409,
      fieldErrors: { username: ['usernameTaken'] },
      retryAfter: 120,
    });
  });

  it('rejects a response that does not match the schema', async () => {
    fetchMock.mockResolvedValue(Response.json({ unexpected: true }));

    await expect(apiRequest('/api/auth/me', UserSchema)).rejects.toMatchObject({
      code: 'unexpectedResponse',
    });
  });

  it('reports network failures', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(apiRequest('/api/auth/me', UserSchema)).rejects.toMatchObject({
      code: 'network',
      status: 0,
    });
  });
});
