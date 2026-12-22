'use client';

import { Check, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { Button } from '@/components/ui/button';
import { formatPokemonName } from '@/lib/pokemon';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';
import { MAX_TEAM_SIZE, useTeamStore } from '@/store/team-store';

interface AddToTeamButtonProps {
  pokemon: PokemonSummary;
  /** `compact` renders a round icon button, used on Pokédex cards. */
  variant?: 'default' | 'compact';
}

export function AddToTeamButton({
  pokemon,
  variant = 'default',
}: AddToTeamButtonProps) {
  const router = useRouter();
  const { localePath } = useI18n();
  const { hasHydrated, isInTeam, addMember, removeMember } = useTeamStore(
    useShallow((state) => ({
      hasHydrated: state.hasHydrated,
      isInTeam: state.members.some((m) => m.id === pokemon.id),
      addMember: state.addMember,
      removeMember: state.removeMember,
    }))
  );

  const name = formatPokemonName(pokemon.name);
  const label = isInTeam ? `Remove ${name} from team` : `Add ${name} to team`;

  function handleClick() {
    if (isInTeam) {
      removeMember(pokemon.id);
      toast(`${name} left your team.`);
      return;
    }

    const result = addMember(pokemon);

    if (result === 'added') {
      toast.success(`${name} joined your team!`, {
        action: {
          label: 'View team',
          onClick: () => router.push(localePath('/team')),
        },
      });
    } else if (result === 'team-full') {
      toast.error(`Your team is full (${MAX_TEAM_SIZE}/${MAX_TEAM_SIZE})`, {
        description: `Remove a Pokémon before adding ${name}.`,
      });
    }
  }

  const Icon = isInTeam ? Check : Plus;

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={!hasHydrated}
        aria-label={label}
        title={label}
        className={cn(
          'focus-visible:outline-ring flex size-9 items-center justify-center rounded-full shadow-md ring-1 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-0',
          isInTeam
            ? 'bg-primary text-primary-foreground ring-primary'
            : 'bg-card text-foreground ring-border hover:text-primary'
        )}
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    );
  }

  return (
    <Button
      type="button"
      size="lg"
      variant={isInTeam ? 'outline' : 'default'}
      onClick={handleClick}
      disabled={!hasHydrated}
      className="h-11 px-5 text-base"
    >
      <Icon data-icon="inline-start" />
      {isInTeam ? 'In your team — remove' : 'Add to team'}
    </Button>
  );
}
