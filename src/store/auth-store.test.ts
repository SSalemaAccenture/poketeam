import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentUser, logout } from '@/lib/api/auth';
import { useAuthStore } from '@/store/auth-store';

vi.mock('@/lib/api/auth', () => ({
  fetchCurrentUser: vi.fn(),
  logout: vi.fn(),
}));

const ash = { id: 'user-1', username: 'ash' };

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ user: null, status: 'loading', error: null });
  });

  it('loads the logged-in user', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(ash);

    await useAuthStore.getState().loadSession();

    expect(useAuthStore.getState()).toMatchObject({
      user: ash,
      status: 'authenticated',
    });
  });

  it('marks visitors without a session as anonymous', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(null);

    await useAuthStore.getState().loadSession();

    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      status: 'anonymous',
      error: null,
    });
  });

  it('stores an error when the session cannot be checked', async () => {
    vi.mocked(fetchCurrentUser).mockRejectedValue(new Error('Network error'));

    await useAuthStore.getState().loadSession();

    expect(useAuthStore.getState()).toMatchObject({
      status: 'anonymous',
      error: 'We could not check your session.',
    });
  });

  it('forgets the user after logging out', async () => {
    useAuthStore.getState().setUser(ash);

    await useAuthStore.getState().logout();

    expect(logout).toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      status: 'anonymous',
    });
  });
});
