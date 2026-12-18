import { describe, expect, it } from 'vitest';

import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';

describe('formatPokemonName', () => {
  it.each([
    ['pikachu', 'Pikachu'],
    ['mr-mime', 'Mr. Mime'],
    ['nidoran-f', 'Nidoran ♀'],
    ['farfetchd', "Farfetch'd"],
  ])('formats "%s" as "%s"', (slug, expected) => {
    expect(formatPokemonName(slug)).toBe(expected);
  });
});

describe('formatPokedexNumber', () => {
  it.each([
    [1, '#001'],
    [25, '#025'],
    [151, '#151'],
  ])('formats %i as "%s"', (id, expected) => {
    expect(formatPokedexNumber(id)).toBe(expected);
  });
});
