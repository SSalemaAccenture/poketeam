import { create } from 'zustand';

import { sendToProfessorOak } from '@/lib/api/professor-oak';
import { formatPokemonName } from '@/lib/pokemon';
import {
  type ChatMessage,
  MAX_CHAT_HISTORY,
  type OakNewTeam,
  type OakSwap,
} from '@/schemas/professor-oak';

export interface TrainerEntry {
  id: number;
  role: 'user';
  content: string;
}

export interface OakEntry {
  id: number;
  role: 'assistant';
  content: string;
  swaps: OakSwap[];
  newTeam: OakNewTeam | null;
  /** Pokédex numbers of the swaps the trainer already applied. */
  appliedSwaps: number[];
  teamLoaded: boolean;
}

export type ChatEntry = TrainerEntry | OakEntry;

interface OakState {
  isOpen: boolean;
  entries: ChatEntry[];
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  remainingRequests: number | null;
  open: () => void;
  close: () => void;
  /** Sends a message, along with the current team so Oak knows what the trainer has. */
  send: (content: string, teamIds: number[]) => Promise<void>;
  /** Sends the conversation again after an error. */
  retry: (teamIds: number[]) => Promise<void>;
  markSwapApplied: (entryId: number, pokemonId: number) => void;
  markTeamLoaded: (entryId: number) => void;
  reset: () => void;
}

let nextId = 1;

export const REVIEW_PROMPT =
  'Can you review my current team and suggest improvements?';

/**
 * Turns the chat into the history sent to the API. Oak's proposals are written
 * out in words so he remembers them in follow-up questions.
 */
export function toChatHistory(entries: ChatEntry[]): ChatMessage[] {
  const messages = entries.map((entry): ChatMessage => {
    if (entry.role === 'user') {
      return { role: 'user', content: entry.content };
    }

    const notes = [
      ...entry.swaps.map(
        (swap) =>
          `[Suggested: ${swap.replace ? `replace ${formatPokemonName(swap.replace.name)} with` : 'add'} ${formatPokemonName(swap.with.name)}]`
      ),
      entry.newTeam
        ? `[Proposed team "${entry.newTeam.name}": ${entry.newTeam.members
            .map((member) => formatPokemonName(member.pokemon.name))
            .join(', ')}]`
        : '',
    ].filter(Boolean);

    return {
      role: 'assistant',
      content: [entry.content, ...notes].join('\n').slice(0, 2000),
    };
  });

  // Keep the most recent messages, starting with one from the trainer.
  const recent = messages.slice(-MAX_CHAT_HISTORY);
  const firstTrainerMessage = recent.findIndex(
    (message) => message.role === 'user'
  );
  return firstTrainerMessage === -1 ? [] : recent.slice(firstTrainerMessage);
}

export const useOakStore = create<OakState>()((set, get) => {
  async function request(teamIds: number[]) {
    set({ status: 'loading', error: null });

    try {
      const response = await sendToProfessorOak({
        messages: toChatHistory(get().entries),
        teamIds,
      });

      const answer: OakEntry = {
        id: nextId++,
        role: 'assistant',
        content: response.message,
        swaps: response.swaps,
        newTeam: response.newTeam,
        appliedSwaps: [],
        teamLoaded: false,
      };
      set((state) => ({
        entries: [...state.entries, answer],
        status: 'idle',
        remainingRequests: response.remainingRequests,
      }));
    } catch (error) {
      set({
        status: 'error',
        error:
          error instanceof Error
            ? error.message
            : 'Professor Oak could not answer.',
      });
    }
  }

  return {
    isOpen: false,
    entries: [],
    status: 'idle',
    error: null,
    remainingRequests: null,

    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),

    send: async (content, teamIds) => {
      const text = content.trim();
      if (text === '' || get().status === 'loading') {
        return;
      }

      set((state) => ({
        entries: [
          ...state.entries,
          { id: nextId++, role: 'user', content: text },
        ],
      }));
      await request(teamIds);
    },

    retry: async (teamIds) => {
      if (get().entries.at(-1)?.role === 'user') {
        await request(teamIds);
      }
    },

    markSwapApplied: (entryId, pokemonId) => {
      set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === entryId && entry.role === 'assistant'
            ? { ...entry, appliedSwaps: [...entry.appliedSwaps, pokemonId] }
            : entry
        ),
      }));
    },

    markTeamLoaded: (entryId) => {
      set((state) => ({
        entries: state.entries.map((entry) =>
          entry.id === entryId && entry.role === 'assistant'
            ? { ...entry, teamLoaded: true }
            : entry
        ),
      }));
    },

    reset: () => set({ entries: [], status: 'idle', error: null }),
  };
});
