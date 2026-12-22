'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TypeIcon } from '@/components/pokemon/TypeIcon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import { POKEMON_TYPES, type PokemonType } from '@/schemas/pokemon';

interface TypeFilterProps {
  value: PokemonType | 'all';
  onChange: (type: PokemonType | 'all') => void;
}

const CHIP_CLASSES =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const IDLE_CHIP_CLASSES =
  'bg-card text-foreground ring-border hover:ring-foreground/40';

/**
 * Type chips. On mobile they are folded behind a toggle button and shown as a
 * grid; from `sm` up they are always visible and wrap on several lines.
 */
export function TypeFilter({ value, onChange }: TypeFilterProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();

  function select(type: PokemonType | 'all') {
    onChange(type);
    setIsOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring/30 flex h-11 w-full items-center gap-2 rounded-full border px-4 text-sm shadow-xs transition outline-none focus-visible:ring-3 sm:hidden"
      >
        <span className="text-muted-foreground">
          {t.pokedex.typeFilterToggle}
        </span>
        {value === 'all' ? (
          <span className="font-medium">{t.pokedex.allTypes}</span>
        ) : (
          <span className="flex items-center gap-1.5 font-medium">
            <TypeIcon type={value} className="size-5" />
            {t.types[value]}
          </span>
        )}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'text-muted-foreground ml-auto size-4 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <div
        id={panelId}
        role="group"
        aria-label={t.pokedex.typeFilterLabel}
        className={cn(
          'mt-3 grid-cols-2 gap-1.5 min-[400px]:grid-cols-3 sm:mt-0 sm:flex sm:flex-wrap',
          isOpen ? 'grid' : 'hidden'
        )}
      >
        <button
          type="button"
          aria-pressed={value === 'all'}
          onClick={() => select('all')}
          className={cn(
            CHIP_CLASSES,
            'px-3',
            value === 'all'
              ? 'bg-foreground text-background ring-foreground'
              : IDLE_CHIP_CLASSES
          )}
        >
          {t.pokedex.allTypes}
        </button>
        {POKEMON_TYPES.map((type) => {
          const isSelected = value === type;

          return (
            <button
              key={type}
              type="button"
              aria-pressed={isSelected}
              // Clicking the selected type again shows every type.
              onClick={() => select(isSelected ? 'all' : type)}
              className={cn(
                CHIP_CLASSES,
                'pr-3 pl-1',
                isSelected
                  ? cn(
                      TYPE_STYLES[type].soft,
                      'text-foreground ring-foreground/70 ring-2'
                    )
                  : IDLE_CHIP_CLASSES
              )}
            >
              <TypeIcon type={type} className="size-5" />
              {t.types[type]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
