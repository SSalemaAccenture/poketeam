import { describe, expect, it } from 'vitest';

import en from '@/lib/i18n/dictionaries/en.json';
import fr from '@/lib/i18n/dictionaries/fr.json';

/** Every text of a dictionary by its path, e.g. `pokemon.stats.hp` or `home.steps.0.title`. */
function texts(value: unknown, prefix = ''): Map<string, string> {
  if (typeof value !== 'object' || value === null) {
    return new Map([[prefix, String(value)]]);
  }
  return new Map(
    Object.entries(value).flatMap(([key, child]) => [
      ...texts(child, prefix ? `${prefix}.${key}` : key),
    ])
  );
}

function placeholders(text: string | undefined): string[] {
  return [...(text ?? '').matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort();
}

describe('dictionaries', () => {
  const english = texts(en);
  const french = texts(fr);

  it('translate exactly the same keys in every language', () => {
    expect([...french.keys()].sort()).toEqual([...english.keys()].sort());
  });

  it('keep the placeholders of the English text', () => {
    for (const [path, text] of english) {
      expect(placeholders(french.get(path)), path).toEqual(placeholders(text));
    }
  });
});
