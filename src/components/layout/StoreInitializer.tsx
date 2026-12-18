'use client';

import { useEffect } from 'react';

import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';

/** Loads client state once the app runs in the browser: saved team and current user. */
export function StoreInitializer() {
  useEffect(() => {
    void useTeamStore.persist.rehydrate();
    void useAuthStore.getState().loadSession();
  }, []);

  return null;
}
