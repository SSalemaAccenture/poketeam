import { describe, expect, it } from 'vitest';

import { LoginSchema, SignupFormSchema, SignupSchema } from '@/schemas/auth';

describe('SignupSchema', () => {
  it('normalises the username to lowercase without spaces', () => {
    const result = SignupSchema.parse({
      username: '  Ash_Ketchum ',
      password: 'pikachu123',
    });

    expect(result.username).toBe('ash_ketchum');
  });

  it.each([
    ['ab', 'Username must be at least 3 characters'],
    ['ash ketchum', 'Use only letters, numbers and underscores'],
  ])('rejects the username "%s"', (username, message) => {
    const result = SignupSchema.safeParse({ username, password: 'pikachu123' });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });
});

describe('SignupFormSchema', () => {
  it('requires both passwords to match', () => {
    const result = SignupFormSchema.safeParse({
      username: 'ash',
      password: 'pikachu123',
      confirmPassword: 'pikachu124',
    });

    expect(result.error?.issues[0]).toMatchObject({
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  });
});

describe('LoginSchema', () => {
  it('requires a username and a password', () => {
    const result = LoginSchema.safeParse({ username: ' ', password: '' });

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      'username',
      'password',
    ]);
  });
});
