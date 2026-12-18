import type { TeamGrade, TeamScore } from '@/lib/team-score';
import { cn } from '@/lib/utils';

const GRADE_STYLES: Record<TeamGrade, string> = {
  S: 'bg-amber-100 text-amber-800 ring-amber-300',
  A: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
  B: 'bg-sky-100 text-sky-800 ring-sky-300',
  C: 'bg-orange-100 text-orange-800 ring-orange-300',
  D: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
};

export const GRADE_LABELS: Record<TeamGrade, string> = {
  S: 'Outstanding',
  A: 'Strong',
  B: 'Solid',
  C: 'Uneven',
  D: 'Fragile',
};

interface TeamGradeBadgeProps {
  score: TeamScore;
  size?: 'sm' | 'lg';
  className?: string;
}

/** The team's letter grade in a tinted tile, with the score for screen readers. */
export function TeamGradeBadge({
  score,
  size = 'sm',
  className,
}: TeamGradeBadgeProps) {
  return (
    <span
      role="img"
      aria-label={`Grade ${score.grade}, ${score.total} out of 100`}
      className={cn(
        'font-heading inline-flex shrink-0 items-center justify-center font-bold ring-1 ring-inset',
        size === 'lg'
          ? 'size-16 rounded-2xl text-4xl'
          : 'size-10 rounded-xl text-xl',
        GRADE_STYLES[score.grade],
        className
      )}
    >
      {score.grade}
    </span>
  );
}
