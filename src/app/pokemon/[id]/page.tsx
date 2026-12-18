import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PokemonNavigation } from '@/components/pokemon/PokemonNavigation';
import { PokemonStats } from '@/components/pokemon/PokemonStats';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { AddToTeamButton } from '@/components/team/AddToTeamButton';
import { getPokemon, getPokemonSpecies } from '@/lib/api/pokemon';
import {
  formatPokedexNumber,
  formatPokemonName,
  toPokemonSummary,
} from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';
import { POKEDEX_SIZE, PokemonIdSchema } from '@/schemas/pokemon';

/** Pre-renders the 151 details pages at build time. */
export function generateStaticParams() {
  return Array.from({ length: POKEDEX_SIZE }, (_, index) => ({
    id: String(index + 1),
  }));
}

export async function generateMetadata(
  props: PageProps<'/pokemon/[id]'>
): Promise<Metadata> {
  const { id } = await props.params;
  const parsedId = PokemonIdSchema.safeParse(id);
  const pokemon = parsedId.success ? await getPokemon(parsedId.data) : null;

  return {
    title: pokemon ? formatPokemonName(pokemon.name) : 'Pokémon not found',
  };
}

export default async function PokemonDetailsPage(
  props: PageProps<'/pokemon/[id]'>
) {
  const { id: rawId } = await props.params;

  // "/pokemon/abc" or "/pokemon/999" are not part of the Kanto Pokédex.
  const parsedId = PokemonIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    notFound();
  }

  const id = parsedId.data;
  const [pokemon, species, previous, next] = await Promise.all([
    getPokemon(id),
    getPokemonSpecies(id),
    id > 1 ? getPokemon(id - 1) : null,
    id < POKEDEX_SIZE ? getPokemon(id + 1) : null,
  ]);

  if (!pokemon) {
    notFound();
  }

  const name = formatPokemonName(pokemon.name);

  return (
    <div className="space-y-8">
      <Link
        href="/pokemon"
        className="text-muted-foreground hover:text-foreground focus-visible:outline-ring inline-flex items-center gap-2 rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to the Pokédex
      </Link>

      <article className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div
          className={cn(
            'relative flex aspect-square items-center justify-center overflow-hidden rounded-[2rem]',
            TYPE_STYLES[pokemon.types[0]].tint
          )}
        >
          <span
            aria-hidden="true"
            className="font-heading text-foreground/10 absolute top-4 left-6 text-6xl font-bold sm:text-7xl"
          >
            {formatPokedexNumber(pokemon.id)}
          </span>
          {pokemon.image ? (
            <Image
              src={pokemon.image}
              alt={`Official artwork of ${name}`}
              width={420}
              height={420}
              sizes="(min-width: 1024px) 420px, 80vw"
              preload
              className="relative size-4/5 object-contain drop-shadow-xl"
            />
          ) : null}
        </div>

        <div className="space-y-6">
          <header className="space-y-3">
            <p className="font-heading text-muted-foreground text-lg font-semibold">
              {formatPokedexNumber(pokemon.id)}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {name}
            </h1>
            {species?.genus ? (
              <p className="text-muted-foreground">{species.genus}</p>
            ) : null}
            <ul className="flex flex-wrap gap-2" aria-label="Types">
              {pokemon.types.map((type) => (
                <li key={type}>
                  <TypeBadge type={type} />
                </li>
              ))}
            </ul>
          </header>

          {species?.description ? (
            <p className="max-w-prose text-lg leading-relaxed">
              {species.description}
            </p>
          ) : null}

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="bg-card ring-border rounded-2xl p-4 ring-1">
              <dt className="text-muted-foreground text-sm">Height</dt>
              <dd className="font-heading text-xl font-semibold">
                {pokemon.heightInMeters} m
              </dd>
            </div>
            <div className="bg-card ring-border rounded-2xl p-4 ring-1">
              <dt className="text-muted-foreground text-sm">Weight</dt>
              <dd className="font-heading text-xl font-semibold">
                {pokemon.weightInKg} kg
              </dd>
            </div>
            <div className="bg-card ring-border col-span-2 rounded-2xl p-4 ring-1 sm:col-span-1">
              <dt className="text-muted-foreground text-sm">Abilities</dt>
              {pokemon.abilities.map((ability) => (
                <dd key={ability.name} className="font-semibold">
                  {formatPokemonName(ability.name)}
                  {ability.isHidden ? (
                    <span className="text-muted-foreground ml-1 text-xs font-normal">
                      (hidden)
                    </span>
                  ) : null}
                </dd>
              ))}
            </div>
          </dl>

          <AddToTeamButton pokemon={toPokemonSummary(pokemon)} />

          <section aria-labelledby="base-stats" className="space-y-4">
            <h2 id="base-stats" className="text-2xl font-semibold">
              Base stats
            </h2>
            <PokemonStats stats={pokemon.stats} />
          </section>
        </div>
      </article>

      <PokemonNavigation
        previous={previous ? toPokemonSummary(previous) : null}
        next={next ? toPokemonSummary(next) : null}
      />
    </div>
  );
}
