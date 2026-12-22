import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PokemonNavigation } from '@/components/pokemon/PokemonNavigation';
import { PokemonStats } from '@/components/pokemon/PokemonStats';
import { TypeBadge } from '@/components/pokemon/TypeBadge';
import { AddToTeamButton } from '@/components/team/AddToTeamButton';
import {
  getAbility,
  getPokemon,
  getPokemonSpecies,
  getPokemonSummary,
} from '@/lib/api/pokemon';
import { localizePath } from '@/lib/i18n/paths';
import { format, formatMeasure } from '@/lib/i18n/format';
import { getDictionary, getLocale } from '@/lib/i18n/server';
import {
  formatPokedexNumber,
  formatSlug,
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
  props: PageProps<'/[lang]/pokemon/[id]'>
): Promise<Metadata> {
  const { id } = await props.params;
  const parsedId = PokemonIdSchema.safeParse(id);
  const [species, locale, t] = await Promise.all([
    parsedId.success ? getPokemonSpecies(parsedId.data) : null,
    getLocale(),
    getDictionary(),
  ]);

  return { title: species ? species.names[locale] : t.pokemon.notFound };
}

export default async function PokemonDetailsPage(
  props: PageProps<'/[lang]/pokemon/[id]'>
) {
  const { id: rawId } = await props.params;

  // "/pokemon/abc" or "/pokemon/999" are not part of the Kanto Pokédex.
  const parsedId = PokemonIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    notFound();
  }

  const id = parsedId.data;
  const [pokemon, species, previous, next, locale, t] = await Promise.all([
    getPokemon(id),
    getPokemonSpecies(id),
    id > 1 ? getPokemonSummary(id - 1) : null,
    id < POKEDEX_SIZE ? getPokemonSummary(id + 1) : null,
    getLocale(),
    getDictionary(),
  ]);

  if (!pokemon || !species) {
    notFound();
  }

  const abilityNames = await Promise.all(
    pokemon.abilities.map((ability) => getAbility(ability.name))
  );
  const name = species.names[locale];
  const genus = species.genus[locale];
  const description = species.description[locale];

  return (
    <div className="space-y-8">
      <Link
        href={localizePath(locale, '/pokemon')}
        className="text-muted-foreground hover:text-foreground focus-visible:outline-ring inline-flex items-center gap-2 rounded-full text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t.pokemon.backToPokedex}
      </Link>

      <article className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div
          className={cn(
            'flex aspect-square items-center justify-center overflow-hidden rounded-2xl',
            TYPE_STYLES[pokemon.types[0]].tint
          )}
        >
          {pokemon.image ? (
            <Image
              src={pokemon.image}
              alt={format(t.pokemon.artworkAlt, { name })}
              width={420}
              height={420}
              sizes="(min-width: 1024px) 420px, 80vw"
              preload
              className="size-4/5 object-contain drop-shadow-xl"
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
            {genus ? <p className="text-muted-foreground">{genus}</p> : null}
            <ul
              className="flex flex-wrap gap-2"
              aria-label={t.pokemon.typesLabel}
            >
              {pokemon.types.map((type) => (
                <li key={type}>
                  <TypeBadge type={type} size="md" />
                </li>
              ))}
            </ul>
          </header>

          {description ? (
            <p className="max-w-prose text-lg leading-relaxed">{description}</p>
          ) : null}

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="bg-card ring-border rounded-2xl p-4 ring-1">
              <dt className="text-muted-foreground text-sm">
                {t.pokemon.height}
              </dt>
              <dd className="font-heading text-xl font-semibold">
                {formatMeasure(locale, pokemon.heightInMeters, 'meter')}
              </dd>
            </div>
            <div className="bg-card ring-border rounded-2xl p-4 ring-1">
              <dt className="text-muted-foreground text-sm">
                {t.pokemon.weight}
              </dt>
              <dd className="font-heading text-xl font-semibold">
                {formatMeasure(locale, pokemon.weightInKg, 'kilogram')}
              </dd>
            </div>
            <div className="bg-card ring-border col-span-2 rounded-2xl p-4 ring-1 sm:col-span-1">
              <dt className="text-muted-foreground text-sm">
                {t.pokemon.abilities}
              </dt>
              {pokemon.abilities.map((ability, index) => (
                <dd key={ability.name} className="font-semibold">
                  {abilityNames[index]?.[locale] ?? formatSlug(ability.name)}
                  {ability.isHidden ? (
                    <span className="text-muted-foreground ml-1 text-xs font-normal">
                      {t.pokemon.hiddenAbility}
                    </span>
                  ) : null}
                </dd>
              ))}
            </div>
          </dl>

          <AddToTeamButton pokemon={toPokemonSummary(pokemon, species)} />

          <section aria-labelledby="base-stats" className="space-y-4">
            <h2 id="base-stats" className="text-2xl font-semibold">
              {t.pokemon.baseStats}
            </h2>
            <PokemonStats stats={pokemon.stats} />
          </section>
        </div>
      </article>

      <PokemonNavigation previous={previous} next={next} />
    </div>
  );
}
