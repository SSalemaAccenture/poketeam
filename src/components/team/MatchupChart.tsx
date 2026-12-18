import { PokemonAvatar } from '@/components/pokemon/PokemonAvatar';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { Panel } from '@/components/ui/Panel';
import { formatPokemonName } from '@/lib/pokemon';
import { formatMultiplier, type TypeMatchup } from '@/lib/type-chart';
import { cn } from '@/lib/utils';
import type { PokemonSummary } from '@/schemas/pokemon';

const CELL_STYLES: Record<number, string> = {
  4: 'bg-red-600 text-white',
  2: 'bg-red-100 text-red-800',
  0.5: 'bg-emerald-100 text-emerald-800',
  0.25: 'bg-emerald-600 text-white',
  0: 'bg-zinc-800 text-white',
};

const LEGEND = [
  { multiplier: 4, label: 'Very weak' },
  { multiplier: 2, label: 'Weak' },
  { multiplier: 0.5, label: 'Resists' },
  { multiplier: 0.25, label: 'Strongly resists' },
  { multiplier: 0, label: 'Immune' },
];

function MultiplierCell({ multiplier }: { multiplier: number }) {
  if (multiplier === 1) {
    return (
      <span className="text-muted-foreground/50">
        <span aria-hidden="true">·</span>
        <span className="sr-only">×1</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex h-7 min-w-9 items-center justify-center rounded-md px-1.5 text-xs font-bold tabular-nums',
        CELL_STYLES[multiplier]
      )}
    >
      {formatMultiplier(multiplier)}
    </span>
  );
}

interface MatchupChartProps {
  matchups: TypeMatchup[];
  members: PokemonSummary[];
}

/** Damage each attack type deals to each team member, like the type charts fans know. */
export function MatchupChart({ matchups, members }: MatchupChartProps) {
  return (
    <Panel
      title="Matchup chart"
      titleId="matchup-chart"
      description="How much damage each attack type deals to each of your Pokémon. Rows in red are attack types several of them are weak to."
    >
      <ul
        className="text-muted-foreground mb-4 flex flex-wrap gap-x-4 gap-y-2 text-xs"
        aria-label="Legend"
      >
        {LEGEND.map(({ multiplier, label }) => (
          <li key={multiplier} className="flex items-center gap-1.5">
            <MultiplierCell multiplier={multiplier} />
            {label}
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-flex min-w-9 justify-center"
          >
            ·
          </span>
          Normal damage
        </li>
      </ul>

      <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-120 border-collapse text-sm">
          <caption className="sr-only">
            Damage multiplier of each attack type against each of your Pokémon
          </caption>
          <thead>
            <tr className="border-border border-b">
              <th
                scope="col"
                className="text-muted-foreground pb-2 text-left text-xs font-medium"
              >
                Attack type
              </th>
              {members.map((member) => (
                <th key={member.id} scope="col" className="px-1 pb-2">
                  <span className="flex justify-center">
                    <PokemonAvatar
                      pokemon={member}
                      size="sm"
                      labelled={false}
                    />
                  </span>
                  <span className="sr-only">
                    {formatPokemonName(member.name)}
                  </span>
                </th>
              ))}
              <th
                scope="col"
                className="text-muted-foreground px-1 pb-2 text-xs font-medium"
              >
                Weak
              </th>
              <th
                scope="col"
                className="text-muted-foreground px-1 pb-2 text-xs font-medium"
              >
                Resist
              </th>
            </tr>
          </thead>
          <tbody>
            {matchups.map((matchup) => {
              const isThreat =
                matchup.weak >= 2 && matchup.weak > matchup.resistant;

              return (
                <tr
                  key={matchup.type}
                  className={cn(
                    'border-border/60 border-b last:border-0',
                    isThreat && 'bg-red-50'
                  )}
                >
                  <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                    <TypeBadge type={matchup.type} />
                  </th>
                  {matchup.multipliers.map((multiplier, index) => (
                    <td
                      key={members[index].id}
                      className="px-1 py-1.5 text-center"
                    >
                      <MultiplierCell multiplier={multiplier} />
                    </td>
                  ))}
                  <td
                    className={cn(
                      'px-1 text-center font-semibold tabular-nums',
                      matchup.weak > 0
                        ? 'text-red-700'
                        : 'text-muted-foreground/50'
                    )}
                  >
                    {matchup.weak}
                  </td>
                  <td
                    className={cn(
                      'px-1 text-center font-semibold tabular-nums',
                      matchup.resistant > 0
                        ? 'text-emerald-700'
                        : 'text-muted-foreground/50'
                    )}
                  >
                    {matchup.resistant}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
