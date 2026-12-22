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
import { translateError } from '@/lib/i18n/errors';
import { format, plural } from '@/lib/i18n/format';
import { MAX_SAVED_TEAMS, type SavedTeam } from '@/schemas/team';
import { useTeamStore } from '@/store/team-store';

const GRID_CLASSES = 'grid gap-4 md:grid-cols-2 lg:grid-cols-3';

export function SavedTeamsList() {
  const router = useRouter();
  const { t, locale, localePath } = useI18n();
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
        aria-label={t.savedTeams.loading}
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
        title={t.savedTeams.errorTitle}
        description={translateError(
          error,
          t,
          locale,
          t.savedTeams.errorDescription
        )}
        onRetry={() => void reload()}
      />
    );
  }

  if (teams.length === 0) {
    return (
      <EmptyState
        icon={<BookmarkX />}
        title={t.savedTeams.emptyTitle}
        description={t.savedTeams.emptyDescription}
      >
        <Link
          href={localePath('/team')}
          className={buttonVariants({ size: 'lg' })}
        >
          {t.savedTeams.buildTeam}
        </Link>
      </EmptyState>
    );
  }

  function handleLoad(team: SavedTeam) {
    loadTeam({ id: team.id, name: team.name, pokemon: team.pokemon });
    toast.success(format(t.savedTeams.loaded, { name: team.name }));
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
      toast.success(format(t.savedTeams.renamed, { name: updated.name }));
      return null;
    } catch (renameError) {
      return translateError(renameError, t, locale, t.savedTeams.renameFailed);
    }
  }

  async function handleDelete(team: SavedTeam) {
    try {
      await remove(team.id);
      if (source?.id === team.id) {
        setSource(null);
      }
      toast(format(t.savedTeams.deleted, { name: team.name }));
    } catch {
      toast.error(format(t.savedTeams.deleteFailed, { name: team.name }));
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        {plural(locale, teams.length, t.savedTeams.count, {
          max: MAX_SAVED_TEAMS,
        })}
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
