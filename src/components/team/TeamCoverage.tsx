import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { Panel } from '@/components/ui/Panel';
import { POKEMON_TYPES, type PokemonType } from '@/schemas/pokemon';

/** How many types the team's own types can hit super-effectively. */
export function TeamCoverage({
  uncoveredTypes,
}: {
  uncoveredTypes: PokemonType[];
}) {
  const total = POKEMON_TYPES.length;
  const covered = total - uncoveredTypes.length;

  return (
    <Panel
      title="Attack coverage"
      titleId="team-coverage"
      description="Types your Pokémon can hit for double damage with moves of their own type."
    >
      <div className="space-y-2">
        <p className="font-heading text-3xl font-semibold tabular-nums">
          {covered}
          <span className="text-muted-foreground text-lg">
            {' '}
            / {total} types
          </span>
        </p>
        <div
          role="meter"
          aria-label="Attack coverage"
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
          <p className="text-sm font-medium">
            No super-effective attack against
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {uncoveredTypes.map((type) => (
              <li key={type}>
                <TypeBadge type={type} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-muted-foreground mt-5 text-sm">
          Your team can hit every type hard.
        </p>
      )}
    </Panel>
  );
}
