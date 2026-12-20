// @vitest-environment node
import { ObjectId } from 'mongodb';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET, POST } from '@/app/api/teams/route';
import { getSession } from '@/lib/server/session';
import {
  countTeams,
  createTeam,
  listTeams,
  type TeamDocument,
} from '@/lib/server/teams';

vi.mock('@/lib/server/session', () => ({ getSession: vi.fn() }));
vi.mock('@/lib/server/teams', () => ({
  listTeams: vi.fn(),
  countTeams: vi.fn(),
  createTeam: vi.fn(),
  // Skips the PokéAPI lookup: the test only checks what the route does.
  toSavedTeam: async (team: TeamDocument & { _id: ObjectId }) => ({
    id: team._id.toHexString(),
    name: team.name,
    pokemonIds: team.pokemonIds,
  }),
}));

const userId = new ObjectId().toHexString();

function makeTeam(name: string, pokemonIds: number[]) {
  const now = new Date();
  return {
    _id: new ObjectId(),
    userId: new ObjectId(userId),
    name,
    pokemonIds,
    createdAt: now,
    updatedAt: now,
  };
}

function postRequest(body: unknown) {
  return new Request('http://localhost/api/teams', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('/api/teams', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getSession).mockResolvedValue({
      userId,
      username: 'ash',
      version: 0,
    });
    vi.mocked(countTeams).mockResolvedValue(0);
  });

  it('refuses visitors who are not logged in', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    expect((await GET()).status).toBe(401);
    expect(
      (await POST(postRequest({ name: 'Team', pokemonIds: [25] }))).status
    ).toBe(401);
    expect(createTeam).not.toHaveBeenCalled();
  });

  it("lists only the logged-in user's teams", async () => {
    vi.mocked(listTeams).mockResolvedValue([
      makeTeam('Kanto champions', [6, 25]),
    ]);

    const response = await GET();

    expect(listTeams).toHaveBeenCalledWith(userId);
    expect(await response.json()).toMatchObject({
      teams: [{ name: 'Kanto champions', pokemonIds: [6, 25] }],
    });
  });

  it('saves a new team for the logged-in user', async () => {
    vi.mocked(createTeam).mockImplementation(async (_, input) =>
      makeTeam(input.name, input.pokemonIds)
    );

    const response = await POST(
      postRequest({ name: ' Rain team ', pokemonIds: [130, 25] })
    );

    expect(response.status).toBe(201);
    expect(createTeam).toHaveBeenCalledWith(userId, {
      name: 'Rain team',
      pokemonIds: [130, 25],
    });
    expect((await response.json()).team.name).toBe('Rain team');
  });

  it('rejects an invalid team', async () => {
    const response = await POST(
      postRequest({ name: 'Clones', pokemonIds: [25, 25] })
    );

    expect(response.status).toBe(400);
    expect((await response.json()).fieldErrors.pokemonIds).toEqual([
      'A Pokémon can only appear once in a team',
    ]);
    expect(createTeam).not.toHaveBeenCalled();
  });

  it('limits the number of saved teams', async () => {
    vi.mocked(countTeams).mockResolvedValue(20);

    const response = await POST(
      postRequest({ name: 'One more', pokemonIds: [25] })
    );

    expect(response.status).toBe(409);
    expect(createTeam).not.toHaveBeenCalled();
  });
});
