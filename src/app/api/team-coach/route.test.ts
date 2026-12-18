// @vitest-environment node
import { AnthropicError } from '@anthropic-ai/sdk';
import { ObjectId } from 'mongodb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/team-coach/route';
import { getPokemonSummaries } from '@/lib/api/pokemon';
import { consumeCoachRequest, refundCoachRequest } from '@/lib/server/ai-usage';
import { getSession } from '@/lib/server/session';
import { askProfessorOak } from '@/lib/server/team-coach';

vi.mock('@/lib/server/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/server/ai-usage', () => ({
  consumeCoachRequest: vi.fn(),
  refundCoachRequest: vi.fn(),
}));
vi.mock('@/lib/server/team-coach', () => ({ askProfessorOak: vi.fn() }));
vi.mock('@/lib/api/pokemon', () => ({ getPokemonSummaries: vi.fn() }));

const usageId = new ObjectId();

function summary(id: number, name: string) {
  return { id, name, types: ['normal' as const], image: null };
}

function coachRequest(pokemonIds: number[]) {
  return new Request('http://localhost/api/team-coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pokemonIds }),
  });
}

describe('POST /api/team-coach', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    vi.mocked(getSession).mockResolvedValue({
      userId: 'user-1',
      username: 'ash',
    });
    vi.mocked(consumeCoachRequest).mockResolvedValue({
      allowed: true,
      remaining: 9,
      usageId,
    });
    vi.mocked(getPokemonSummaries).mockImplementation(async (ids) =>
      ids.map((id) => summary(id, `pokemon-${id}`))
    );
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is unavailable when no API key is configured', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '');

    expect((await POST(coachRequest([25]))).status).toBe(503);
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it('is reserved to logged-in users', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    expect((await POST(coachRequest([25]))).status).toBe(401);
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it('stops users who used their hourly quota', async () => {
    vi.mocked(consumeCoachRequest).mockResolvedValue({
      allowed: false,
      remaining: 0,
    });

    expect((await POST(coachRequest([25]))).status).toBe(429);
    expect(askProfessorOak).not.toHaveBeenCalled();
  });

  it('returns the advice with only the suggestions that make sense', async () => {
    vi.mocked(askProfessorOak).mockResolvedValue({
      summary: '  Watch out for Ground attacks. ',
      suggestions: [
        {
          replacePokemonId: 25,
          withPokemonId: 999,
          reason: 'Not a Kanto Pokémon.',
        },
        {
          replacePokemonId: 25,
          withPokemonId: 131,
          reason: 'Lapras resists Ice.',
        },
      ],
    });

    const response = await POST(coachRequest([6, 25]));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      summary: 'Watch out for Ground attacks.',
      suggestions: [
        {
          replace: summary(25, 'pokemon-25'),
          with: summary(131, 'pokemon-131'),
          reason: 'Lapras resists Ice.',
        },
      ],
      remainingRequests: 9,
    });
  });

  it.each([
    ['the API fails', new AnthropicError('Overloaded')],
    [
      'the answer is incomplete',
      new Error('Professor Oak returned no advice (stop reason: max_tokens)'),
    ],
  ])('answers 502 and gives the request back when %s', async (_, error) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(askProfessorOak).mockRejectedValue(error);

    const response = await POST(coachRequest([25]));

    expect(response.status).toBe(502);
    expect((await response.json()).error).toMatch(
      /Professor Oak could not answer/
    );
    expect(refundCoachRequest).toHaveBeenCalledWith(usageId);
  });
});
