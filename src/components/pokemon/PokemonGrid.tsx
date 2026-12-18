import { PokemonCard } from '@/components/pokemon/PokemonCard';
import type { PokemonSummary } from '@/schemas/pokemon';

export const GRID_CLASSES =
  'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

export function PokemonGrid({ pokemon }: { pokemon: PokemonSummary[] }) {
  return (
    <ul className={GRID_CLASSES}>
      {pokemon.map((entry, index) => (
        <li key={entry.id}>
          <PokemonCard pokemon={entry} eager={index < 5} />
        </li>
      ))}
    </ul>
  );
}
