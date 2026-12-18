import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { OakAvatar } from '@/components/oak/OakAvatar';
import { TypeIcon } from '@/components/pokemon/TypeIcon';
import { buttonVariants } from '@/components/ui/button';
import { getPokemonSummaries } from '@/lib/api/pokemon';
import { formatPokedexNumber, formatPokemonName } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';

const SHOWCASE_TEAM = [25, 6, 9, 3, 143, 131];

const STEPS = [
  {
    title: 'Explore the Pokédex',
    description:
      'Browse the 151 original Pokémon. Search by name or number and filter by type.',
  },
  {
    title: 'Build your team',
    description:
      'Pick up to six favourites. Your team follows you on every page and survives a refresh.',
  },
  {
    title: 'Read the analysis',
    description:
      'See at a glance which attack types threaten your team and which ones it hits hard.',
  },
  {
    title: 'Ask Professor Oak',
    description:
      'Chat with the professor to review your team or build a new one from a simple idea.',
  },
];

export default async function HomePage() {
  // Cached PokéAPI data: the home page is still pre-rendered at build time.
  const showcase = await getPokemonSummaries(SHOWCASE_TEAM);

  return (
    <div className="space-y-20">
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,30rem)]">
        <div className="space-y-6">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Build your dream <span className="text-primary">Pokémon team</span>
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">
            PokéTeam is a Pokédex and team builder for new trainers and Kanto
            veterans. Pick six of the original 151 Pokémon, see how your team
            holds up against every type, and get advice from Professor Oak.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pokemon"
              className={buttonVariants({
                size: 'lg',
                className: 'h-12 px-6 text-base',
              })}
            >
              Explore the Pokédex
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/team"
              className={buttonVariants({
                size: 'lg',
                variant: 'outline',
                className: 'border-foreground/15 bg-card h-12 px-6 text-base',
              })}
            >
              Build a team
            </Link>
          </div>
        </div>

        <figure className="border-border bg-card rounded-2xl border p-4 shadow-sm sm:p-5">
          <figcaption className="mb-4 flex items-baseline justify-between">
            <span className="font-heading text-lg font-semibold">
              Kanto classics
            </span>
            <span className="text-muted-foreground text-sm">6 / 6 Pokémon</span>
          </figcaption>
          <ul className="grid grid-cols-3 gap-3">
            {showcase.map((pokemon, index) => (
              <li
                key={pokemon.id}
                className={cn(
                  'relative flex aspect-square flex-col items-center justify-center rounded-xl',
                  TYPE_STYLES[pokemon.types[0]].tint
                )}
              >
                <span className="text-foreground/50 absolute top-2 left-2.5 text-[0.65rem] font-semibold">
                  {formatPokedexNumber(pokemon.id)}
                </span>
                <span className="absolute top-2 right-2 flex gap-0.5">
                  {pokemon.types.map((type) => (
                    <TypeIcon key={type} type={type} className="size-4" />
                  ))}
                </span>
                {pokemon.image ? (
                  <Image
                    src={pokemon.image}
                    alt={`Official artwork of ${formatPokemonName(pokemon.name)}`}
                    width={120}
                    height={120}
                    sizes="120px"
                    preload={index < 3}
                    className="size-3/4 object-contain"
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </figure>
      </section>

      <section aria-labelledby="how-it-works" className="space-y-8">
        <h2 id="how-it-works" className="text-2xl font-semibold">
          How it works
        </h2>
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="border-border space-y-2 border-t pt-5"
            >
              <p className="font-heading text-primary flex h-6 items-center gap-2 text-sm font-semibold tabular-nums">
                {String(index + 1).padStart(2, '0')}
                {index === STEPS.length - 1 ? (
                  <OakAvatar className="size-6" />
                ) : null}
              </p>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
