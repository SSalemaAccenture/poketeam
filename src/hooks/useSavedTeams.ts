'use client';

import { useCallback, useEffect, useState } from 'react';

import {
  deleteSavedTeam,
  fetchSavedTeams,
  updateSavedTeam,
} from '@/lib/api/teams';
import type { SavedTeam } from '@/schemas/team';

type Status = 'loading' | 'success' | 'error';

/**
 * Loads the user's saved teams and keeps the list in sync after a rename or a delete.
 * Local state is enough here: only the "My teams" page uses this list.
 */
export function useSavedTeams() {
  const [teams, setTeams] = useState<SavedTeam[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  // Incrementing this number runs the effect again, i.e. fetches the list again.
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    // Ignore the response if the component unmounted or a newer request started.
    let ignore = false;

    fetchSavedTeams().then(
      (savedTeams) => {
        if (!ignore) {
          setTeams(savedTeams);
          setStatus('success');
        }
      },
      (loadError: unknown) => {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load your teams.'
          );
          setStatus('error');
        }
      }
    );

    return () => {
      ignore = true;
    };
  }, [requestId]);

  const reload = useCallback(() => {
    setStatus('loading');
    setError(null);
    setRequestId((id) => id + 1);
  }, []);

  const rename = useCallback(async (id: string, name: string) => {
    const updated = await updateSavedTeam(id, { name });
    setTeams((current) =>
      current.map((team) => (team.id === id ? updated : team))
    );
    return updated;
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteSavedTeam(id);
    setTeams((current) => current.filter((team) => team.id !== id));
  }, []);

  return { teams, status, error, reload, rename, remove };
}
