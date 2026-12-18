'use client';

import { ArrowRight, GraduationCap, Plus, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { askCoach } from '@/lib/api/coach';
import { formatPokemonName } from '@/lib/pokemon';
import type { CoachResponse, CoachSuggestion } from '@/schemas/coach';
import type { PokemonSummary } from '@/schemas/pokemon';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';

type Status = 'idle' | 'loading' | 'success' | 'error';

function teamKey(members: PokemonSummary[]): string {
  return members.map((member) => member.id).join(',');
}

function Sprite({ pokemon }: { pokemon: PokemonSummary }) {
  return (
    <span className="flex flex-col items-center gap-1 text-center">
      <span className="bg-secondary flex size-16 items-center justify-center rounded-2xl">
        {pokemon.image ? (
          <Image
            src={pokemon.image}
            alt=""
            width={64}
            height={64}
            className="size-full object-contain p-1"
          />
        ) : null}
      </span>
      <span className="text-xs font-semibold">
        {formatPokemonName(pokemon.name)}
      </span>
    </span>
  );
}

interface SuggestionCardProps {
  suggestion: CoachSuggestion;
  isApplied: boolean;
  onApply: (suggestion: CoachSuggestion) => void;
}

function SuggestionCard({
  suggestion,
  isApplied,
  onApply,
}: SuggestionCardProps) {
  const incomingName = formatPokemonName(suggestion.with.name);
  const label = suggestion.replace
    ? `Swap ${formatPokemonName(suggestion.replace.name)} for ${incomingName}`
    : `Add ${incomingName} to the team`;

  return (
    <li className="bg-card ring-border flex flex-col gap-3 rounded-2xl p-4 ring-1 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3" aria-label={label}>
        {suggestion.replace ? (
          <>
            <Sprite pokemon={suggestion.replace} />
            <ArrowRight
              aria-hidden="true"
              className="text-muted-foreground size-5 shrink-0"
            />
          </>
        ) : (
          <Plus
            aria-hidden="true"
            className="text-muted-foreground size-5 shrink-0"
          />
        )}
        <Sprite pokemon={suggestion.with} />
      </div>
      <p className="flex-1 text-sm">{suggestion.reason}</p>
      <Button
        type="button"
        size="sm"
        variant={isApplied ? 'outline' : 'default'}
        disabled={isApplied}
        onClick={() => onApply(suggestion)}
        aria-label={isApplied ? `${label} (done)` : label}
      >
        {isApplied ? 'Done' : suggestion.replace ? 'Swap' : 'Add'}
      </Button>
    </li>
  );
}

/** AI coach: Claude reads the team and our type analysis, then suggests improvements. */
export function ProfessorOakPanel() {
  const user = useAuthStore((state) => state.user);
  const members = useTeamStore((state) => state.members);
  const replaceMember = useTeamStore((state) => state.replaceMember);

  const [status, setStatus] = useState<Status>('idle');
  const [advice, setAdvice] = useState<CoachResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [askedFor, setAskedFor] = useState<string | null>(null);
  const [applied, setApplied] = useState<number[]>([]);

  async function handleAsk() {
    setStatus('loading');
    setError(null);

    try {
      const response = await askCoach(members.map((member) => member.id));
      setAdvice(response);
      setAskedFor(teamKey(members));
      setApplied([]);
      setStatus('success');
    } catch (askError) {
      setError(
        askError instanceof Error
          ? askError.message
          : 'Professor Oak could not answer.'
      );
      setStatus('error');
    }
  }

  function handleApply(suggestion: CoachSuggestion) {
    const done = replaceMember(suggestion.replace?.id ?? null, suggestion.with);
    const incomingName = formatPokemonName(suggestion.with.name);

    if (!done) {
      toast.error(`${incomingName} can't join the team as it is now.`);
      return;
    }

    setApplied((ids) => [...ids, suggestion.with.id]);
    toast.success(
      suggestion.replace
        ? `${incomingName} replaced ${formatPokemonName(suggestion.replace.name)}.`
        : `${incomingName} joined your team!`
    );
  }

  const isOutdated =
    advice !== null && askedFor !== teamKey(members) && applied.length === 0;

  return (
    <section
      aria-labelledby="professor-oak"
      className="from-accent/30 via-card to-card ring-border space-y-4 rounded-3xl bg-linear-to-br p-6 shadow-sm ring-1"
    >
      <div className="flex items-start gap-3">
        <span className="bg-primary text-primary-foreground flex size-11 shrink-0 items-center justify-center rounded-full">
          <GraduationCap aria-hidden="true" className="size-6" />
        </span>
        <div>
          <h2
            id="professor-oak"
            className="flex items-center gap-2 text-xl font-semibold"
          >
            Ask Professor Oak
            <span className="bg-foreground text-background rounded-full px-2 py-0.5 font-sans text-[0.65rem] font-bold tracking-wider uppercase">
              AI
            </span>
          </h2>
          <p className="text-muted-foreground text-sm">
            Friendly advice and swap ideas based on your type analysis, powered
            by Claude.
          </p>
        </div>
      </div>

      {!user ? (
        <p className="text-sm">
          <Link
            href="/login?next=/team"
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Log in
          </Link>{' '}
          to ask Professor Oak for advice.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={handleAsk}
            disabled={status === 'loading'}
          >
            {advice ? (
              <RotateCcw data-icon="inline-start" />
            ) : (
              <GraduationCap data-icon="inline-start" />
            )}
            {advice ? 'Ask again' : 'Ask Professor Oak'}
          </Button>
          {advice ? (
            <span className="text-muted-foreground text-xs">
              {advice.remainingRequests} question
              {advice.remainingRequests === 1 ? '' : 's'} left this hour
            </span>
          ) : null}
        </div>
      )}

      {status === 'loading' ? (
        <div role="status" className="space-y-2">
          <p className="text-sm font-medium">
            Professor Oak is studying your team…
          </p>
          <div className="bg-muted h-4 w-full animate-pulse rounded-full" />
          <div className="bg-muted h-4 w-4/5 animate-pulse rounded-full" />
        </div>
      ) : null}

      {status === 'error' && error ? (
        <p
          role="alert"
          className="bg-destructive/10 text-destructive rounded-xl px-4 py-3 text-sm"
        >
          {error}
        </p>
      ) : null}

      {status === 'success' && advice ? (
        <div className="space-y-4">
          <blockquote className="border-primary bg-card rounded-2xl border-l-4 px-4 py-3 text-base leading-relaxed">
            “{advice.summary}”
          </blockquote>
          {isOutdated ? (
            <p className="text-muted-foreground text-sm">
              Your team changed since this advice. Ask again for fresh ideas.
            </p>
          ) : null}
          {advice.suggestions.length > 0 ? (
            <ul className="space-y-3" aria-label="Suggested changes">
              {advice.suggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.with.id}
                  suggestion={suggestion}
                  isApplied={applied.includes(suggestion.with.id)}
                  onApply={handleApply}
                />
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
