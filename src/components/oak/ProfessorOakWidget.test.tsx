import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ProfessorOakWidget } from '@/components/oak/ProfessorOakWidget';
import { sendToProfessorOak } from '@/lib/api/professor-oak';
import { useAuthStore } from '@/store/auth-store';
import { useOakStore } from '@/store/oak-store';
import { useTeamStore } from '@/store/team-store';
import { pokemonSummaries } from '@/test/fixtures/pokemon';

vi.mock('@/lib/api/professor-oak', () => ({ sendToProfessorOak: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const [bulbasaur, charmander, pikachu] = pokemonSummaries;

describe('ProfessorOakWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useOakStore.setState({
      isOpen: false,
      entries: [],
      status: 'idle',
      error: null,
      remainingRequests: null,
    });
    useTeamStore.setState({
      members: [bulbasaur],
      source: null,
      hasHydrated: true,
    });
    useAuthStore.setState({
      user: { id: 'user-1', username: 'ash' },
      status: 'authenticated',
      error: null,
    });
  });

  it('opens from the floating button and closes with Escape', () => {
    render(<ProfessorOakWidget />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Chat with Professor Oak' })
    );
    const dialog = screen.getByRole('dialog', { name: 'Professor Oak' });
    expect(dialog).toBeVisible();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('asks visitors to log in first', () => {
    useAuthStore.setState({ user: null, status: 'anonymous' });
    render(<ProfessorOakWidget />);

    fireEvent.click(
      screen.getByRole('button', { name: 'Chat with Professor Oak' })
    );

    expect(
      screen.getByRole('link', { name: 'Log in to chat' })
    ).toHaveAttribute('href', '/login?next=%2F');
    expect(
      screen.queryByLabelText('Message Professor Oak')
    ).not.toBeInTheDocument();
  });

  it('sends a message and loads the proposed team into the builder', async () => {
    vi.mocked(sendToProfessorOak).mockResolvedValue({
      message: 'Here is a team of classics!',
      swaps: [],
      newTeam: {
        name: 'Classics',
        members: [
          { pokemon: charmander, reason: 'Fire power' },
          { pokemon: pikachu, reason: 'Speed' },
        ],
      },
      remainingRequests: 19,
    });
    render(<ProfessorOakWidget />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Chat with Professor Oak' })
    );

    const input = screen.getByLabelText('Message Professor Oak');
    fireEvent.change(input, { target: { value: 'Build me a team' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(
      await screen.findByText('Here is a team of classics!')
    ).toBeVisible();
    expect(sendToProfessorOak).toHaveBeenCalledWith({
      messages: [{ role: 'user', content: 'Build me a team' }],
      teamIds: [1],
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Load into team builder' })
    );

    expect(useTeamStore.getState().members).toEqual([charmander, pikachu]);
    expect(
      screen.getByRole('button', { name: 'Loaded into your team' })
    ).toBeDisabled();
  });

  it('offers to review the current team', () => {
    vi.mocked(sendToProfessorOak).mockReturnValue(new Promise(() => undefined));
    render(<ProfessorOakWidget />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Chat with Professor Oak' })
    );

    fireEvent.click(
      screen.getByRole('button', { name: /review my current team/ })
    );

    expect(sendToProfessorOak).toHaveBeenCalledWith(
      expect.objectContaining({ teamIds: [1] })
    );
    expect(screen.getByText('Professor Oak is thinking…')).toBeInTheDocument();
  });
});
