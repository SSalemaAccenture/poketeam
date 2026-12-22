import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { SavedTeamsList } from '@/components/team/SavedTeamsList';

export const metadata: Metadata = { title: 'My teams' };

// Only reachable when logged in: src/proxy.ts redirects visitors to /login.
export default function SavedTeamsPage() {
  return (
    <>
      <PageHeader
        title="My teams"
        description="The teams saved to your account. Load one into the builder to change it."
      />
      <SavedTeamsList />
    </>
  );
}
