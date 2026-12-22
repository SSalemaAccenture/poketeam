import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sendToProfessorOak } from '@/lib/api/professor-oak';
import { type ChatEntry, toChatHistory, useOakStore } from '@/store/oak-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('@/lib/api/professor-oak', () => ({ sendToProfessorOak: vi.fn() }));

const [bulbasaur, charmander] = pokemonSummaries;

function oakEntry(
  overrides: Partial<Extract<ChatEntry, { role: 'assistant' }>> = {}
): ChatEntry {
  return {
    id: 2,
    role: 'assistant',
    content: 'Here you go!',
    swaps: [],
    newTeam: null,
    appliedSwaps: [],
    teamLoaded: false,
    ...overrides,
  };
}

describe('toChatHistory', () => {
  it("writes Oak's proposals out so he remembers them", () => {
    const history = toChatHistory(
      [
        { id: 1, role: 'user', content: 'Build me a team' },
        oakEntry({
          swaps: [
            { replace: bulbasaur, with: charmander, reason: 'Fire power' },
          ],
          newTeam: {
            name: 'Starters',
            members: [{ pokemon: bulbasaur, reason: 'Grass' }],
          },
        }),
      ],
      'fr'
    );

    // Names in the language of the conversation.
    expect(history).toEqual([
      { role: 'user', content: 'Build me a team' },
      {
        role: 'assistant',
        content:
          'Here you go!\n[Suggested: replace Bulbizarre with Salamèche]\n[Proposed team "Starters": Bulbizarre]',
      },
    ]);
  });

  it('keeps the most recent messages, starting with the trainer', () => {
    const entries: ChatEntry[] = Array.from({ length: 14 }, (_, index) =>
      index % 2 === 0
        ? { id: index, role: 'user', content: `Question ${index}` }
        : oakEntry({ id: index, content: `Answer ${index}` })
    );

    const history = toChatHistory(entries, 'en');

    expect(history.length).toBeLessThanOrEqual(12);
    expect(history[0].role).toBe('user');
    expect(history.at(-1)?.content).toBe('Answer 13');
  });
});

describe('useOakStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useOakStore.setState({
      isOpen: false,
      entries: [],
      status: 'idle',
      error: null,
      remainingRequests: null,
    });
  });

  it("sends the trainer's message with the current team and stores the answer", async () => {
    vi.mocked(sendToProfessorOak).mockResolvedValue({
      message: 'Hello there!',
      swaps: [],
      newTeam: null,
      remainingRequests: 19,
    });

    await useOakStore
      .getState()
      .send('  Hi Professor!  ', { teamIds: [1, 4], locale: 'fr' });

    expect(sendToProfessorOak).toHaveBeenCalledWith({
      messages: [{ role: 'user', content: 'Hi Professor!' }],
      teamIds: [1, 4],
      locale: 'fr',
    });
    expect(useOakStore.getState()).toMatchObject({
      status: 'idle',
      remainingRequests: 19,
      entries: [
        { role: 'user', content: 'Hi Professor!' },
        { role: 'assistant', content: 'Hello there!' },
      ],
    });
  });

  it('keeps the message and lets the trainer retry after an error', async () => {
    const quotaError = new Error('Professor Oak needs a break');
    vi.mocked(sendToProfessorOak)
      .mockRejectedValueOnce(quotaError)
      .mockResolvedValueOnce({
        message: 'Back!',
        swaps: [],
        newTeam: null,
        remainingRequests: 18,
      });

    await useOakStore.getState().send('Hi', { teamIds: [], locale: 'en' });
    expect(useOakStore.getState()).toMatchObject({
      status: 'error',
      error: quotaError,
    });

    await useOakStore.getState().retry({ teamIds: [], locale: 'en' });

    expect(sendToProfessorOak).toHaveBeenCalledTimes(2);
    expect(
      useOakStore.getState().entries.map((entry) => entry.content)
    ).toEqual(['Hi', 'Back!']);
  });
});
