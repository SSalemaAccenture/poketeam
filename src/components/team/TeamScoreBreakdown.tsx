import type { ScoreCriterion } from '@/lib/team-score';
import { cn } from '@/lib/utils';

interface TeamScoreBreakdownProps {
  criteria: ScoreCriterion[];
  /** Hides the one-line explanation under each bar, for small cards. */
  compact?: boolean;
  className?: string;
}

/** One labelled bar per scoring criterion. */
export function TeamScoreBreakdown({
  criteria,
  compact = false,
  className,
}: TeamScoreBreakdownProps) {
  return (
    <ul
      className={cn(
        compact ? 'grid grid-cols-3 gap-4' : 'grid gap-4 sm:grid-cols-3',
        className
      )}
    >
      {criteria.map((criterion) => (
        <li key={criterion.label} className="space-y-1.5">
          <div
            className={cn(
              'flex items-baseline justify-between gap-2',
              compact ? 'text-xs' : 'text-sm'
            )}
          >
            <span className="font-medium">{criterion.label}</span>
            <span className="text-muted-foreground tabular-nums">
              {criterion.points}/{criterion.max}
            </span>
          </div>
          <div
            role="meter"
            aria-label={criterion.label}
            aria-valuemin={0}
            aria-valuemax={criterion.max}
            aria-valuenow={criterion.points}
            aria-valuetext={criterion.description}
            title={criterion.description}
            className="bg-muted h-1.5 overflow-hidden rounded-full"
          >
            <div
              className="bg-primary h-full rounded-full transition-[width]"
              // The width depends on data, so it cannot be a static Tailwind class.
              style={{ width: `${(criterion.points / criterion.max) * 100}%` }}
            />
          </div>
          {compact ? null : (
            <p className="text-muted-foreground text-xs">
              {criterion.description}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
