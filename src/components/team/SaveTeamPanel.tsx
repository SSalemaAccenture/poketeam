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
import { TeamNameSchema } from '@/schemas/team';
import { useAuthStore } from '@/store/auth-store';
import { useTeamStore } from '@/store/team-store';

const PANEL_CLASSES =
  'space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6';

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return 'Your session has expired. Please log in again.';
  }
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

/** Saves the current team to the user's account, or updates the saved team it came from. */
export function SaveTeamPanel() {
  const router = useRouter();
  const { localePath } = useI18n();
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
          Want to keep this team?
        </h2>
        <p className="text-muted-foreground">
          Log in to save it to your account and find it again on any device.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`${localePath('/login')}?next=/team`}
            className={buttonVariants()}
          >
            Log in to save
          </Link>
          <Link
            href={`${localePath('/signup')}?next=/team`}
            className={buttonVariants({ variant: 'outline' })}
          >
            Create an account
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
        mode === 'update' ? `“${team.name}” updated` : `“${team.name}” saved`,
        {
          action: {
            label: 'My teams',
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
        setError('This team no longer exists. Save it as a new team instead.');
      } else {
        setError(getErrorMessage(saveError));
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
          {source ? 'Update your saved team' : 'Save this team'}
        </h2>
        <p className="text-muted-foreground text-sm">
          {source
            ? `Loaded from “${source.name}”. Update it, or keep both by saving a new team.`
            : 'Give it a name to find it later in My teams.'}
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
            label="Team name"
            placeholder="e.g. Kanto champions"
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={error ?? undefined}
          />
        </div>
        <div className="flex flex-wrap gap-2 sm:pt-7">
          <Button type="submit" size="lg" disabled={isSaving} className="h-11">
            <Save data-icon="inline-start" />
            {isSaving ? 'Saving…' : source ? 'Update team' : 'Save team'}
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
              Save as new
            </Button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
