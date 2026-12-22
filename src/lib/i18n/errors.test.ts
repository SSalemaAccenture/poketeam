import { describe, expect, it } from 'vitest';

import { ApiError } from '@/lib/api/client';
import en from '@/lib/i18n/dictionaries/en.json';
import fr from '@/lib/i18n/dictionaries/fr.json';
import { translateError, translateFieldErrors } from '@/lib/i18n/errors';

describe('translateError', () => {
  it('turns an API error code into a sentence, with the wait from Retry-After', () => {
    const error = new ApiError(
      'tooManyAttempts',
      'Too many attempts',
      429,
      {},
      600
    );

    expect(translateError(error, fr, 'fr')).toBe(
      'Trop de tentatives. Réessayez dans 10 minutes.'
    );
  });

  it('uses the fallback for errors that do not come from the API', () => {
    expect(translateError(new Error('boom'), en, 'en', 'Oops')).toBe('Oops');
  });
});

describe('translateFieldErrors', () => {
  it('translates the first message of each field', () => {
    expect(
      translateFieldErrors(
        { username: ['usernameTaken', 'usernameFormat'], password: [] },
        fr
      )
    ).toEqual({ username: 'Ce nom d’utilisateur est déjà pris' });
  });
});
