'use client';

import { OakAvatar } from '@/components/oak/OakAvatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';
import { REVIEW_PROMPT, useOakStore } from '@/store/oak-store';
import { useTeamStore } from '@/store/team-store';

/** Opens the Professor Oak chat and asks him to review the current team. */
export function AskOakButton() {
  const user = useAuthStore((state) => state.user);
  const members = useTeamStore((state) => state.members);
  const status = useOakStore((state) => state.status);

  function handleClick() {
    const { open, send } = useOakStore.getState();
    open();
    if (user && members.length > 0) {
      void send(
        REVIEW_PROMPT,
        members.map((member) => member.id)
      );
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
      Ask Professor Oak
    </Button>
  );
}
