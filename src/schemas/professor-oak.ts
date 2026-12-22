import { z } from 'zod';

import { LOCALES } from '@/lib/i18n/config';
import { POKEDEX_SIZE, PokemonSummarySchema } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE } from '@/schemas/team';

export const OAK_MESSAGES_PER_HOUR = 20;
/** Global cap for all users together, so the API bill stays bounded. */
export const OAK_MESSAGES_PER_DAY = 300;
export const MAX_TRAINER_MESSAGE_LENGTH = 500;
export const MAX_CHAT_HISTORY = 12;

const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000),
});

/** Body of `POST /api/professor-oak`: the conversation so far, the current team and the language to answer in. */
export const OakRequestSchema = z.object({
  messages: z
    .array(ChatMessageSchema)
    .min(1)
    .max(MAX_CHAT_HISTORY)
    .refine(
      (messages) => messages[0].role === 'user',
      'The conversation must start with the trainer'
    )
    .refine(
      (messages) => messages.at(-1)?.role === 'user',
      'The last message must come from the trainer'
    )
    .refine(
      (messages) =>
        messages.every(
          (message) =>
            message.role === 'assistant' ||
            message.content.length <= MAX_TRAINER_MESSAGE_LENGTH
        ),
      `Messages are limited to ${MAX_TRAINER_MESSAGE_LENGTH} characters`
    ),
  teamIds: z
    .array(z.number().int().min(1).max(POKEDEX_SIZE))
    .max(MAX_TEAM_SIZE)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'A Pokémon can only appear once'
    ),
  locale: z.enum(LOCALES),
});

/**
 * Shape Claude must answer with (structured output). It is deliberately loose:
 * our own rules (Kanto only, no duplicates…) are applied afterwards, so one bad
 * suggestion is dropped instead of failing the whole answer.
 */
export const OakAnswerSchema = z.object({
  message: z
    .string()
    .describe(
      "Your reply in Professor Oak's voice: one to four short, friendly sentences."
    ),
  swaps: z
    .array(
      z.object({
        replacePokemonId: z
          .number()
          .int()
          .nullable()
          .describe(
            'Pokédex number of the current team member to replace, or null to fill an empty slot.'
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
    .describe(
      "One or two changes to the trainer's CURRENT team, only when they ask you to review or improve it. Otherwise an empty array."
    ),
  newTeam: z
    .object({
      name: z.string().describe('A short, catchy team name.'),
      members: z
        .array(
          z.object({
            pokemonId: z.number().int().describe('Pokédex number (1 to 151).'),
            reason: z
              .string()
              .describe("A few words on this Pokémon's role in the team."),
          })
        )
        .describe('Up to six different Pokémon.'),
    })
    .nullable()
    .describe(
      'A complete new team, only when the trainer asks you to build or suggest one. Otherwise null.'
    ),
});

const SwapSchema = z.object({
  replace: PokemonSummarySchema.nullable(),
  with: PokemonSummarySchema,
  reason: z.string(),
});

const NewTeamSchema = z.object({
  name: z.string(),
  members: z.array(
    z.object({ pokemon: PokemonSummarySchema, reason: z.string() })
  ),
});

/** What the browser receives: validated suggestions resolved into Pokémon details. */
export const OakResponseSchema = z.object({
  message: z.string(),
  swaps: z.array(SwapSchema),
  newTeam: NewTeamSchema.nullable(),
  remainingRequests: z.number().int().nonnegative(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type OakRequest = z.infer<typeof OakRequestSchema>;
export type OakAnswer = z.infer<typeof OakAnswerSchema>;
export type OakSwap = z.infer<typeof SwapSchema>;
export type OakNewTeam = z.infer<typeof NewTeamSchema>;
export type OakResponse = z.infer<typeof OakResponseSchema>;
