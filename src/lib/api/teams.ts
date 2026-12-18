import { z } from 'zod';

import { apiRequest } from '@/lib/api/client';
import {
  type CreateTeamInput,
  type SavedTeam,
  SavedTeamResponseSchema,
  SavedTeamsResponseSchema,
  type UpdateTeamInput,
} from '@/schemas/team';

export async function fetchSavedTeams(): Promise<SavedTeam[]> {
  const { teams } = await apiRequest('/api/teams', SavedTeamsResponseSchema);
  return teams;
}

export async function saveTeam(input: CreateTeamInput): Promise<SavedTeam> {
  const { team } = await apiRequest('/api/teams', SavedTeamResponseSchema, {
    method: 'POST',
    body: input,
  });
  return team;
}

export async function updateSavedTeam(
  id: string,
  update: UpdateTeamInput
): Promise<SavedTeam> {
  const { team } = await apiRequest(
    `/api/teams/${encodeURIComponent(id)}`,
    SavedTeamResponseSchema,
    { method: 'PATCH', body: update }
  );
  return team;
}

export async function deleteSavedTeam(id: string): Promise<void> {
  await apiRequest(`/api/teams/${encodeURIComponent(id)}`, z.null(), {
    method: 'DELETE',
  });
}
