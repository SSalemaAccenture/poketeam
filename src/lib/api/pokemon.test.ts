import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getPokedex, getPokemon, getPokemonSpecies } from '@/lib/api/pokemon';
import { POKEDEX_SIZE } from '@/schemas/pokemon';
import {
  bulbasaurResponse,
  bulbasaurSpeciesResponse,
} from '@/test/fixtures/pokemon';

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

  it('returns null when the Pokémon does not exist', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 404));

    await expect(getPokemon(9999)).resolves.toBeNull();
  });

  it('throws when the request fails', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500));

    await expect(getPokemon(1)).rejects.toThrow('failed (500)');
  });

  it('throws when the response has an unexpected shape', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 'not-a-number' }));

    await expect(getPokemon(1)).rejects.toThrow('unexpected data');
  });

  it('fetches the species description', async () => {
    fetchMock.mockResolvedValue(jsonResponse(bulbasaurSpeciesResponse));

    const species = await getPokemonSpecies(1);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://pokeapi.co/api/v2/pokemon-species/1',
      expect.anything()
    );
    expect(species?.genus).toBe('Seed Pokémon');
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
