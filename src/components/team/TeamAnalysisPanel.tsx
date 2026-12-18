import { ShieldAlert, ShieldCheck } from 'lucide-react';

import { MatchupChart } from '@/components/team/MatchupChart';
import { TeamCoverage } from '@/components/team/TeamCoverage';
import { TeamRatingPanel } from '@/components/team/TeamRatingPanel';
import { TeamThreats } from '@/components/team/TeamThreats';
import { scoreTeam } from '@/lib/team-score';
import { analyzeTeam, getTeamVerdict } from '@/lib/type-chart';
import type { PokemonSummary } from '@/schemas/pokemon';

/** Explains, in plain language and with a chart, how the team holds up against every type. */
export function TeamAnalysisPanel({ members }: { members: PokemonSummary[] }) {
  const analysis = analyzeTeam(members);
  const score = scoreTeam(members, analysis);
  const hasThreats = analysis.threats.length > 0;
  const VerdictIcon = hasThreats ? ShieldAlert : ShieldCheck;

  return (
    <section aria-labelledby="type-analysis" className="space-y-4">
      <div className="space-y-3">
        <h2 id="type-analysis" className="text-2xl font-semibold">
          Type analysis
        </h2>
        <p className="bg-card ring-border flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium shadow-xs ring-1">
          <VerdictIcon
            aria-hidden="true"
            className={
              hasThreats
                ? 'text-primary size-5 shrink-0'
                : 'size-5 shrink-0 text-emerald-600'
            }
          />
          {getTeamVerdict(analysis)}
        </p>
      </div>

      <TeamRatingPanel score={score} />

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <TeamThreats threats={analysis.threats} members={members} />
        <TeamCoverage uncoveredTypes={analysis.uncoveredTypes} />
      </div>

      <MatchupChart matchups={analysis.matchups} members={members} />
    </section>
  );
}
