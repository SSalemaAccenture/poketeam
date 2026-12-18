import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonType } from '@/schemas/pokemon';

export function TypeBadge({ type }: { type: PokemonType }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide capitalize',
        TYPE_STYLES[type].badge
      )}
    >
      {type}
    </span>
  );
}
