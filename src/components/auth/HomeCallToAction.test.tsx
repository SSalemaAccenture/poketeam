import { describe, expect, it } from 'vitest';

import { HomeCallToAction } from '@/components/auth/HomeCallToAction';
import { useAuthStore } from '@/store/auth-store';
import { render, screen } from '@/test/render';

describe('HomeCallToAction', () => {
  it('only offers to create an account to visitors', () => {
    useAuthStore.setState({ user: null, status: 'anonymous' });

    render(<HomeCallToAction />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(
      screen.getByRole('link', {
        name: 'Create an account and build your team',
      })
    ).toHaveAttribute('href', '/en/signup');
  });

  it('links logged-in users to the Pokédex and the team builder', () => {
    useAuthStore.setState({
      user: { id: 'user-1', username: 'ash' },
      status: 'authenticated',
    });

    render(<HomeCallToAction />);

    expect(
      screen.getByRole('link', { name: 'Explore the Pokédex' })
    ).toHaveAttribute('href', '/en/pokemon');
    expect(screen.getByRole('link', { name: 'Build a team' })).toHaveAttribute(
      'href',
      '/en/team'
    );
  });
});
