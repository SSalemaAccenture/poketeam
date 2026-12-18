import 'server-only';

import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

import { formatPokemonName } from '@/lib/pokemon';
import { getAnthropicConfig } from '@/lib/server/env';
import { analyzeTeam } from '@/lib/type-chart';
import { type CoachAnswer, CoachAnswerSchema } from '@/schemas/coach';
import type { PokemonSummary } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE } from '@/schemas/team';

const SYSTEM_PROMPT = `You are Professor Oak, the Pokémon professor from Pallet Town.
You coach beginner trainers who build teams using only first-generation Pokémon (Pokédex #1 to #151).

Rules:
- Base your advice on the team and the type analysis you receive. Do not invent types or matchups.
- Only suggest Pokémon numbered 1 to 151 that are not already in the team.
- Suggest one or two changes. When the team has empty slots, prefer filling them (replacePokemonId: null).
- Be warm, encouraging and short. Use plain English and avoid competitive battle jargon.`;

let client: Anthropic | undefined;

function getClient(): Anthropic {
  // The SDK reads nothing from the browser: this file only runs on the server.
  client ??= new Anthropic({
    apiKey: getAnthropicConfig().apiKey,
    maxRetries: 1,
    timeout: 30_000,
  });
  return client;
}

/** Builds the facts Claude reasons about. They come from our own data, never from free text. */
export function buildCoachPrompt(team: PokemonSummary[]): string {
  const { threats, uncoveredTypes } = analyzeTeam(team);

  const facts = {
    team: team.map((pokemon) => ({
      pokedexNumber: pokemon.id,
      name: formatPokemonName(pokemon.name),
      types: pokemon.types,
    })),
    emptySlots: MAX_TEAM_SIZE - team.length,
    typeAnalysis: {
      biggestThreats: threats.map((threat) => ({
        attackingType: threat.type,
        membersWeak: threat.weak,
        membersResisting: threat.resistant,
      })),
      typesTheTeamCannotHitSuperEffectively: uncoveredTypes,
    },
  };

  return `Here is my team and its type analysis:\n${JSON.stringify(facts, null, 2)}\n\nHow can I improve it?`;
}

/** Asks Claude for advice. The answer is validated against CoachAnswerSchema by the SDK. */
export async function askProfessorOak(
  team: PokemonSummary[]
): Promise<CoachAnswer> {
  const message = await getClient().messages.parse({
    model: getAnthropicConfig().model,
    max_tokens: 1024,
    // Extended thinking would use most of the token budget (and several seconds)
    // for a few sentences of advice: a direct answer is fast and good enough here.
    thinking: { type: 'disabled' },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildCoachPrompt(team) }],
    output_config: { format: zodOutputFormat(CoachAnswerSchema) },
  });

  if (!message.parsed_output) {
    throw new Error(
      `Professor Oak returned no advice (stop reason: ${message.stop_reason})`
    );
  }

  return message.parsed_output;
}
