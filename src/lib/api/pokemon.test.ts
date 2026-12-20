import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getPokedex, getPokemon } from '@/lib/api/pokemon';
import { POKEDEX_SIZE } from '@/schemas/pokemon';
import { bulbasaurResponse } from '@/test/fixtures/pokemon';

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

describe('PokéAPI client', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it('fetches and validates a Pokémon', async () => {
    fetchMock.mockResolvedValue(jsonResponse(bulbasaurResponse));

    const pokemon = await getPokemon(1);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://pokeapi.co/api/v2/pokemon/1',
      {
        cache: 'force-cache',
      }
    );
    expect(pokemon?.name).toBe('bulbasaur');
    expect(pokemon?.types).toEqual(['grass', 'poison']);
  });

  it('returns null for an unknown Pokémon and throws on other failures', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 404));
    await expect(getPokemon(9999)).resolves.toBeNull();

    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));
    await expect(getPokemon(1)).rejects.toThrow('failed (500)');
  });

  it('throws when the response has an unexpected shape', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 'not-a-number' }));

    await expect(getPokemon(1)).rejects.toThrow('unexpected data');
  });

  it('loads the whole first-generation Pokédex as summaries', async () => {
    fetchMock.mockImplementation(async () => jsonResponse(bulbasaurResponse));

    const pokedex = await getPokedex();

    expect(fetchMock).toHaveBeenCalledTimes(POKEDEX_SIZE);
    expect(pokedex).toHaveLength(POKEDEX_SIZE);
    expect(pokedex[0]).toEqual({
      id: 1,
      name: 'bulbasaur',
      types: ['grass', 'poison'],
      image: expect.stringContaining('official-artwork/1.png'),
    });
  });
});
