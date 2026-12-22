'use client';

import { ShieldAlert, ShieldCheck } from 'lucide-react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { MatchupChart } from '@/components/team/MatchupChart';
import { TeamCoverage } from '@/components/team/TeamCoverage';
import { TeamRatingPanel } from '@/components/team/TeamRatingPanel';
import { TeamThreats } from '@/components/team/TeamThreats';
import { scoreTeam } from '@/lib/team-score';
import { format, formatList } from '@/lib/i18n/format';
import { analyzeTeam } from '@/lib/type-chart';
import type { PokemonSummary } from '@/schemas/pokemon';

/** Explains, in plain language and with a chart, how the team holds up against every type. */
export function TeamAnalysisPanel({ members }: { members: PokemonSummary[] }) {
  const { t, locale } = useI18n();
  const analysis = analyzeTeam(members);
  const score = scoreTeam(members, analysis);
  const hasThreats = analysis.threats.length > 0;
  const VerdictIcon = hasThreats ? ShieldAlert : ShieldCheck;
  // The two biggest threats are enough for a one-line summary.
  const verdict = hasThreats
    ? format(t.analysis.verdictThreats, {
        types: formatList(
          locale,
          analysis.threats.slice(0, 2).map((threat) => t.types[threat.type])
        ),
      })
    : t.analysis.verdictBalanced;

  return (
    <section aria-labelledby="type-analysis" className="space-y-4">
      <div className="space-y-3">
        <h2 id="type-analysis" className="text-2xl font-semibold">
          {t.analysis.title}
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
          {verdict}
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
