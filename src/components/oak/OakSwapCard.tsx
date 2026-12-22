'use client';

import { ArrowRight, Check, Plus } from 'lucide-react';
import { toast } from 'sonner';

import { useI18n } from '@/components/i18n/I18nProvider';
import { PokemonAvatar } from '@/components/pokemon/PokemonAvatar';
import { Button } from '@/components/ui/button';
import { format } from '@/lib/i18n/format';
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
  const { t } = useI18n();
  const text = t.oak.swap;
  const replaceMember = useTeamStore((state) => state.replaceMember);
  const incoming = formatPokemonName(swap.with.name);
  const outgoing = swap.replace ? formatPokemonName(swap.replace.name) : null;
  const label = outgoing
    ? format(text.swapLabel, { outgoing, incoming })
    : format(text.addLabel, { incoming });

  function handleApply() {
    if (!replaceMember(swap.replace?.id ?? null, swap.with)) {
      toast.error(format(text.cannotJoin, { name: incoming }));
      return;
    }
    onApplied();
    toast.success(
      outgoing
        ? format(text.replaced, { incoming, outgoing })
        : format(text.joined, { name: incoming })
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
        aria-label={isApplied ? format(text.doneLabel, { label }) : label}
      >
        {isApplied ? <Check data-icon="inline-start" /> : null}
        {isApplied ? text.done : outgoing ? text.swap : text.add}
      </Button>
    </li>
  );
}
