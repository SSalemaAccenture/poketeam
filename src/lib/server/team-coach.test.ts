// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { askProfessorOak, buildCoachPrompt } from '@/lib/server/team-coach';
import type { PokemonSummary } from '@/schemas/pokemon';

const parseMock = vi.hoisted(() => vi.fn());

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { parse: parseMock };
  },
}));

const team: PokemonSummary[] = [
  { id: 6, name: 'charizard', types: ['fire', 'flying'], image: null },
  { id: 130, name: 'gyarados', types: ['water', 'flying'], image: null },
];

describe('Professor Oak', () => {
  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-key');
    vi.stubEnv('ANTHROPIC_MODEL', 'test-model');
    parseMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('sends the team and our type analysis to Claude', () => {
    const prompt = buildCoachPrompt(team);

    expect(prompt).toContain('"name": "Charizard"');
    expect(prompt).toContain('"emptySlots": 4');
    // Both members are Flying: Electric and Rock hit them super-effectively.
    expect(prompt).toContain('"attackingType": "electric"');
    expect(prompt).toContain('"attackingType": "rock"');
  });

  it('asks for a structured answer and returns it', async () => {
    const answer = { summary: 'Great start!', suggestions: [] };
    parseMock.mockResolvedValue({
      parsed_output: answer,
      stop_reason: 'end_turn',
    });

    await expect(askProfessorOak(team)).resolves.toEqual(answer);

    const request = parseMock.mock.calls[0][0];
    expect(request.model).toBe('test-model');
    expect(request.max_tokens).toBeLessThanOrEqual(1024);
    expect(request.thinking).toEqual({ type: 'disabled' });
    expect(request.output_config.format.type).toBe('json_schema');
  });

  it('fails when Claude returns no structured answer', async () => {
    parseMock.mockResolvedValue({
      parsed_output: null,
      stop_reason: 'max_tokens',
    });

    await expect(askProfessorOak(team)).rejects.toThrow('max_tokens');
  });
});
