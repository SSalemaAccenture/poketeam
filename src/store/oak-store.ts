import { create } from 'zustand';

import { sendToProfessorOak } from '@/lib/api/professor-oak';
import type { Locale } from '@/lib/i18n/config';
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

/** What Oak needs to know besides the conversation. */
export interface OakContext {
  /** The current team, so Oak knows what the trainer has. */
  teamIds: number[];
  /** Oak answers in this language. */
  locale: Locale;
}

interface OakState {
  isOpen: boolean;
  entries: ChatEntry[];
  status: 'idle' | 'loading' | 'error';
  /** Translated by the chat, in the user's language. */
  error: unknown;
  remainingRequests: number | null;
  open: () => void;
  close: () => void;
  send: (content: string, context: OakContext) => Promise<void>;
  /** Sends the conversation again after an error. */
  retry: (context: OakContext) => Promise<void>;
  markSwapApplied: (entryId: number, pokemonId: number) => void;
  markTeamLoaded: (entryId: number) => void;
  reset: () => void;
}

let nextId = 1;

/**
 * Turns the chat into the history sent to the API. Oak's proposals are written
 * out in words, with the names of the conversation's language, so he remembers
 * them in follow-up questions.
 */
export function toChatHistory(
  entries: ChatEntry[],
  locale: Locale
): ChatMessage[] {
  const messages = entries.map((entry): ChatMessage => {
    if (entry.role === 'user') {
      return { role: 'user', content: entry.content };
    }

    const notes = [
      ...entry.swaps.map(
        (swap) =>
          `[Suggested: ${swap.replace ? `replace ${swap.replace.names[locale]} with` : 'add'} ${swap.with.names[locale]}]`
      ),
      entry.newTeam
        ? `[Proposed team "${entry.newTeam.name}": ${entry.newTeam.members
            .map((member) => member.pokemon.names[locale])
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
  async function request({ teamIds, locale }: OakContext) {
    set({ status: 'loading', error: null });

    try {
      const response = await sendToProfessorOak({
        messages: toChatHistory(get().entries, locale),
        teamIds,
        locale,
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
      set({ status: 'error', error });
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

    send: async (content, context) => {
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
      await request(context);
    },

    retry: async (context) => {
      if (get().entries.at(-1)?.role === 'user') {
        await request(context);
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
