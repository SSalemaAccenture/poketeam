import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProfessorOakPanel } from '@/components/team/ProfessorOakPanel';
import { askCoach } from '@/lib/api/coach';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('@/lib/api/coach', () => ({ askCoach: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const [bulbasaur, charmander, pikachu] = pokemonSummaries;

describe('ProfessorOakPanel', () => {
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

  it('asks visitors to log in first', () => {
    useAuthStore.setState({ user: null, status: 'anonymous' });

    render(<ProfessorOakPanel />);

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/login?next=/team'
    );
    expect(
      screen.queryByRole('button', { name: 'Ask Professor Oak' })
    ).not.toBeInTheDocument();
  });

  it('shows the advice and applies a suggested swap to the team', async () => {
    vi.mocked(askCoach).mockResolvedValue({
      summary: 'Fire and Grass make a nice pair, but Psychic types worry me.',
      suggestions: [
        { replace: charmander, with: pikachu, reason: 'Pikachu adds speed.' },
      ],
      remainingRequests: 9,
    });
    render(<ProfessorOakPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Ask Professor Oak' }));

    expect(await screen.findByText(/Psychic types worry me/)).toBeVisible();
    expect(askCoach).toHaveBeenCalledWith([1, 4]);
    expect(screen.getByText('9 questions left this hour')).toBeVisible();

    fireEvent.click(
      screen.getByRole('button', { name: 'Swap Charmander for Pikachu' })
    );

    expect(useTeamStore.getState().members).toEqual([bulbasaur, pikachu]);
    expect(screen.getByRole('button', { name: /\(done\)/ })).toBeDisabled();
  });

  it('shows the error when Professor Oak is unavailable', async () => {
    vi.mocked(askCoach).mockRejectedValue(
      new ApiError(
        'Professor Oak needs a break: you can ask up to 10 questions per hour.',
        429
      )
    );
    render(<ProfessorOakPanel />);

    fireEvent.click(screen.getByRole('button', { name: 'Ask Professor Oak' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('needs a break');
  });
});
