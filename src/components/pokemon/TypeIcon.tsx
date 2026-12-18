import { TYPE_ICONS } from '@/components/pokemon/type-icon-data';
import { cn } from '@/lib/utils';
import type { PokemonType } from '@/schemas/pokemon';

interface TypeIconProps {
  type: PokemonType;
  className?: string;
  /** Accessible name; omit when the type name is already written next to the icon. */
  title?: string;
}

/** Official-style type symbol (circle + glyph), drawn inline so it needs no network request. */
export function TypeIcon({ type, className, title }: TypeIconProps) {
  const icon = TYPE_ICONS[type];

  return (
    <svg
      viewBox="0 0 256 256"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('size-5 shrink-0', className)}
    >
      <circle cx="128" cy="128" r="128" fill={icon.color} />
      {icon.shapes.map((shape, index) =>
        shape.kind === 'circle' ? (
          <circle
            key={index}
            cx={shape.cx}
            cy={shape.cy}
            r={shape.r}
            fill={shape.fill}
          />
        ) : (
          <path key={index} d={shape.d} fill={shape.fill} />
        )
      )}
    </svg>
  );
}
