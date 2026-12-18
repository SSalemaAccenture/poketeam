import { z } from 'zod';

import { PokemonSummarySchema } from '@/schemas/pokemon';
import { TeamPokemonIdsSchema } from '@/schemas/team';

export const COACH_REQUESTS_PER_HOUR = 10;

/** Body of `POST /api/team-coach`. */
export const CoachRequestSchema = z.object({
  pokemonIds: TeamPokemonIdsSchema,
});

/**
 * Shape Claude must answer with (structured output). It is deliberately loose:
 * our own rules (Kanto only, no duplicates…) are applied afterwards, so one bad
 * suggestion is dropped instead of failing the whole answer.
 */
export const CoachAnswerSchema = z.object({
  summary: z
    .string()
    .describe(
      'Two or three friendly sentences about the team, its main weakness and its strengths.'
    ),
  suggestions: z
    .array(
      z.object({
        replacePokemonId: z
          .number()
          .int()
          .nullable()
          .describe(
            'Pokédex number of the team member to replace, or null to fill an empty slot.'
          ),
        withPokemonId: z
          .number()
          .int()
          .describe('Pokédex number (1 to 151) of the Pokémon to bring in.'),
        reason: z
          .string()
          .describe('One short sentence explaining why this change helps.'),
      })
    )
    .describe('One or two concrete changes to the team.'),
});

/** A suggestion once validated and resolved into Pokémon details, as sent to the browser. */
export const CoachSuggestionSchema = z.object({
  replace: PokemonSummarySchema.nullable(),
  with: PokemonSummarySchema,
  reason: z.string(),
});

export const CoachResponseSchema = z.object({
  summary: z.string(),
  suggestions: z.array(CoachSuggestionSchema),
  remainingRequests: z.number().int().nonnegative(),
});

export type CoachRequest = z.infer<typeof CoachRequestSchema>;
export type CoachAnswer = z.infer<typeof CoachAnswerSchema>;
export type CoachSuggestion = z.infer<typeof CoachSuggestionSchema>;
export type CoachResponse = z.infer<typeof CoachResponseSchema>;
