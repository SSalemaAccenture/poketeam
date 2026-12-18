'use client';

import { Download, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { type FormEvent, useState } from 'react';

import { TeamGradeBadge } from '@/components/team/TeamGradeBadge';
import { TeamScoreBreakdown } from '@/components/team/TeamScoreBreakdown';
import { Button } from '@/components/ui/button';
import { formatPokemonName } from '@/lib/pokemon';
import { scoreTeam } from '@/lib/team-score';
import { TeamNameSchema, MAX_TEAM_SIZE, type SavedTeam } from '@/schemas/team';

interface SavedTeamCardProps {
  team: SavedTeam;
  onLoad: (team: SavedTeam) => void;
  /** Resolves to an error message, or `null` when the rename worked. */
  onRename: (team: SavedTeam, name: string) => Promise<string | null>;
  onDelete: (team: SavedTeam) => Promise<void>;
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function SavedTeamCard({
  team,
  onLoad,
  onRename,
  onDelete,
}: SavedTeamCardProps) {
  const [mode, setMode] = useState<'view' | 'rename' | 'confirm-delete'>(
    'view'
  );
  const [name, setName] = useState(team.name);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = TeamNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsBusy(true);
    const renameError = await onRename(team, parsed.data);
    setIsBusy(false);
    setError(renameError);
    if (!renameError) {
      setMode('view');
    }
  }

  async function handleDelete() {
    setIsBusy(true);
    await onDelete(team);
    setIsBusy(false);
  }

  const inputId = `team-name-${team.id}`;
  const score = scoreTeam(team.pokemon);

  return (
    <article className="bg-card border-border flex h-full flex-col gap-4 rounded-2xl border p-5 shadow-xs">
      {mode === 'rename' ? (
        <form onSubmit={handleRename} noValidate className="space-y-2">
          <label htmlFor={inputId} className="sr-only">
            Team name
          </label>
          <input
            id={inputId}
            value={name}
            maxLength={40}
            autoFocus
            onChange={(event) => setName(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className="border-input bg-card font-heading focus-visible:border-ring focus-visible:ring-ring/30 h-10 w-full rounded-xl border px-3 text-lg font-semibold outline-none focus-visible:ring-3"
          />
          {error ? (
            <p id={`${inputId}-error`} className="text-destructive text-sm">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isBusy}>
              Save name
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setMode('view');
                setName(team.name);
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-semibold break-words">{team.name}</h2>
            <p className="text-muted-foreground text-sm">
              {team.pokemon.length} Pokémon · Updated{' '}
              <time dateTime={team.updatedAt}>
                {dateFormatter.format(new Date(team.updatedAt))}
              </time>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="text-muted-foreground text-sm tabular-nums"
            >
              {score.total}/100
            </span>
            <TeamGradeBadge score={score} />
          </div>
        </header>
      )}

      <ul
        className="grid grid-cols-6 gap-1.5"
        aria-label={`Pokémon in ${team.name}`}
      >
        {Array.from({ length: MAX_TEAM_SIZE }, (_, index) => {
          const pokemon = team.pokemon[index];
          return (
            <li
              key={pokemon?.id ?? `empty-${index}`}
              className="bg-secondary flex aspect-square items-center justify-center rounded-xl"
            >
              {pokemon?.image ? (
                <Image
                  src={pokemon.image}
                  alt={formatPokemonName(pokemon.name)}
                  title={formatPokemonName(pokemon.name)}
                  width={56}
                  height={56}
                  className="size-full object-contain p-0.5"
                />
              ) : null}
            </li>
          );
        })}
      </ul>

      <TeamScoreBreakdown criteria={score.criteria} compact />

      <div className="mt-auto flex flex-wrap gap-2">
        {mode === 'confirm-delete' ? (
          <div
            role="group"
            aria-label="Confirm deletion"
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-sm font-medium">Delete this team?</span>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={isBusy}
              onClick={handleDelete}
            >
              Yes, delete
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setMode('view')}
            >
              Keep it
            </Button>
          </div>
        ) : (
          <>
            <Button type="button" size="sm" onClick={() => onLoad(team)}>
              <Download data-icon="inline-start" />
              Load into builder
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setMode('rename')}
              aria-label={`Rename ${team.name}`}
            >
              <Pencil data-icon="inline-start" />
              Rename
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setMode('confirm-delete')}
              aria-label={`Delete ${team.name}`}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 data-icon="inline-start" />
              Delete
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
