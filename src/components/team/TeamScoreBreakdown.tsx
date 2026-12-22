'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import type { Locale } from '@/lib/i18n/config';
import { format, plural } from '@/lib/i18n/format';
import type { Dictionary } from '@/lib/i18n/types';
import type { ScoreCriterion } from '@/lib/team-score';
import { cn } from '@/lib/utils';

interface TeamScoreBreakdownProps {
  criteria: ScoreCriterion[];
  /** Hides the one-line explanation under each bar, for small cards. */
  compact?: boolean;
  className?: string;
}

/** Turns the facts behind a criterion into a label and a sentence. */
function describeCriterion(
  criterion: ScoreCriterion,
  t: Dictionary,
  locale: Locale
): { label: string; description: string } {
  const rating = t.analysis.rating;

  switch (criterion.id) {
    case 'offense':
      return {
        label: rating.offense,
        description: format(rating.offenseDetails, {
          covered: criterion.covered,
          total: criterion.total,
        }),
      };
    case 'defense':
      return {
        label: rating.defense,
        description: format(rating.defenseDetails, {
          resisted: criterion.resisted,
          total: criterion.total,
          weaknesses: plural(
            locale,
            criterion.sharedWeaknesses,
            rating.sharedWeaknesses
          ),
        }),
      };
    case 'variety':
      return {
        label: rating.variety,
        description: format(rating.varietyDetails, {
          types: plural(locale, criterion.distinctTypes, rating.distinctTypes),
          filled: criterion.filled,
          max: criterion.slots,
        }),
      };
  }
}

/** One labelled bar per scoring criterion. */
export function TeamScoreBreakdown({
  criteria,
  compact = false,
  className,
}: TeamScoreBreakdownProps) {
  const { t, locale } = useI18n();

  return (
    <ul
      className={cn(
        compact ? 'grid grid-cols-3 gap-4' : 'grid gap-4 sm:grid-cols-3',
        className
      )}
    >
      {criteria.map((criterion) => {
        const { label, description } = describeCriterion(criterion, t, locale);

        return (
          <li key={criterion.id} className="space-y-1.5">
            <div
              className={cn(
                'flex items-baseline justify-between gap-2',
                compact ? 'text-xs' : 'text-sm'
              )}
            >
              <span className="font-medium">{label}</span>
              <span className="text-muted-foreground tabular-nums">
                {criterion.points}/{criterion.max}
              </span>
            </div>
            <div
              role="meter"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={criterion.max}
              aria-valuenow={criterion.points}
              aria-valuetext={description}
              title={description}
              className="bg-muted h-1.5 overflow-hidden rounded-full"
            >
              <div
                className="bg-primary h-full rounded-full transition-[width]"
                // The width depends on data, so it cannot be a static Tailwind class.
                style={{
                  width: `${(criterion.points / criterion.max) * 100}%`,
                }}
              />
            </div>
            {compact ? null : (
              <p className="text-muted-foreground text-xs">{description}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
