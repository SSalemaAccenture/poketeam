'use client';

import { ArrowRight, Check, Plus } from 'lucide-react';
import { toast } from 'sonner';

import { PokemonAvatar } from '@/components/pokemon/PokemonAvatar';
import { Button } from '@/components/ui/button';
import { formatPokemonName } from '@/lib/pokemon';
import type { OakSwap } from '@/schemas/professor-oak';
import { useTeamStore } from '@/store/team-store';

interface OakSwapCardProps {
  swap: OakSwap;
  isApplied: boolean;
  onApplied: () => void;
}

/** One change suggested for the current team, applied with one click. */
export function OakSwapCard({ swap, isApplied, onApplied }: OakSwapCardProps) {
  const replaceMember = useTeamStore((state) => state.replaceMember);
  const incoming = formatPokemonName(swap.with.name);
  const outgoing = swap.replace ? formatPokemonName(swap.replace.name) : null;
  const label = outgoing
    ? `Swap ${outgoing} for ${incoming}`
    : `Add ${incoming} to the team`;

  function handleApply() {
    if (!replaceMember(swap.replace?.id ?? null, swap.with)) {
      toast.error(`${incoming} can't join the team as it is now.`);
      return;
    }
    onApplied();
    toast.success(
      outgoing
        ? `${incoming} replaced ${outgoing}.`
        : `${incoming} joined your team!`
    );
  }

  return (
    <li className="border-border bg-background space-y-2 rounded-xl border p-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        {swap.replace ? (
          <>
            <PokemonAvatar pokemon={swap.replace} size="sm" />
            <span>{outgoing}</span>
            <ArrowRight
              aria-hidden="true"
              className="text-muted-foreground size-4"
            />
          </>
        ) : (
          <Plus aria-hidden="true" className="text-muted-foreground size-4" />
        )}
        <PokemonAvatar pokemon={swap.with} size="sm" />
        <span>{incoming}</span>
      </div>
      <p className="text-muted-foreground text-sm">{swap.reason}</p>
      <Button
        type="button"
        size="sm"
        variant={isApplied ? 'outline' : 'default'}
        disabled={isApplied}
        onClick={handleApply}
        aria-label={isApplied ? `${label} (done)` : label}
      >
        {isApplied ? <Check data-icon="inline-start" /> : null}
        {isApplied ? 'Done' : outgoing ? 'Swap' : 'Add'}
      </Button>
    </li>
  );
}
