import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SaveTeamPanel } from '@/components/team/SaveTeamPanel';
import { ApiError } from '@/lib/api/client';
import { saveTeam, updateSavedTeam } from '@/lib/api/teams';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('@/lib/api/teams', () => ({
  saveTeam: vi.fn(),
  updateSavedTeam: vi.fn(),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

const [bulbasaur, charmander] = pokemonSummaries;

function savedTeam(id: string, name: string) {
  const now = new Date().toISOString();
  return {
    id,
    name,
    pokemon: [bulbasaur, charmander],
    createdAt: now,
    updatedAt: now,
  };
}

describe('SaveTeamPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTeamStore.setState({
      members: [bulbasaur, charmander],
      source: null,
      hasHydrated: true,
    });
    useAuthStore.setState({
      user: { id: 'user-1', username: 'ash' },
      status: 'authenticated',
      error: null,
    });
  });

  it('asks visitors to log in before saving', () => {
    useAuthStore.setState({ user: null, status: 'anonymous' });

    render(<SaveTeamPanel />);

    expect(
      screen.getByRole('link', { name: 'Log in to save' })
    ).toHaveAttribute('href', '/login?next=/team');
  });

  it('requires a team name', async () => {
    render(<SaveTeamPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));

    expect(await screen.findByText('Give your team a name')).toBeVisible();
    expect(saveTeam).not.toHaveBeenCalled();
  });

  it('saves the current Pokémon and links the draft to the saved team', async () => {
    vi.mocked(saveTeam).mockResolvedValue(savedTeam('team-1', 'Starters'));
    render(<SaveTeamPanel />);

    fireEvent.change(screen.getByLabelText('Team name'), {
      target: { value: 'Starters' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));

    await waitFor(() =>
      expect(useTeamStore.getState().source).toEqual({
        id: 'team-1',
        name: 'Starters',
      })
    );
    expect(saveTeam).toHaveBeenCalledWith({
      name: 'Starters',
      pokemonIds: [1, 4],
    });
  });

  it('updates the saved team it was loaded from', async () => {
    useTeamStore.setState({ source: { id: 'team-1', name: 'Starters' } });
    vi.mocked(updateSavedTeam).mockResolvedValue(
      savedTeam('team-1', 'Starters')
    );
    render(<SaveTeamPanel />);

    expect(screen.getByLabelText('Team name')).toHaveValue('Starters');
    fireEvent.click(screen.getByRole('button', { name: 'Update team' }));

    await waitFor(() =>
      expect(updateSavedTeam).toHaveBeenCalledWith('team-1', {
        name: 'Starters',
        pokemonIds: [1, 4],
      })
    );
  });

  it('offers to save as new when the loaded team was deleted elsewhere', async () => {
    useTeamStore.setState({ source: { id: 'team-1', name: 'Starters' } });
    vi.mocked(updateSavedTeam).mockRejectedValue(
      new ApiError('Team not found', 404)
    );
    render(<SaveTeamPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Update team' }));

    expect(await screen.findByText(/no longer exists/)).toBeVisible();
    expect(useTeamStore.getState().source).toBeNull();
  });
});
