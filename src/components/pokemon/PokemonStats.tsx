import type { Pokemon } from '@/schemas/pokemon';

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
};

// The highest base stat of any Pokémon is 255.
const MAX_BASE_STAT = 255;

function getBarColor(value: number): string {
  if (value < 50) return 'bg-[#F25C54]';
  if (value < 80) return 'bg-[#F7B538]';
  if (value < 110) return 'bg-[#7AC74C]';
  return 'bg-[#2BB673]';
}

export function PokemonStats({ stats }: { stats: Pokemon['stats'] }) {
  const total = stats.reduce((sum, stat) => sum + stat.value, 0);

  return (
    <dl className="space-y-3">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="grid grid-cols-[5rem_2.5rem_1fr] items-center gap-3"
        >
          <dt className="text-muted-foreground text-sm">
            {STAT_LABELS[stat.name] ?? stat.name}
          </dt>
          <dd className="text-right font-semibold tabular-nums">
            {stat.value}
          </dd>
          <dd
            aria-hidden="true"
            className="bg-muted h-2.5 overflow-hidden rounded-full"
          >
            <div
              className={`h-full rounded-full ${getBarColor(stat.value)}`}
              // The width depends on data, so it cannot be a static Tailwind class.
              style={{
                width: `${Math.min(100, (stat.value / MAX_BASE_STAT) * 100)}%`,
              }}
            />
          </dd>
        </div>
      ))}
      <div className="border-border grid grid-cols-[5rem_2.5rem_1fr] items-center gap-3 border-t pt-3">
        <dt className="text-sm font-semibold">Total</dt>
        <dd className="text-right font-semibold tabular-nums">{total}</dd>
      </div>
    </dl>
  );
}
