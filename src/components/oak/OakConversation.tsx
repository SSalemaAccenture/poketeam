'use client';

import { RotateCcw } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { OakAvatar } from '@/components/oak/OakAvatar';
import { OakSwapCard } from '@/components/oak/OakSwapCard';
import { OakTeamProposal } from '@/components/oak/OakTeamProposal';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type ChatEntry, useOakStore } from '@/store/oak-store';

function OakBubble({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <OakAvatar className="mt-0.5 size-8" />
      <div
        className={cn(
          'bg-muted min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm',
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}

interface OakConversationProps {
  entries: ChatEntry[];
  status: 'idle' | 'loading' | 'error';
  error: string | null;
  onRetry: () => void;
  /** Shortcut prompts shown before the first message. */
  quickPrompts: string[];
  onQuickPrompt: (prompt: string) => void;
}

export function OakConversation({
  entries,
  status,
  error,
  onRetry,
  quickPrompts,
  onQuickPrompt,
}: OakConversationProps) {
  const { t } = useI18n();
  const endRef = useRef<HTMLDivElement>(null);
  const markSwapApplied = useOakStore((state) => state.markSwapApplied);
  const markTeamLoaded = useOakStore((state) => state.markTeamLoaded);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [entries.length, status]);

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label={t.oak.conversationLabel}
      className="space-y-4"
    >
      <OakBubble>
        <p>{t.oak.greeting}</p>
      </OakBubble>

      {entries.length === 0 && quickPrompts.length > 0 ? (
        <ul
          className="flex flex-wrap gap-2 pl-10.5"
          aria-label={t.oak.suggestionsLabel}
        >
          {quickPrompts.map((prompt) => (
            <li key={prompt}>
              <button
                type="button"
                onClick={() => onQuickPrompt(prompt)}
                className="border-border bg-card hover:border-primary hover:text-primary focus-visible:outline-ring rounded-full border px-3 py-1.5 text-left text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {prompt}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {entries.map((entry) =>
        entry.role === 'user' ? (
          <div key={entry.id} className="flex justify-end">
            <p className="bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-sm whitespace-pre-wrap">
              {entry.content}
            </p>
          </div>
        ) : (
          <OakBubble key={entry.id}>
            <p className="whitespace-pre-wrap">{entry.content}</p>
            {entry.swaps.length > 0 ? (
              <ul
                className="space-y-2"
                aria-label={t.oak.suggestedChangesLabel}
              >
                {entry.swaps.map((swap) => (
                  <OakSwapCard
                    key={swap.with.id}
                    swap={swap}
                    isApplied={entry.appliedSwaps.includes(swap.with.id)}
                    onApplied={() => markSwapApplied(entry.id, swap.with.id)}
                  />
                ))}
              </ul>
            ) : null}
            {entry.newTeam ? (
              <OakTeamProposal
                team={entry.newTeam}
                isLoaded={entry.teamLoaded}
                onLoaded={() => markTeamLoaded(entry.id)}
              />
            ) : null}
          </OakBubble>
        )
      )}

      {status === 'loading' ? (
        <OakBubble>
          <p
            role="status"
            className="text-muted-foreground flex items-center gap-1.5"
          >
            <span className="sr-only">{t.oak.thinking}</span>
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                aria-hidden="true"
                className="bg-muted-foreground size-1.5 animate-bounce rounded-full"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </p>
        </OakBubble>
      ) : null}

      {status === 'error' && error ? (
        <div
          role="alert"
          className="bg-destructive/10 text-destructive ml-10.5 space-y-2 rounded-xl px-3.5 py-2.5 text-sm"
        >
          <p>{error}</p>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>
            <RotateCcw data-icon="inline-start" />
            {t.common.tryAgain}
          </Button>
        </div>
      ) : null}

      <div ref={endRef} />
    </div>
  );
}
