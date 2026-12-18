import 'server-only';

import { type Collection, ObjectId, type WithId } from 'mongodb';

import { getPokemonSummaries } from '@/lib/api/pokemon';
import { ensureIndex, getDb } from '@/lib/server/db';
import type {
  CreateTeamInput,
  SavedTeam,
  UpdateTeamInput,
} from '@/schemas/team';

export interface TeamDocument {
  userId: ObjectId;
  name: string;
  pokemonIds: number[];
  createdAt: Date;
  updatedAt: Date;
}

async function getTeamsCollection(): Promise<Collection<TeamDocument>> {
  const teams = (await getDb()).collection<TeamDocument>('teams');
  // Every query filters by user and sorts by date: this index makes it fast.
  await ensureIndex(teams, { userId: 1, updatedAt: -1 });
  return teams;
}

/** Ids come from the URL: anything that isn't a valid ObjectId can't match a team. */
export function parseTeamId(id: string): ObjectId | null {
  return /^[a-f\d]{24}$/i.test(id) ? new ObjectId(id) : null;
}

/** Turns a database document into the API response, with Pokémon names and artwork. */
export async function toSavedTeam(
  team: WithId<TeamDocument>
): Promise<SavedTeam> {
  return {
    id: team._id.toHexString(),
    name: team.name,
    pokemon: await getPokemonSummaries(team.pokemonIds),
    createdAt: team.createdAt.toISOString(),
    updatedAt: team.updatedAt.toISOString(),
  };
}

// Every function takes the user id: a user can only ever read or change their own teams.

export async function listTeams(
  userId: string
): Promise<WithId<TeamDocument>[]> {
  const teams = await getTeamsCollection();
  return teams
    .find({ userId: new ObjectId(userId) })
    .sort({ updatedAt: -1 })
    .toArray();
}

export async function countTeams(userId: string): Promise<number> {
  const teams = await getTeamsCollection();
  return teams.countDocuments({ userId: new ObjectId(userId) });
}

export async function createTeam(
  userId: string,
  { name, pokemonIds }: CreateTeamInput
): Promise<WithId<TeamDocument>> {
  const teams = await getTeamsCollection();
  const now = new Date();
  const team = {
    userId: new ObjectId(userId),
    name,
    pokemonIds,
    createdAt: now,
    updatedAt: now,
  };
  const { insertedId } = await teams.insertOne(team);
  return { _id: insertedId, ...team };
}

/** Returns the updated team, or `null` if it doesn't exist or belongs to someone else. */
export async function updateTeam(
  userId: string,
  teamId: ObjectId,
  update: UpdateTeamInput
): Promise<WithId<TeamDocument> | null> {
  const teams = await getTeamsCollection();
  return teams.findOneAndUpdate(
    { _id: teamId, userId: new ObjectId(userId) },
    { $set: { ...update, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
}

/** Returns `false` if the team doesn't exist or belongs to someone else. */
export async function deleteTeam(
  userId: string,
  teamId: ObjectId
): Promise<boolean> {
  const teams = await getTeamsCollection();
  const { deletedCount } = await teams.deleteOne({
    _id: teamId,
    userId: new ObjectId(userId),
  });
  return deletedCount === 1;
}
