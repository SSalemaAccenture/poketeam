import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { TeamBuilder } from '@/components/team/TeamBuilder';
import { getDictionary } from '@/lib/i18n/server';
import { isCoachEnabled } from '@/lib/server/env';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.team.metaTitle };
}

export default async function TeamPage() {
  const t = await getDictionary();

  return (
    <>
      <PageHeader title={t.team.title} description={t.team.description} />
      {/* Only a boolean reaches the browser, never the API key itself. */}
      <TeamBuilder coachEnabled={isCoachEnabled()} />
    </>
  );
}
