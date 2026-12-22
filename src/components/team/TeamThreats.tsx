'use client';

import { ShieldCheck } from 'lucide-react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { PokemonAvatar } from '@/components/pokemon/PokemonAvatar';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { Panel } from '@/components/ui/Panel';
import { format, plural } from '@/lib/i18n/format';
import type { TypeMatchup } from '@/lib/type-chart';
import type { PokemonSummary } from '@/schemas/pokemon';

interface TeamThreatsProps {
  threats: TypeMatchup[];
  members: PokemonSummary[];
}

/** Attack types that hit several team members super-effectively. */
export function TeamThreats({ threats, members }: TeamThreatsProps) {
  const { t, locale } = useI18n();
  const text = t.analysis.threats;

  return (
    <Panel
      title={text.title}
      titleId="team-threats"
      description={text.description}
    >
      {threats.length === 0 ? (
        <p className="bg-muted flex items-center gap-2 rounded-xl px-4 py-3 text-sm">
          <ShieldCheck
            aria-hidden="true"
            className="size-5 shrink-0 text-emerald-600"
          />
          {text.none}
        </p>
      ) : (
        <ul className="divide-border divide-y">
          {threats.map((threat) => {
            const weakMembers = members.filter(
              (_, index) => threat.multipliers[index] > 1
            );

            return (
              <li
                key={threat.type}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
              >
                <div className="w-28">
                  <TypeBadge type={threat.type} />
                </div>
                <div className="min-w-40 flex-1 text-sm">
                  <p className="font-medium">
                    {format(text.hits, {
                      weak: threat.weak,
                      total: members.length,
                    })}
                  </p>
                  <p className="text-muted-foreground">
                    {threat.resistant === 0
                      ? text.noResistance
                      : plural(locale, threat.resistant, text.resistance)}
                  </p>
                </div>
                <ul className="flex -space-x-2" aria-label={text.weakPokemon}>
                  {weakMembers.map((member) => (
                    <li key={member.id}>
                      <PokemonAvatar pokemon={member} size="sm" />
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
