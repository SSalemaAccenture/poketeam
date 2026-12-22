/** Minimal raw PokéAPI payloads used across tests. */
import type { PokemonSummary } from '@/schemas/pokemon';

export const pokemonSummaries: PokemonSummary[] = [
  {
    id: 1,
    names: { en: 'Bulbasaur', fr: 'Bulbizarre' },
    types: ['grass', 'poison'],
    image: 'https://example.com/1.png',
  },
  {
    id: 4,
    names: { en: 'Charmander', fr: 'Salamèche' },
    types: ['fire'],
    image: 'https://example.com/4.png',
  },
  {
    id: 25,
    names: { en: 'Pikachu', fr: 'Pikachu' },
    types: ['electric'],
    image: 'https://example.com/25.png',
  },
  {
    id: 122,
    names: { en: 'Mr. Mime', fr: 'M. Mime' },
    types: ['psychic', 'fairy'],
    image: null,
  },
];

export const bulbasaurResponse = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  // Deliberately unsorted to check that slots are respected.
  types: [
    {
      slot: 2,
      type: { name: 'poison', url: 'https://pokeapi.co/api/v2/type/4/' },
    },
    {
      slot: 1,
      type: { name: 'grass', url: 'https://pokeapi.co/api/v2/type/12/' },
    },
  ],
  stats: [
    { base_stat: 45, effort: 0, stat: { name: 'hp' } },
    { base_stat: 49, effort: 0, stat: { name: 'attack' } },
  ],
  abilities: [
    { ability: { name: 'overgrow' }, is_hidden: false, slot: 1 },
    { ability: { name: 'chlorophyll' }, is_hidden: true, slot: 3 },
  ],
  sprites: {
    front_default: 'https://example.com/sprite.png',
    other: {
      'official-artwork': {
        front_default:
          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
      },
    },
  },
  moves: [{ move: { name: 'tackle' } }],
};

export const bulbasaurSpeciesResponse = {
  name: 'bulbasaur',
  names: [
    { name: 'Bulbizarre', language: { name: 'fr' } },
    { name: 'Bulbasaur', language: { name: 'en' } },
  ],
  genera: [
    { genus: 'Graine', language: { name: 'fr' } },
    { genus: 'Seed Pokémon', language: { name: 'en' } },
  ],
  flavor_text_entries: [
    { flavor_text: 'Une graine…', language: { name: 'fr' } },
    {
      flavor_text:
        'A strange seed was\nplanted on its\fback at birth. This POKéMON grows.',
      language: { name: 'en' },
    },
  ],
};
