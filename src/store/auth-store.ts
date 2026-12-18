import { create } from 'zustand';

import { fetchCurrentUser, logout as logoutRequest } from '@/lib/api/auth';
import type { PublicUser } from '@/schemas/auth';

type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthState {
  user: PublicUser | null;
  status: AuthStatus;
  error: string | null;
  /** Asks the API who is logged in (the session itself lives in an httpOnly cookie). */
  loadSession: () => Promise<void>;
  setUser: (user: PublicUser) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  status: 'loading',
  error: null,

  loadSession: async () => {
    set({ status: 'loading', error: null });

    try {
      const user = await fetchCurrentUser();
      set({ user, status: user ? 'authenticated' : 'anonymous' });
    } catch {
      set({
        user: null,
        status: 'anonymous',
        error: 'We could not check your session.',
      });
    }
  },

  setUser: (user) => {
    set({ user, status: 'authenticated', error: null });
  },

  logout: async () => {
    await logoutRequest();
    set({ user: null, status: 'anonymous', error: null });
  },
}));
