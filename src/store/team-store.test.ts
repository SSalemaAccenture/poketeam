import { beforeEach, describe, expect, it } from 'vitest';

import { MAX_TEAM_SIZE, useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

const [bulbasaur, charmander] = pokemonSummaries;

function makePokemon(id: number) {
  return {
    ...bulbasaur,
    id,
    names: { en: `Pokémon ${id}`, fr: `Pokémon ${id}` },
  };
}

describe('useTeamStore', () => {
  beforeEach(() => {
    useTeamStore.setState({ members: [], hasHydrated: true });
  });

  it('adds a Pokémon to the team only once', () => {
    expect(useTeamStore.getState().addMember(bulbasaur)).toBe('added');
    expect(useTeamStore.getState().addMember(bulbasaur)).toBe(
      'already-in-team'
    );
    expect(useTeamStore.getState().members).toEqual([bulbasaur]);
  });

  it(`refuses a seventh Pokémon when the team already has ${MAX_TEAM_SIZE}`, () => {
    for (let id = 1; id <= MAX_TEAM_SIZE; id++) {
      useTeamStore.getState().addMember(makePokemon(id));
    }

    const result = useTeamStore.getState().addMember(makePokemon(7));

    expect(result).toBe('team-full');
    expect(useTeamStore.getState().members).toHaveLength(MAX_TEAM_SIZE);
  });

  it('removes a Pokémon from the team', () => {
    useTeamStore.getState().addMember(bulbasaur);
    useTeamStore.getState().addMember(charmander);

    useTeamStore.getState().removeMember(bulbasaur.id);

    expect(useTeamStore.getState().members).toEqual([charmander]);
  });

  it('never keeps more than six Pokémon when replacing the team', () => {
    useTeamStore
      .getState()
      .setTeam(Array.from({ length: 8 }, (_, index) => makePokemon(index + 1)));

    expect(useTeamStore.getState().members).toHaveLength(MAX_TEAM_SIZE);
  });

  it('remembers which saved team was loaded, until the team is cleared', () => {
    useTeamStore.getState().loadTeam({
      id: 'team-1',
      name: 'Kanto champions',
      pokemon: [bulbasaur, charmander],
    });

    expect(useTeamStore.getState()).toMatchObject({
      members: [bulbasaur, charmander],
      source: { id: 'team-1', name: 'Kanto champions' },
    });

    useTeamStore.getState().clearTeam();

    expect(useTeamStore.getState()).toMatchObject({
      members: [],
      source: null,
    });
  });

  describe('replaceMember', () => {
    it('swaps a member in place, or fills a free slot when nobody is replaced', () => {
      useTeamStore.setState({ members: [bulbasaur, charmander] });

      expect(
        useTeamStore.getState().replaceMember(bulbasaur.id, makePokemon(25))
      ).toBe(true);
      expect(useTeamStore.getState().replaceMember(null, makePokemon(7))).toBe(
        true
      );
      expect(
        useTeamStore.getState().members.map((member) => member.id)
      ).toEqual([25, 4, 7]);
    });

    it('refuses a Pokémon already in the team or a member that is not there', () => {
      useTeamStore.setState({ members: [bulbasaur, charmander] });

      expect(
        useTeamStore.getState().replaceMember(bulbasaur.id, charmander)
      ).toBe(false);
      expect(useTeamStore.getState().replaceMember(999, makePokemon(25))).toBe(
        false
      );
      expect(useTeamStore.getState().members).toEqual([bulbasaur, charmander]);
    });
  });

  describe('persistence', () => {
    it('restores a valid team from localStorage', async () => {
      localStorage.setItem(
        'poketeam-team',
        JSON.stringify({ state: { members: [charmander] }, version: 0 })
      );

      await useTeamStore.persist.rehydrate();

      expect(useTeamStore.getState().members).toEqual([charmander]);
      expect(useTeamStore.getState().hasHydrated).toBe(true);
    });

    it('ignores invalid data found in localStorage', async () => {
      localStorage.setItem(
        'poketeam-team',
        JSON.stringify({
          state: { members: [{ id: 'not-a-pokemon' }] },
          version: 0,
        })
      );

      await useTeamStore.persist.rehydrate();

      expect(useTeamStore.getState().members).toEqual([]);
    });
  });
});
