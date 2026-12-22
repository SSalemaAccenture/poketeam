import { describe, expect, it } from 'vitest';

import { format, formatList, plural } from '@/lib/i18n/format';

describe('i18n format', () => {
  it('fills placeholders and leaves unknown ones visible', () => {
    expect(format('{name} joined {team}', { name: 'Pikachu' })).toBe(
      'Pikachu joined {team}'
    );
  });

  it('follows each language plural rules', () => {
    const forms = { one: '{count} type', other: '{count} types' };

    expect(plural('en', 0, forms)).toBe('0 types');
    expect(plural('fr', 0, forms)).toBe('0 type');
    expect(plural('en', 1, forms)).toBe('1 type');
    expect(plural('fr', 2, forms)).toBe('2 types');
  });

  it('joins lists with the language conjunction', () => {
    expect(formatList('en', ['Fire', 'Water', 'Grass'])).toBe(
      'Fire, Water, and Grass'
    );
    expect(formatList('fr', ['Feu', 'Eau'])).toBe('Feu et Eau');
  });
});
