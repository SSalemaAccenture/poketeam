// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/professor-oak/route';
import { getPokemonSummaries } from '@/lib/api/pokemon';
import { consumeOakRequest, refundOakRequest } from '@/lib/server/ai-usage';
import { askProfessorOak } from '@/lib/server/professor-oak';
import { getSession } from '@/lib/server/session';

vi.mock('@/lib/server/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/server/ai-usage', () => ({
  consumeOakRequest: vi.fn(),
  refundOakRequest: vi.fn(),
}));
vi.mock('@/lib/server/professor-oak', () => ({ askProfessorOak: vi.fn() }));
vi.mock('@/lib/api/pokemon', () => ({ getPokemonSummaries: vi.fn() }));

const counterIds = ['oak:user:user-1:0', 'oak:global:0'];

function summary(id: number) {
  return {
    id,
    names: { en: `Pokémon ${id}`, fr: `Pokémon ${id}` },
    types: ['normal' as const],
    image: null,
  };
}

function oakRequest(body: unknown) {
  return new Request('http://localhost/api/professor-oak', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const askToBuild = {
  messages: [{ role: 'user', content: 'Build me a water team' }],
  teamIds: [6, 25],
  locale: 'en',
};

describe('POST /api/professor-oak', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    vi.mocked(getSession).mockResolvedValue({
      userId: 'user-1',
      username: 'ash',
      version: 0,
    });
    vi.mocked(consumeOakRequest).mockResolvedValue({
      allowed: true,
      remaining: 19,
      counterIds,
    });
    vi.mocked(getPokemonSummaries).mockImplementation(async (ids) =>
      ids.map(summary)
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is unavailable when no API key is configured', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '');

    expect((await POST(oakRequest(askToBuild))).status).toBe(503);
  });

  it('is reserved to logged-in users', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    expect((await POST(oakRequest(askToBuild))).status).toBe(401);
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it.each([
    [
      'a conversation ending with Oak',
      [
        { role: 'user', content: 'Hi' },
        { role: 'assistant', content: 'Hello!' },
      ],
    ],
    [
      'a message that is too long',
      [{ role: 'user', content: 'a'.repeat(501) }],
    ],
  ])('rejects %s', async (_, messages) => {
    const response = await POST(oakRequest({ messages, teamIds: [] }));

    expect(response.status).toBe(400);
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it('stops users who used their hourly quota', async () => {
    vi.mocked(consumeOakRequest).mockResolvedValue({
      allowed: false,
      code: 'oakHourlyLimit',
    });

    const response = await POST(oakRequest(askToBuild));

    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ code: 'oakHourlyLimit' });
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it('sends the conversation and the current team, and keeps only valid suggestions', async () => {
    vi.mocked(askProfessorOak).mockResolvedValue({
      message: ' Here is a splashy team! ',
      swaps: [
        { replacePokemonId: 25, withPokemonId: 999, reason: 'Not from Kanto.' },
        {
          replacePokemonId: 25,
          withPokemonId: 131,
          reason: 'Lapras is sturdy.',
        },
      ],
      newTeam: {
        name: 'Splash squad',
        members: [
          { pokemonId: 130, reason: 'Hits hard.' },
          { pokemonId: 130, reason: 'Duplicate.' },
          { pokemonId: 999, reason: 'Unknown.' },
        ],
      },
    });

    const response = await POST(oakRequest(askToBuild));

    expect(response.status).toBe(200);
    expect(askProfessorOak).toHaveBeenCalledWith(
      askToBuild.messages,
      [summary(6), summary(25)],
      'en'
    );
    expect(await response.json()).toEqual({
      message: 'Here is a splashy team!',
      swaps: [
        {
          replace: summary(25),
          with: summary(131),
          reason: 'Lapras is sturdy.',
        },
      ],
      newTeam: {
        name: 'Splash squad',
        members: [{ pokemon: summary(130), reason: 'Hits hard.' }],
      },
      remainingRequests: 19,
    });
  });

  it('answers 502 and gives the message back when Claude fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(askProfessorOak).mockRejectedValue(new Error('Overloaded'));

    const response = await POST(oakRequest(askToBuild));

    expect(response.status).toBe(502);
    expect(refundOakRequest).toHaveBeenCalledWith(counterIds);
  });
});
