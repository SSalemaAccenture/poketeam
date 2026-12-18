import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SavedTeamsList } from '@/components/team/SavedTeamsList';
import { deleteSavedTeam, fetchSavedTeams } from '@/lib/api/teams';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('@/lib/api/teams', () => ({
  fetchSavedTeams: vi.fn(),
  updateSavedTeam: vi.fn(),
  deleteSavedTeam: vi.fn(),
}));
vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));

const [bulbasaur, charmander, pikachu] = pokemonSummaries;
const now = new Date().toISOString();
const starters = {
  id: 'team-1',
  name: 'Starters',
  pokemon: [bulbasaur, charmander],
  createdAt: now,
  updatedAt: now,
};
const electric = {
  ...starters,
  id: 'team-2',
  name: 'Electric',
  pokemon: [pikachu],
};

describe('SavedTeamsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTeamStore.setState({ members: [], source: null, hasHydrated: true });
  });

  it('shows the saved teams once loaded', async () => {
    vi.mocked(fetchSavedTeams).mockResolvedValue([starters, electric]);

    render(<SavedTeamsList />);

    expect(
      screen.getByRole('status', { name: 'Loading your teams' })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Starters' })
    ).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Electric' })).toBeVisible();
    expect(screen.getByText('2 of 20 saved teams')).toBeVisible();
    expect(
      screen.getByRole('img', { name: 'Grade D, 30 out of 100' })
    ).toBeVisible();
  });

  it('shows an empty state when nothing is saved', async () => {
    vi.mocked(fetchSavedTeams).mockResolvedValue([]);

    render(<SavedTeamsList />);

    expect(
      await screen.findByRole('heading', { name: 'No saved teams yet' })
    ).toBeVisible();
  });

  it('lets the user retry after an error', async () => {
    vi.mocked(fetchSavedTeams)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce([starters]);

    render(<SavedTeamsList />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network error');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: 'Starters' })
    ).toBeVisible();
  });

  it('loads a saved team into the builder', async () => {
    vi.mocked(fetchSavedTeams).mockResolvedValue([starters]);
    render(<SavedTeamsList />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'Load into builder' })
    );

    expect(useTeamStore.getState()).toMatchObject({
      members: [bulbasaur, charmander],
      source: { id: 'team-1', name: 'Starters' },
    });
  });

  it('deletes a team after confirmation', async () => {
    vi.mocked(fetchSavedTeams).mockResolvedValue([starters, electric]);
    vi.mocked(deleteSavedTeam).mockResolvedValue();
    render(<SavedTeamsList />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete Starters' })
    );
    expect(deleteSavedTeam).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));

    await waitFor(() =>
      expect(
        screen.queryByRole('heading', { name: 'Starters' })
      ).not.toBeInTheDocument()
    );
    expect(deleteSavedTeam).toHaveBeenCalledWith('team-1');
  });
});
