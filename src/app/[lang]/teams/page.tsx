import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { SavedTeamsList } from '@/components/team/SavedTeamsList';
import { getDictionary } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.savedTeams.metaTitle };
}

// Only reachable when logged in: src/proxy.ts redirects visitors to /login.
export default async function SavedTeamsPage() {
  const t = await getDictionary();

  return (
    <>
      <PageHeader
        title={t.savedTeams.title}
        description={t.savedTeams.description}
      />
      <SavedTeamsList />
    </>
  );
}
