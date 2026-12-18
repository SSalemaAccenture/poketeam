import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { TeamBuilder } from '@/components/team/TeamBuilder';
import { isCoachEnabled } from '@/lib/server/env';

export const metadata: Metadata = { title: 'My team' };

export default function TeamPage() {
  return (
    <>
      <PageHeader
        title="My team"
        description="Your current team of up to six Pokémon, and how it matches up against every type."
      />
      {/* Only a boolean reaches the browser, never the API key itself. */}
      <TeamBuilder coachEnabled={isCoachEnabled()} />
    </>
  );
}
