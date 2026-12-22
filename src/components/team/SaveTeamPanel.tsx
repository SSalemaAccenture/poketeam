'use client';

import { Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { Button, buttonVariants } from '@/components/ui/button';
import { FormField } from '@/components/ui/FormField';
import { ApiError } from '@/lib/api/client';
import { saveTeam, updateSavedTeam } from '@/lib/api/teams';
import { format } from '@/lib/i18n/format';
import type { Dictionary } from '@/lib/i18n/types';
import { TeamNameSchema } from '@/schemas/team';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';

const PANEL_CLASSES =
  'space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6';

function getErrorMessage(error: unknown, t: Dictionary): string {
  if (error instanceof ApiError && error.status === 401) {
    return t.saveTeam.sessionExpired;
  }
  return error instanceof Error ? error.message : t.common.unknownError;
}

/** Saves the current team to the user's account, or updates the saved team it came from. */
export function SaveTeamPanel() {
  const router = useRouter();
  const { t, localePath } = useI18n();
  const { user, authStatus } = useAuthStore(
    useShallow((state) => ({ user: state.user, authStatus: state.status }))
  );
  const { members, source, setSource } = useTeamStore(
    useShallow((state) => ({
      members: state.members,
      source: state.source,
      setSource: state.setSource,
    }))
  );

  const [name, setName] = useState(source?.name ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (authStatus === 'loading') {
    return (
      <div
        className={`${PANEL_CLASSES} h-40 animate-pulse`}
        aria-hidden="true"
      />
    );
  }

  if (!user) {
    return (
      <section aria-labelledby="save-team" className={PANEL_CLASSES}>
        <h2 id="save-team" className="text-xl font-semibold">
          {t.saveTeam.visitorTitle}
        </h2>
        <p className="text-muted-foreground">{t.saveTeam.visitorDescription}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`${localePath('/login')}?next=/team`}
            className={buttonVariants()}
          >
            {t.saveTeam.logIn}
          </Link>
          <Link
            href={`${localePath('/signup')}?next=/team`}
            className={buttonVariants({ variant: 'outline' })}
          >
            {t.saveTeam.signUp}
          </Link>
        </div>
      </section>
    );
  }

  async function save(mode: 'create' | 'update') {
    const parsedName = TeamNameSchema.safeParse(name);
    if (!parsedName.success) {
      setError(parsedName.error.issues[0].message);
      return;
    }

    setError(null);
    setIsSaving(true);
    const input = {
      name: parsedName.data,
      pokemonIds: members.map((member) => member.id),
    };

    try {
      const team =
        mode === 'update' && source
          ? await updateSavedTeam(source.id, input)
          : await saveTeam(input);

      setSource({ id: team.id, name: team.name });
      setName(team.name);
      toast.success(
        format(mode === 'update' ? t.saveTeam.updated : t.saveTeam.saved, {
          name: team.name,
        }),
        {
          action: {
            label: t.saveTeam.myTeams,
            onClick: () => router.push(localePath('/teams')),
          },
        }
      );
    } catch (saveError) {
      if (
        mode === 'update' &&
        saveError instanceof ApiError &&
        saveError.status === 404
      ) {
        setSource(null);
        setError(t.saveTeam.teamGone);
      } else {
        setError(getErrorMessage(saveError, t));
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void save(source ? 'update' : 'create');
  }

  return (
    <section aria-labelledby="save-team" className={PANEL_CLASSES}>
      <div>
        <h2 id="save-team" className="text-xl font-semibold">
          {source ? t.saveTeam.updateTitle : t.saveTeam.createTitle}
        </h2>
        <p className="text-muted-foreground text-sm">
          {source
            ? format(t.saveTeam.updateDescription, { name: source.name })
            : t.saveTeam.createDescription}
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 sm:flex-row sm:items-start"
      >
        <div className="flex-1">
          <FormField
            id="team-name"
            name="name"
            label={t.saveTeam.nameLabel}
            placeholder={t.saveTeam.namePlaceholder}
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={error ?? undefined}
          />
        </div>
        <div className="flex flex-wrap gap-2 sm:pt-7">
          <Button type="submit" size="lg" disabled={isSaving} className="h-11">
            <Save data-icon="inline-start" />
            {isSaving
              ? t.saveTeam.saving
              : source
                ? t.saveTeam.update
                : t.saveTeam.save}
          </Button>
          {source ? (
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={isSaving}
              onClick={() => void save('create')}
              className="h-11"
            >
              {t.saveTeam.saveAsNew}
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
