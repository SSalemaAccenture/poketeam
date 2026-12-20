// @vitest-environment node
import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, PATCH } from '@/app/api/teams/[id]/route';
import { getSession } from '@/lib/server/session';
import { deleteTeam, updateTeam } from '@/lib/server/teams';

vi.mock('@/lib/server/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/server/teams', async (importOriginal) => ({
  // Keep the real id parsing.
  parseTeamId: (await importOriginal<typeof import('@/lib/server/teams')>())
    .parseTeamId,
  updateTeam: vi.fn(),
  deleteTeam: vi.fn(),
  toSavedTeam: async (team: { _id: ObjectId; name: string }) => ({
    id: team._id.toHexString(),
    name: team.name,
  }),
}));

const userId = new ObjectId().toHexString();
const teamId = new ObjectId();

function context(id: string) {
  return { params: Promise.resolve({ id }) };
}

function patchRequest(body: unknown) {
  return new Request(`http://localhost/api/teams/${teamId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('/api/teams/:id', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getSession).mockResolvedValue({
      userId,
      username: 'ash',
      version: 0,
    });
  });

  it('renames a team of the logged-in user', async () => {
    const now = new Date();
    vi.mocked(updateTeam).mockResolvedValue({
      _id: teamId,
      userId: new ObjectId(userId),
      name: 'New name',
      pokemonIds: [25],
      createdAt: now,
      updatedAt: now,
    });

    const response = await PATCH(
      patchRequest({ name: 'New name' }),
      context(teamId.toHexString())
    );

    expect(response.status).toBe(200);
    expect(updateTeam).toHaveBeenCalledWith(userId, teamId, {
      name: 'New name',
    });
  });

  it("answers 404 for another user's team", async () => {
    vi.mocked(updateTeam).mockResolvedValue(null);

    const response = await PATCH(
      patchRequest({ name: 'Stolen' }),
      context(teamId.toHexString())
    );

    expect(response.status).toBe(404);
  });

  it('answers 404 for an id that is not a valid ObjectId', async () => {
    const response = await DELETE(
      new Request('http://localhost'),
      context('not-an-id')
    );

    expect(response.status).toBe(404);
    expect(deleteTeam).not.toHaveBeenCalled();
  });

  it('deletes a team', async () => {
    vi.mocked(deleteTeam).mockResolvedValue(true);

    const response = await DELETE(
      new Request('http://localhost'),
      context(teamId.toHexString())
    );

    expect(response.status).toBe(204);
    expect(deleteTeam).toHaveBeenCalledWith(userId, teamId);
  });

  it('refuses visitors who are not logged in', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    const response = await DELETE(
      new Request('http://localhost'),
      context(teamId.toHexString())
    );

    expect(response.status).toBe(401);
    expect(deleteTeam).not.toHaveBeenCalled();
  });
});
