import { fireEvent, render, screen } from '@testing-library/react';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AddToTeamButton } from '@/components/team/AddToTeamButton';
import { MAX_TEAM_SIZE, useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));

const [bulbasaur] = pokemonSummaries;

describe('AddToTeamButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTeamStore.setState({ members: [], hasHydrated: true });
  });

  it('adds the Pokémon to the team and confirms it', () => {
    render(<AddToTeamButton pokemon={bulbasaur} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add to team' }));

    expect(useTeamStore.getState().members).toEqual([bulbasaur]);
    expect(toast.success).toHaveBeenCalledWith(
      'Bulbasaur joined your team!',
      expect.anything()
    );
    expect(screen.getByRole('button', { name: /In your team/ })).toBeVisible();
  });

  it('removes the Pokémon when it is already in the team', () => {
    useTeamStore.setState({ members: [bulbasaur] });
    render(<AddToTeamButton pokemon={bulbasaur} variant="compact" />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Bulbasaur from team' })
    );

    expect(useTeamStore.getState().members).toEqual([]);
  });

  it('explains why a Pokémon cannot join a full team', () => {
    useTeamStore.setState({
      members: Array.from({ length: MAX_TEAM_SIZE }, (_, index) => ({
        ...bulbasaur,
        id: index + 10,
      })),
    });
    render(<AddToTeamButton pokemon={bulbasaur} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add to team' }));

    expect(toast.error).toHaveBeenCalledWith(
      'Your team is full (6/6)',
      expect.anything()
    );
    expect(useTeamStore.getState().members).toHaveLength(MAX_TEAM_SIZE);
  });

  it('stays disabled until the saved team has been loaded', () => {
    useTeamStore.setState({ hasHydrated: false });
    render(<AddToTeamButton pokemon={bulbasaur} />);

    expect(screen.getByRole('button', { name: 'Add to team' })).toBeDisabled();
  });
});
