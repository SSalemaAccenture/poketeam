// @vitest-environment node
import {
  getRedirectUrl,
  unstable_doesMiddlewareMatch,
} from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { config, proxy } from '@/proxy';

function apiRequest(method: string, headers: Record<string, string>) {
  return new NextRequest('http://localhost:3000/api/teams', {
    method,
    headers: { host: 'localhost:3000', ...headers },
  });
}

describe('proxy CSRF protection', () => {
  it.each([
    ['another site', { origin: 'https://evil.com' }],
    ['a sibling subdomain', { 'sec-fetch-site': 'same-site' }],
    ['a cross-site fetch', { 'sec-fetch-site': 'cross-site' }],
  ])('blocks a POST from %s', async (_, headers) => {
    const response = await proxy(apiRequest('POST', headers));

    expect(response.status).toBe(403);
  });

  it('lets same-origin requests through', async () => {
    const response = await proxy(
      apiRequest('POST', {
        origin: 'http://localhost:3000',
        'sec-fetch-site': 'same-origin',
      })
    );

    expect(response.status).toBe(200);
  });

  it('does not block reads', async () => {
    const response = await proxy(
      apiRequest('GET', { 'sec-fetch-site': 'cross-site' })
    );

    expect(response.status).toBe(200);
  });
});

describe('proxy protected pages', () => {
  it.each(['/pokemon', '/pokemon/25', '/team', '/teams'])(
    'sends visitors from %s to the login page',
    async (path) => {
      expect(unstable_doesMiddlewareMatch({ config, url: path })).toBe(true);

      const response = await proxy(
        new NextRequest(`http://localhost:3000${path}`)
      );

      expect(getRedirectUrl(response)).toBe(
        `http://localhost:3000/login?next=${encodeURIComponent(path)}`
      );
    }
  );

  it('leaves the home page public', () => {
    expect(unstable_doesMiddlewareMatch({ config, url: '/' })).toBe(false);
  });
});
