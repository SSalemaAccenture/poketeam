import { GRID_CLASSES } from '@/components/pokemon/PokemonGrid';

/** Placeholder grid displayed while the Pokédex is loading. */
export function PokemonGridSkeleton({
  count = 10,
  label,
}: {
  count?: number;
  /** Announced to screen readers while the Pokédex is loading. */
  label: string;
}) {
  return (
    <div role="status" aria-label={label}>
      <ul className={GRID_CLASSES} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="bg-card border-border overflow-hidden rounded-2xl border"
          >
            <div className="bg-muted aspect-square animate-pulse" />
            <div className="space-y-2 p-4">
              <div className="bg-muted h-5 w-2/3 animate-pulse rounded-full" />
              <div className="bg-muted h-4 w-1/3 animate-pulse rounded-full" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
