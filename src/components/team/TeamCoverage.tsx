'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { Panel } from '@/components/ui/Panel';
import { format } from '@/lib/i18n/format';
import { POKEMON_TYPES, type PokemonType } from '@/schemas/pokemon';

/** How many types the team's own types can hit super-effectively. */
export function TeamCoverage({
  uncoveredTypes,
}: {
  uncoveredTypes: PokemonType[];
}) {
  const { t } = useI18n();
  const text = t.analysis.coverage;
  const total = POKEMON_TYPES.length;
  const covered = total - uncoveredTypes.length;

  return (
    <Panel
      title={text.title}
      titleId="team-coverage"
      description={text.description}
    >
      <div className="space-y-2">
        <p className="font-heading text-3xl font-semibold tabular-nums">
          {covered}
          <span className="text-muted-foreground text-lg">
            {' '}
            {format(text.outOf, { total })}
          </span>
        </p>
        <div
          role="meter"
          aria-label={text.title}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={covered}
          className="bg-muted h-2 overflow-hidden rounded-full"
        >
          <div
            className="bg-primary h-full rounded-full transition-[width]"
            // The width depends on data, so it cannot be a static Tailwind class.
            style={{ width: `${(covered / total) * 100}%` }}
          />
        </div>
      </div>

      {uncoveredTypes.length > 0 ? (
        <div className="mt-5 space-y-2">
          <p className="text-sm font-medium">{text.uncovered}</p>
          <ul className="flex flex-wrap gap-1.5">
            {uncoveredTypes.map((type) => (
              <li key={type}>
                <TypeBadge type={type} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-muted-foreground mt-5 text-sm">{text.complete}</p>
      )}
    </Panel>
  );
}
