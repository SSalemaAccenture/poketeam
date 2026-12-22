'use client';

import { useI18n } from '@/components/i18n/I18nProvider';
import { OakAvatar } from '@/components/oak/OakAvatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';
import { useOakStore } from '@/store/oak-store';
import { useTeamStore } from '@/store/team-store';

/** Opens the Professor Oak chat and asks him to review the current team. */
export function AskOakButton() {
  const { t, locale } = useI18n();
  const user = useAuthStore((state) => state.user);
  const members = useTeamStore((state) => state.members);
  const status = useOakStore((state) => state.status);

  function handleClick() {
    const { open, send } = useOakStore.getState();
    open();
    if (user && members.length > 0) {
      void send(t.oak.prompts.review, {
        teamIds: members.map((member) => member.id),
        locale,
      });
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={status === 'loading'}
    >
      <OakAvatar className="-ml-1 size-6" />
      {t.oak.ask}
    </Button>
  );
}
