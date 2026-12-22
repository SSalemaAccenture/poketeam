// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { askProfessorOak, buildSystemPrompt } from '@/lib/server/professor-oak';
import type { PokemonSummary } from '@/schemas/pokemon';

const parseMock = vi.hoisted(() => vi.fn());

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { parse: parseMock };
  },
}));

const team: PokemonSummary[] = [
  {
    id: 6,
    names: { en: 'Charizard', fr: 'Dracaufeu' },
    types: ['fire', 'flying'],
    image: null,
  },
  {
    id: 130,
    names: { en: 'Gyarados', fr: 'Léviator' },
    types: ['water', 'flying'],
    image: null,
  },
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

  it('gives Claude the current team and our type analysis', () => {
    const prompt = buildSystemPrompt(team, 'en');

    expect(prompt).toContain('You are Professor Oak');
    expect(prompt).toContain('Always answer in English.');
    expect(prompt).toContain('"name": "Charizard"');
    expect(prompt).toContain('"emptySlots": 4');
    // Both members are Flying: Electric and Rock hit them super-effectively.
    expect(prompt).toContain('"attackingType": "electric"');
  });

  it('asks for French answers with the official French names', () => {
    const prompt = buildSystemPrompt(team, 'fr');

    expect(prompt).toContain('Always answer in French');
    expect(prompt).toContain('le Professeur Chen');
    expect(prompt).toContain('"name": "Dracaufeu"');
  });

  it('sends the conversation and asks for a structured answer', async () => {
    const answer = { message: 'Hello there!', swaps: [], newTeam: null };
    parseMock.mockResolvedValue({
      parsed_output: answer,
      stop_reason: 'end_turn',
    });
    const messages = [{ role: 'user' as const, content: 'Hi Professor!' }];

    await expect(askProfessorOak(messages, team, 'en')).resolves.toEqual(
      answer
    );

    const request = parseMock.mock.calls[0][0];
    expect(request.model).toBe('test-model');
    expect(request.messages).toEqual(messages);
    expect(request.thinking).toEqual({ type: 'disabled' });
    expect(request.output_config.format.type).toBe('json_schema');
  });

  it('fails when Claude returns no structured answer', async () => {
    parseMock.mockResolvedValue({
      parsed_output: null,
      stop_reason: 'max_tokens',
    });

    await expect(
      askProfessorOak([{ role: 'user', content: 'Hi' }], team, 'en')
    ).rejects.toThrow('max_tokens');
  });
});
