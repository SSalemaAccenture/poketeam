import { ShieldAlert, ShieldCheck, Swords } from 'lucide-react';
import type { ReactNode } from 'react';

import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { analyzeTeam } from '@/lib/type-chart';
import { cn } from '@/lib/utils';
import { POKEMON_TYPES, type PokemonSummary } from '@/schemas/pokemon';

function PanelCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'bg-card ring-border space-y-4 rounded-3xl p-6 shadow-sm ring-1',
        className
      )}
    >
      {children}
    </div>
  );
}

/** Shows which attacking types threaten the team and which types it cannot hit hard. */
export function TeamAnalysisPanel({ members }: { members: PokemonSummary[] }) {
  const { matchups, threats, uncoveredTypes } = analyzeTeam(members);
  const coveredCount = POKEMON_TYPES.length - uncoveredTypes.length;

  return (
    <section aria-labelledby="type-analysis" className="space-y-4">
      <div>
        <h2 id="type-analysis" className="text-2xl font-semibold">
          Type analysis
        </h2>
        <p className="text-muted-foreground">
          How your team holds up against every type, based on each
          Pokémon&apos;s own types.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PanelCard>
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <ShieldAlert aria-hidden="true" className="text-primary size-5" />
            Biggest threats
          </h3>
          {threats.length > 0 ? (
            <ul className="space-y-2">
              {threats.map((threat) => (
                <li
                  key={threat.type}
                  className="flex items-center justify-between gap-3"
                >
                  <TypeBadge type={threat.type} />
                  <span className="text-sm">
                    <strong>{threat.weak}</strong> weak · {threat.resistant}{' '}
                    resist
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground flex items-start gap-2 text-sm">
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-[#2BB673]"
              />
              No type hits two or more of your Pokémon super-effectively. Nice
              balance!
            </p>
          )}
        </PanelCard>

        <PanelCard>
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <Swords aria-hidden="true" className="text-primary size-5" />
            Offensive coverage
          </h3>
          <p className="text-sm">
            Your team&apos;s types hit <strong>{coveredCount}</strong> of{' '}
            {POKEMON_TYPES.length} types super-effectively.
          </p>
          {uncoveredTypes.length > 0 ? (
            <div className="space-y-2">
              <p className="text-muted-foreground text-sm">Not covered:</p>
              <ul className="flex flex-wrap gap-1.5">
                {uncoveredTypes.map((type) => (
                  <li key={type}>
                    <TypeBadge type={type} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </PanelCard>

        <PanelCard className="lg:col-span-2">
          <h3 className="text-lg font-semibold">Defensive overview</h3>
          <ul className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {matchups.map((matchup) => (
              <li key={matchup.type} className="flex items-center gap-2">
                <TypeBadge type={matchup.type} />
                <span
                  className={cn(
                    'ml-auto tabular-nums',
                    matchup.weak > 0
                      ? 'text-destructive font-semibold'
                      : 'text-muted-foreground'
                  )}
                >
                  {matchup.weak} weak
                </span>
                <span
                  className={cn(
                    'w-20 text-right tabular-nums',
                    matchup.resistant > 0
                      ? 'font-semibold text-[#1E8E57]'
                      : 'text-muted-foreground'
                  )}
                >
                  {matchup.resistant} resist
                </span>
              </li>
            ))}
          </ul>
        </PanelCard>
      </div>
    </section>
  );
}
