'use client';

import { Check, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { useI18n } from '@/components/i18n/I18nProvider';
import { PokemonAvatar } from '@/components/pokemon/PokemonAvatar';
import { Button } from '@/components/ui/button';
import { format } from '@/lib/i18n/format';
import { formatPokemonName } from '@/lib/pokemon';
import type { OakNewTeam } from '@/schemas/professor-oak';
import { useTeamStore } from '@/store/team-store';

interface OakTeamProposalProps {
  team: OakNewTeam;
  isLoaded: boolean;
  onLoaded: () => void;
}

/** A complete team built by Professor Oak, ready to load into the team builder. */
export function OakTeamProposal({
  team,
  isLoaded,
  onLoaded,
}: OakTeamProposalProps) {
  const router = useRouter();
  const { t, localePath } = useI18n();
  const setTeam = useTeamStore((state) => state.setTeam);
  const setSource = useTeamStore((state) => state.setSource);

  function handleLoad() {
    const { members: previousMembers, source: previousSource } =
      useTeamStore.getState();

    setTeam(team.members.map((member) => member.pokemon));
    setSource(null);
    onLoaded();

    toast.success(format(t.oak.proposal.loadedToast, { name: team.name }), {
      action: {
        label: t.common.viewTeam,
        onClick: () => router.push(localePath('/team')),
      },
      cancel: {
        label: t.common.undo,
        onClick: () => {
          setTeam(previousMembers);
          setSource(previousSource);
        },
      },
    });
  }

  return (
    <div className="border-border bg-background space-y-3 rounded-xl border p-3">
      <p className="font-heading font-semibold">{team.name}</p>
      <ul className="space-y-2">
        {team.members.map(({ pokemon, reason }) => (
          <li key={pokemon.id} className="flex items-start gap-2.5">
            <PokemonAvatar pokemon={pokemon} size="sm" labelled={false} />
            <p className="text-sm leading-snug">
              <span className="font-medium">
                {formatPokemonName(pokemon.name)}
              </span>
              {reason ? (
                <span className="text-muted-foreground"> · {reason}</span>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        size="sm"
        variant={isLoaded ? 'outline' : 'default'}
        disabled={isLoaded}
        onClick={handleLoad}
      >
        {isLoaded ? (
          <Check data-icon="inline-start" />
        ) : (
          <Download data-icon="inline-start" />
        )}
        {isLoaded ? t.oak.proposal.loaded : t.oak.proposal.load}
      </Button>
    </div>
  );
}
