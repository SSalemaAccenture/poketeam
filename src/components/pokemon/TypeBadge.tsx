'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeIcon } from '@/components/pokemon/TypeIcon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import type { PokemonType } from '@/schemas/pokemon';

interface TypeBadgeProps {
  type: PokemonType;
  size?: 'sm' | 'md';
}

export function TypeBadge({ type, size = 'sm' }: TypeBadgeProps) {
  const { t } = useI18n();

  return (
    <span
      className={cn(
        'text-foreground inline-flex items-center rounded-full font-semibold ring-1 ring-inset',
        size === 'sm'
          ? 'gap-1.5 py-0.5 pr-2.5 pl-0.5 text-xs'
          : 'gap-2 py-1 pr-3.5 pl-1 text-sm',
        TYPE_STYLES[type].soft
      )}
    >
      <TypeIcon type={type} className={size === 'sm' ? 'size-5' : 'size-6'} />
      {t.types[type]}
    </span>
  );
}
