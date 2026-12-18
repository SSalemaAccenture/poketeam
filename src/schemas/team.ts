import { z } from 'zod';

import { POKEDEX_SIZE, PokemonSummarySchema } from '@/schemas/pokemon';

export const MAX_TEAM_SIZE = 6;
export const MAX_SAVED_TEAMS = 20;

export const TeamNameSchema = z
  .string()
  .trim()
  .min(1, 'Give your team a name')
  .max(40, 'Team name must be at most 40 characters');

export const TeamPokemonIdsSchema = z
  .array(z.number().int().min(1).max(POKEDEX_SIZE))
  .min(1, 'A team needs at least one Pokémon')
  .max(MAX_TEAM_SIZE, `A team has at most ${MAX_TEAM_SIZE} Pokémon`)
  .refine(
    (ids) => new Set(ids).size === ids.length,
    'A Pokémon can only appear once in a team'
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
      message: 'Nothing to update',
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
