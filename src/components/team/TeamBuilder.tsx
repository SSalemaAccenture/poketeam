'use client';

import { Plus, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { AskOakButton } from '@/components/oak/AskOakButton';
import { SaveTeamPanel } from '@/components/team/SaveTeamPanel';
import { TeamAnalysisPanel } from '@/components/team/TeamAnalysisPanel';
import { TeamMemberCard } from '@/components/team/TeamMemberCard';
import { Button, buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { format } from '@/lib/i18n/format';
import { formatPokemonName } from '@/lib/pokemon';
import type { PokemonSummary } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE, useTeamStore } from '@/store/team-store';

const SLOTS_GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6';

function EmptySlot() {
  const { t, localePath } = useI18n();

  return (
    <Link
      href={localePath('/pokemon')}
      className="border-border text-muted-foreground hover:border-primary hover:text-primary focus-visible:outline-ring flex h-full min-h-48 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Plus aria-hidden="true" className="size-6" />
      {t.team.addPokemon}
    </Link>
  );
}

export function TeamBuilder({
  coachEnabled = false,
}: {
  coachEnabled?: boolean;
}) {
  const { t, localePath } = useI18n();
  const {
    hasHydrated,
    members,
    source,
    removeMember,
    clearTeam,
    setTeam,
    setSource,
  } = useTeamStore(
    useShallow((state) => ({
      hasHydrated: state.hasHydrated,
      members: state.members,
      source: state.source,
      removeMember: state.removeMember,
      clearTeam: state.clearTeam,
      setTeam: state.setTeam,
      setSource: state.setSource,
    }))
  );

  if (!hasHydrated) {
    return (
      <ul className={SLOTS_GRID} role="status" aria-label={t.team.loading}>
        {Array.from({ length: MAX_TEAM_SIZE }, (_, index) => (
          <li
            key={index}
            className="bg-muted aspect-[3/4] animate-pulse rounded-2xl"
          />
        ))}
      </ul>
    );
  }

  if (members.length === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title={t.team.emptyTitle}
        description={t.team.emptyDescription}
      >
        <Link
          href={localePath('/pokemon')}
          className={buttonVariants({ size: 'lg' })}
        >
          {t.team.explore}
        </Link>
      </EmptyState>
    );
  }

  function handleRemove(pokemon: PokemonSummary) {
    removeMember(pokemon.id);
    toast(format(t.team.left, { name: formatPokemonName(pokemon.name) }));
  }

  function handleClear() {
    const previousMembers = members;
    const previousSource = source;
    clearTeam();
    toast(t.team.cleared, {
      action: {
        label: t.common.undo,
        onClick: () => {
          setTeam(previousMembers);
          setSource(previousSource);
        },
      },
    });
  }

  const emptySlots = MAX_TEAM_SIZE - members.length;

  return (
    <div className="space-y-12">
      <section aria-labelledby="team-members" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="team-members" className="text-2xl font-semibold">
            {t.team.members}{' '}
            <span className="text-muted-foreground tabular-nums">
              ({members.length}/{MAX_TEAM_SIZE})
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {coachEnabled ? <AskOakButton /> : null}
            <Button type="button" variant="outline" onClick={handleClear}>
              <Trash2 data-icon="inline-start" />
              {t.team.clear}
            </Button>
          </div>
        </div>
        <ul className={SLOTS_GRID}>
          {members.map((pokemon) => (
            <li key={pokemon.id}>
              <TeamMemberCard pokemon={pokemon} onRemove={handleRemove} />
            </li>
          ))}
          {Array.from({ length: emptySlots }, (_, index) => (
            <li key={`empty-${index}`}>
              <EmptySlot />
            </li>
          ))}
        </ul>
      </section>

      {/* Re-mounting when the source changes resets the name field. */}
      <SaveTeamPanel key={source?.id ?? 'new-team'} />

      <TeamAnalysisPanel members={members} />
    </div>
  );
}
