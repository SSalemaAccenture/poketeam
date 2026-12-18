import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TeamBuilder } from '@/components/team/TeamBuilder';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('sonner', () => ({ toast: vi.fn() }));

const [bulbasaur, charmander] = pokemonSummaries;

describe('TeamBuilder', () => {
  beforeEach(() => {
    useTeamStore.setState({ members: [], hasHydrated: true });
  });

  it('invites the user to explore the Pokédex when the team is empty', () => {
    render(<TeamBuilder />);

    expect(
      screen.getByRole('heading', { name: 'Your team is empty' })
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Explore the Pokédex' })
    ).toHaveAttribute('href', '/pokemon');
  });

  it('shows the members, the empty slots and the type analysis', () => {
    useTeamStore.setState({ members: [bulbasaur, charmander] });

    render(<TeamBuilder />);

    expect(
      screen.getByRole('heading', { name: /Your Pokémon \(2\/6\)/ })
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Bulbasaur' })).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'Add a Pokémon' })).toHaveLength(
      4
    );
    expect(
      screen.getByRole('heading', { name: 'Type analysis' })
    ).toBeVisible();
  });

  it('removes a member from the team', () => {
    useTeamStore.setState({ members: [bulbasaur, charmander] });
    render(<TeamBuilder />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Bulbasaur from team' })
    );

    expect(useTeamStore.getState().members).toEqual([charmander]);
    expect(
      screen.queryByRole('link', { name: 'Bulbasaur' })
    ).not.toBeInTheDocument();
  });
});
