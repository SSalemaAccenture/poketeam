'use client';

import { SendHorizontal } from 'lucide-react';
import {
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useState,
} from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { plural } from '@/lib/i18n/format';
import { MAX_TRAINER_MESSAGE_LENGTH } from '@/schemas/professor-oak';

interface OakComposerProps {
  onSend: (message: string) => void;
  disabled: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
}

export function OakComposer({ onSend, disabled, inputRef }: OakComposerProps) {
  const { t, locale } = useI18n();
  const [message, setMessage] = useState('');
  const remaining = MAX_TRAINER_MESSAGE_LENGTH - message.length;

  function submit() {
    if (disabled || message.trim() === '') {
      return;
    }
    onSend(message);
    setMessage('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends the message, Shift + Enter adds a new line.
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <label htmlFor="oak-message" className="sr-only">
        {t.oak.messageLabel}
      </label>
      <textarea
        id="oak-message"
        ref={inputRef}
        rows={2}
        value={message}
        maxLength={MAX_TRAINER_MESSAGE_LENGTH}
        placeholder={t.oak.messagePlaceholder}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={handleKeyDown}
        aria-describedby={remaining < 50 ? 'oak-message-count' : undefined}
        className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/30 max-h-32 min-h-11 flex-1 resize-none rounded-xl border px-3 py-2.5 text-sm outline-none focus-visible:ring-3"
      />
      <button
        type="submit"
        disabled={disabled || message.trim() === ''}
        aria-label={t.oak.send}
        className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-ring flex size-11 shrink-0 items-center justify-center rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40"
      >
        <SendHorizontal aria-hidden="true" className="size-5" />
      </button>
      {remaining < 50 ? (
        <span id="oak-message-count" className="sr-only">
          {plural(locale, remaining, t.oak.charactersLeft)}
        </span>
      ) : null}
    </form>
  );
}
