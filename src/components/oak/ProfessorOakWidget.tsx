'use client';

import { RotateCcw, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type KeyboardEvent, useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { OakAvatar } from '@/components/oak/OakAvatar';
import { OakComposer } from '@/components/oak/OakComposer';
import { OakConversation } from '@/components/oak/OakConversation';
import { buttonVariants } from '@/components/ui/button';
import { translateError } from '@/lib/i18n/errors';
import { plural } from '@/lib/i18n/format';
import { stripLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useOakStore } from '@/store/oak-store';
import { useTeamStore } from '@/store/team-store';

const ICON_BUTTON =
  'flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Floating chat with Professor Oak, available on every page. */
export function ProfessorOakWidget() {
  const pathname = usePathname();
  const { t, locale, localePath } = useI18n();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const {
    isOpen,
    entries,
    status,
    error,
    remainingRequests: remaining,
    open,
    close,
    send,
    retry,
    reset,
  } = useOakStore(
    useShallow((state) => ({
      isOpen: state.isOpen,
      entries: state.entries,
      status: state.status,
      error: state.error,
      remainingRequests: state.remainingRequests,
      open: state.open,
      close: state.close,
      send: state.send,
      retry: state.retry,
      reset: state.reset,
    }))
  );

  const user = useAuthStore((state) => state.user);
  const members = useTeamStore((state) => state.members);
  const context = { teamIds: members.map((member) => member.id), locale };

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function handleClose() {
    close();
    launcherRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      handleClose();
    }
  }

  const quickPrompts = [
    ...(members.length > 0 ? [t.oak.prompts.review] : []),
    t.oak.prompts.balanced,
    t.oak.prompts.brock,
  ];

  return (
    <>
      {isOpen ? (
        <div
          id="professor-oak"
          role="dialog"
          aria-modal="false"
          aria-labelledby="professor-oak-title"
          onKeyDown={handleKeyDown}
          className="border-border bg-card fixed inset-x-2 top-20 bottom-2 z-50 flex flex-col overflow-hidden rounded-2xl border shadow-2xl sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-24 sm:h-[min(620px,calc(100vh-8rem))] sm:w-[400px]"
        >
          <header className="border-border flex items-center gap-3 border-b px-4 py-3">
            <OakAvatar className="size-10" />
            <div className="min-w-0 flex-1">
              <h2
                id="professor-oak-title"
                className="font-heading text-base leading-tight font-semibold"
              >
                {t.oak.name}
              </h2>
              <p className="text-muted-foreground text-xs">{t.oak.role}</p>
            </div>
            {entries.length > 0 ? (
              <button
                type="button"
                onClick={reset}
                aria-label={t.oak.newConversationLabel}
                title={t.oak.newConversation}
                className={ICON_BUTTON}
              >
                <RotateCcw aria-hidden="true" className="size-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleClose}
              aria-label={t.oak.close}
              className={ICON_BUTTON}
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4">
            {user ? (
              <OakConversation
                entries={entries}
                status={status}
                error={
                  status === 'error'
                    ? translateError(error, t, locale, t.oak.error)
                    : null
                }
                onRetry={() => void retry(context)}
                quickPrompts={quickPrompts}
                onQuickPrompt={(prompt) => void send(prompt, context)}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-2.5">
                  <OakAvatar className="mt-0.5 size-8" />
                  <p className="bg-muted rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm">
                    {t.oak.visitorGreeting}
                  </p>
                </div>
                <Link
                  href={`${localePath('/login')}?next=${encodeURIComponent(stripLocale(pathname))}`}
                  onClick={close}
                  className={cn(buttonVariants(), 'ml-10.5')}
                >
                  {t.oak.logIn}
                </Link>
              </div>
            )}
          </div>

          {user ? (
            <footer className="border-border space-y-2 border-t px-4 py-3">
              <OakComposer
                onSend={(message) => void send(message, context)}
                disabled={status === 'loading'}
                inputRef={inputRef}
              />
              <p className="text-muted-foreground text-[0.7rem]">
                {t.oak.disclaimer}
                {remaining !== null
                  ? ` ${plural(locale, remaining, t.oak.remaining)}`
                  : ''}
              </p>
            </footer>
          ) : null}
        </div>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        onClick={isOpen ? handleClose : open}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'professor-oak' : undefined}
        aria-label={isOpen ? t.oak.close : t.oak.open}
        title={t.oak.open}
        className={cn(
          'group focus-visible:outline-ring fixed right-5 bottom-5 z-50 flex size-18 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg ring-2 ring-zinc-900 transition duration-300 hover:-rotate-12 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4',
          isOpen && 'max-sm:hidden'
        )}
      >
        {/* A Poké Ball: red top, white bottom, black band and Professor Oak as the button. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1/2 bg-[#e3350d]"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-zinc-900"
        />
        <OakAvatar className="relative size-14 ring-2 ring-zinc-900" />
      </button>
    </>
  );
}
