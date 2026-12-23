import { beforeEach, describe, expect, it, vi } from 'vitest';

import { UserMenu } from '@/components/layout/UserMenu';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';
import { fireEvent, render, screen, waitFor } from '@/test/render';

vi.mock('@/lib/api/auth', () => ({
  fetchCurrentUser: vi.fn(),
  logout: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
}));

describe('UserMenu', () => {
  beforeEach(() => {
    localStorage.clear();
    useTeamStore.setState({
      members: pokemonSummaries.slice(0, 2),
      source: { id: 'team-1', name: 'Starters' },
      hasHydrated: true,
    });
    useAuthStore.setState({
      user: { id: 'user-1', username: 'ash' },
      status: 'authenticated',
      error: null,
    });
  });

  it('shows a fixed greeting and the user initial', () => {
    render(<UserMenu />, { locale: 'fr' });

    expect(screen.getByText('Bonjour, Dresseur')).toBeInTheDocument();
    expect(screen.getByText('a')).toHaveAttribute('aria-hidden', 'true');
    expect(
      screen.getByRole('button', { name: 'Déconnecter ash' })
    ).toBeVisible();
  });

  it('empties the team, including its saved copy, on log out', async () => {
    render(<UserMenu />);

    fireEvent.click(screen.getByRole('button', { name: 'Log out ash' }));

    await waitFor(() =>
      expect(useTeamStore.getState()).toMatchObject({
        members: [],
        source: null,
      })
    );
    const stored = JSON.parse(localStorage.getItem('poketeam-team') ?? '{}');
    expect(stored.state).toEqual({ members: [], source: null });
    expect(screen.getByRole('link', { name: 'Log in' })).toBeVisible();
  });
});
