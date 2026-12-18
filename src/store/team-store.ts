import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { type PokemonSummary, PokemonSummarySchema } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE } from '@/schemas/team';

export { MAX_TEAM_SIZE };

export type AddMemberResult = 'added' | 'already-in-team' | 'team-full';

/** The saved team (in the database) that the current draft was loaded from or saved as. */
export interface TeamSource {
  id: string;
  name: string;
}

interface TeamState {
  members: PokemonSummary[];
  source: TeamSource | null;
  /** False until the team has been read back from localStorage. */
  hasHydrated: boolean;
  addMember: (pokemon: PokemonSummary) => AddMemberResult;
  removeMember: (pokemonId: number) => void;
  clearTeam: () => void;
  /** Replaces the whole team, e.g. to undo a clear. */
  setTeam: (members: PokemonSummary[]) => void;
  /** Copies a saved team into the builder. */
  loadTeam: (team: TeamSource & { pokemon: PokemonSummary[] }) => void;
  setSource: (source: TeamSource | null) => void;
  /**
   * Puts `pokemon` in place of the member `replacedId`, keeping its position,
   * or in a free slot when `replacedId` is null. Returns false if it isn't possible.
   */
  replaceMember: (
    replacedId: number | null,
    pokemon: PokemonSummary
  ) => boolean;
}

const PersistedTeamSchema = z.object({
  members: z.array(PokemonSummarySchema).max(MAX_TEAM_SIZE),
  source: z
    .object({ id: z.string().min(1), name: z.string() })
    .nullable()
    .optional(),
});

/**
 * The team currently being built. It is shared by the details page, the
 * topbar counter and the team page, and survives a page refresh.
 */
export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      members: [],
      source: null,
      hasHydrated: false,

      addMember: (pokemon) => {
        const { members } = get();

        if (members.some((member) => member.id === pokemon.id)) {
          return 'already-in-team';
        }
        if (members.length >= MAX_TEAM_SIZE) {
          return 'team-full';
        }

        set({ members: [...members, pokemon] });
        return 'added';
      },

      removeMember: (pokemonId) => {
        set((state) => ({
          members: state.members.filter((member) => member.id !== pokemonId),
        }));
      },

      clearTeam: () => {
        set({ members: [], source: null });
      },

      setTeam: (members) => {
        set({ members: members.slice(0, MAX_TEAM_SIZE) });
      },

      loadTeam: ({ id, name, pokemon }) => {
        set({ members: pokemon.slice(0, MAX_TEAM_SIZE), source: { id, name } });
      },

      setSource: (source) => {
        set({ source });
      },

      replaceMember: (replacedId, pokemon) => {
        const { members } = get();

        if (members.some((member) => member.id === pokemon.id)) {
          return false;
        }
        if (replacedId === null) {
          if (members.length >= MAX_TEAM_SIZE) {
            return false;
          }
          set({ members: [...members, pokemon] });
          return true;
        }
        if (!members.some((member) => member.id === replacedId)) {
          return false;
        }

        set({
          members: members.map((member) =>
            member.id === replacedId ? pokemon : member
          ),
        });
        return true;
      },
    }),
    {
      name: 'poketeam-team',
      // Rehydration is triggered by <StoreInitializer /> after the first render,
      // so the server HTML and the first client render match.
      skipHydration: true,
      partialize: (state) => ({ members: state.members, source: state.source }),
      // localStorage can be edited by hand or contain an old format: validate it.
      merge: (persistedState, currentState) => {
        const result = PersistedTeamSchema.safeParse(persistedState);
        return {
          ...currentState,
          members: result.success ? result.data.members : [],
          source: result.success ? (result.data.source ?? null) : null,
        };
      },
      onRehydrateStorage: () => () => {
        useTeamStore.setState({ hasHydrated: true });
      },
    }
  )
);
