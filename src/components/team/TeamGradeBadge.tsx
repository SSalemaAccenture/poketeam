'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import { format } from '@/lib/i18n/format';
import type { TeamGrade, TeamScore } from '@/lib/team-score';
import { cn } from '@/lib/utils';

const GRADE_STYLES: Record<TeamGrade, string> = {
  S: 'bg-amber-100 text-amber-800 ring-amber-300',
  A: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
  B: 'bg-sky-100 text-sky-800 ring-sky-300',
  C: 'bg-orange-100 text-orange-800 ring-orange-300',
  D: 'bg-zinc-100 text-zinc-700 ring-zinc-300',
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
  const { t } = useI18n();

  return (
    <span
      role="img"
      aria-label={format(t.analysis.rating.gradeLabel, {
        grade: score.grade,
        total: score.total,
      })}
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
