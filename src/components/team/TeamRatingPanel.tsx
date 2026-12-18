import { GRADE_LABELS, TeamGradeBadge } from '@/components/team/TeamGradeBadge';
import { TeamScoreBreakdown } from '@/components/team/TeamScoreBreakdown';
import { Panel } from '@/components/ui/Panel';
import type { TeamScore } from '@/lib/team-score';

/** The team's grade and score, with the three criteria behind it. */
export function TeamRatingPanel({ score }: { score: TeamScore }) {
  return (
    <Panel
      title="Team rating"
      titleId="team-rating"
      description="How versatile your team is, judged on its types."
    >
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="flex items-center gap-4">
          <TeamGradeBadge score={score} size="lg" />
          <div>
            <p className="font-heading text-3xl font-semibold tabular-nums">
              {score.total}
              <span className="text-muted-foreground text-lg"> / 100</span>
            </p>
            <p className="text-muted-foreground text-sm">
              {GRADE_LABELS[score.grade]} team
            </p>
          </div>
        </div>
        <TeamScoreBreakdown criteria={score.criteria} />
      </div>
    </Panel>
  );
}
