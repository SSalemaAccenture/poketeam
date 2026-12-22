import { z } from 'zod';

import type { ValidationMessage } from '@/schemas/errors';
import { POKEDEX_SIZE, PokemonSummarySchema } from '@/schemas/pokemon';

export const MAX_TEAM_SIZE = 6;
export const MAX_SAVED_TEAMS = 20;

export const TeamNameSchema = z
  .string()
  .trim()
  .min(1, 'teamNameRequired' satisfies ValidationMessage)
  .max(40, 'teamNameTooLong' satisfies ValidationMessage);

export const TeamPokemonIdsSchema = z
  .array(z.number().int().min(1).max(POKEDEX_SIZE))
  .min(1, 'teamNeedsPokemon' satisfies ValidationMessage)
  .max(MAX_TEAM_SIZE, 'teamTooBig' satisfies ValidationMessage)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    'duplicatePokemon' satisfies ValidationMessage
  );

/** Body of `POST /api/teams`. */
export const CreateTeamSchema = z.object({
  name: TeamNameSchema,
  pokemonIds: TeamPokemonIdsSchema,
});

/** Body of `PATCH /api/teams/:id`: rename the team, change its members, or both. */
export const UpdateTeamSchema = z
  .object({
    name: TeamNameSchema.optional(),
    pokemonIds: TeamPokemonIdsSchema.optional(),
  })
  .refine(
    (update) => update.name !== undefined || update.pokemonIds !== undefined,
    {
      message: 'nothingToUpdate' satisfies ValidationMessage,
    }
  );

/** A saved team as returned by the API, with the Pokémon details resolved. */
export const SavedTeamSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  pokemon: z.array(PokemonSummarySchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const SavedTeamResponseSchema = z.object({ team: SavedTeamSchema });
export const SavedTeamsResponseSchema = z.object({
  teams: z.array(SavedTeamSchema),
});

export type CreateTeamInput = z.infer<typeof CreateTeamSchema>;
export type UpdateTeamInput = z.infer<typeof UpdateTeamSchema>;
export type SavedTeam = z.infer<typeof SavedTeamSchema>;
