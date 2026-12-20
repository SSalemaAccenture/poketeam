import { describe, expect, it } from 'vitest';

import { DEFAULT_REDIRECT, getSafeRedirect } from '@/lib/redirect';

describe('getSafeRedirect', () => {
  it.each(['/pokemon/25', '/team?tab=analysis'])(
    'keeps the internal path "%s"',
    (path) => {
      expect(getSafeRedirect(path)).toBe(path);
    }
  );

  it.each([
    undefined,
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    '/\t/evil.com',
  ])('falls back to the default page for %j', (target) => {
    expect(getSafeRedirect(target)).toBe(DEFAULT_REDIRECT);
  });
});
