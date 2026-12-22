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

function pageRequest(path: string, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost:3000${path}`, { headers });
}

describe('proxy languages', () => {
  it('runs on pages but not on static files', () => {
    expect(unstable_doesMiddlewareMatch({ config, url: '/' })).toBe(true);
    expect(unstable_doesMiddlewareMatch({ config, url: '/fr/team' })).toBe(
      true
    );
    expect(
      unstable_doesMiddlewareMatch({ config, url: '/images/oak.png' })
    ).toBe(false);
  });

  it('adds the browser language to URLs without one', async () => {
    const response = await proxy(
      pageRequest('/pokemon?page=2', {
        'accept-language': 'fr-FR,fr;q=0.9,en;q=0.8',
      })
    );

    expect(getRedirectUrl(response)).toBe(
      'http://localhost:3000/fr/pokemon?page=2'
    );
  });

  it('prefers the language saved in the cookie, then English', async () => {
    const saved = await proxy(
      pageRequest('/', { 'accept-language': 'fr', cookie: 'NEXT_LOCALE=en' })
    );
    const unsupported = await proxy(
      pageRequest('/', { 'accept-language': 'de-DE' })
    );

    expect(getRedirectUrl(saved)).toBe('http://localhost:3000/en');
    expect(getRedirectUrl(unsupported)).toBe('http://localhost:3000/en');
  });

  it('remembers the language of the visited page', async () => {
    const response = await proxy(pageRequest('/fr'));

    expect(response.cookies.get('NEXT_LOCALE')?.value).toBe('fr');
  });
});

describe('proxy protected pages', () => {
  it.each(['/pokemon', '/pokemon/25', '/team', '/teams'])(
    'sends visitors from /fr%s to the French login page',
    async (path) => {
      const response = await proxy(pageRequest(`/fr${path}`));

      expect(getRedirectUrl(response)).toBe(
        `http://localhost:3000/fr/login?next=${encodeURIComponent(path)}`
      );
    }
  );

  it('leaves the home page public', async () => {
    const response = await proxy(pageRequest('/en'));

    expect(getRedirectUrl(response)).toBeNull();
  });
});
