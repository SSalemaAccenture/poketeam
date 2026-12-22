'use client';

import { BookmarkX } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { SavedTeamCard } from '@/components/team/SavedTeamCard';
import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useSavedTeams } from '@/hooks/useSavedTeams';
import { MAX_SAVED_TEAMS, type SavedTeam } from '@/schemas/team';
import { useTeamStore } from '@/store/team-store';

const GRID_CLASSES = 'grid gap-4 md:grid-cols-2 lg:grid-cols-3';

export function SavedTeamsList() {
  const router = useRouter();
  const { localePath } = useI18n();
  const { teams, status, error, reload, rename, remove } = useSavedTeams();
  const { loadTeam, source, setSource } = useTeamStore(
    useShallow((state) => ({
      loadTeam: state.loadTeam,
      source: state.source,
      setSource: state.setSource,
    }))
  );

  if (status === 'loading') {
    return (
      <ul
        className={GRID_CLASSES}
        role="status"
        aria-label="Loading your teams"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <li key={index} className="bg-muted h-56 animate-pulse rounded-2xl" />
        ))}
      </ul>
    );
  }

  if (status === 'error') {
    return (
      <ErrorState
        title="We couldn't load your teams"
        description={error ?? 'Please try again in a moment.'}
        onRetry={() => void reload()}
      />
    );
  }

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={<BookmarkX />}
        title="No saved teams yet"
        description="Build a team of up to six Pokémon, give it a name and save it: it will show up here."
      >
        <Link
          href={localePath('/team')}
          className={buttonVariants({ size: 'lg' })}
        >
          Build a team
        </Link>
      </EmptyState>
    );
  }

  function handleLoad(team: SavedTeam) {
    loadTeam({ id: team.id, name: team.name, pokemon: team.pokemon });
    toast.success(`“${team.name}” is now in the team builder.`);
    router.push(localePath('/team'));
  }

  async function handleRename(
    team: SavedTeam,
    name: string
  ): Promise<string | null> {
    try {
      const updated = await rename(team.id, name);
      if (source?.id === team.id) {
        setSource({ id: updated.id, name: updated.name });
      }
      toast.success(`Renamed to “${updated.name}”.`);
      return null;
    } catch (renameError) {
      return renameError instanceof Error
        ? renameError.message
        : 'Could not rename the team.';
    }
  }

  async function handleDelete(team: SavedTeam) {
    try {
      await remove(team.id);
      if (source?.id === team.id) {
        setSource(null);
      }
      toast(`“${team.name}” was deleted.`);
    } catch {
      toast.error(`Could not delete “${team.name}”. Please try again.`);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        {teams.length} of {MAX_SAVED_TEAMS} saved teams
      </p>
      <ul className={GRID_CLASSES}>
        {teams.map((team) => (
          <li key={team.id}>
            <SavedTeamCard
              team={team}
              onLoad={handleLoad}
              onRename={handleRename}
              onDelete={handleDelete}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
