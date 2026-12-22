'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import { TeamGradeBadge } from '@/components/team/TeamGradeBadge';
import { TeamScoreBreakdown } from '@/components/team/TeamScoreBreakdown';
import { Panel } from '@/components/ui/Panel';
import type { TeamScore } from '@/lib/team-score';

/** The team's grade and score, with the three criteria behind it. */
export function TeamRatingPanel({ score }: { score: TeamScore }) {
  const { t } = useI18n();

  return (
    <Panel
      title={t.analysis.rating.title}
      titleId="team-rating"
      description={t.analysis.rating.description}
    >
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="flex items-center gap-4">
          <TeamGradeBadge score={score} size="lg" />
          <div>
            <p className="font-heading text-3xl font-semibold tabular-nums">
              {score.total}
              <span className="text-muted-foreground text-lg">
                {' '}
                {t.analysis.rating.outOf}
              </span>
            </p>
            <p className="text-muted-foreground text-sm">
              {t.analysis.rating.grades[score.grade]}
            </p>
          </div>
        </div>
        <TeamScoreBreakdown criteria={score.criteria} />
      </div>
    </Panel>
  );
}
