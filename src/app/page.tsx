import { ArrowRight, ChartColumnBig, Search, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { formatPokemonName, getOfficialArtworkUrl } from '@/lib/pokemon';

const FEATURED_POKEMON = [
  { id: 25, name: 'pikachu' },
  { id: 1, name: 'bulbasaur' },
  { id: 4, name: 'charmander' },
  { id: 7, name: 'squirtle' },
];

const STEPS = [
  {
    icon: Search,
    title: 'Explore',
    description:
      'Browse the 151 original Pokémon. Search by name or number and filter by type.',
  },
  {
    icon: Users,
    title: 'Build your team',
    description:
      'Pick up to six favourites to form your dream team. It stays saved in your browser.',
  },
  {
    icon: ChartColumnBig,
    title: 'Analyse',
    description:
      'See which types threaten your team and which ones it hits hardest.',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="space-y-6">
          <p className="bg-accent text-accent-foreground inline-flex rounded-full px-3 py-1 text-sm font-semibold">
            For new trainers and Kanto veterans
          </p>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            Build your dream <span className="text-primary">Pokémon team</span>
          </h1>
          <p className="text-muted-foreground max-w-lg text-lg">
            PokéTeam is a Pokédex and team builder. Discover the first 151
            Pokémon, choose your six favourites and find out how well your team
            covers every type.
          </p>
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
        </div>

        <ul className="grid grid-cols-2 gap-4" aria-label="Featured Pokémon">
          {FEATURED_POKEMON.map((pokemon, index) => (
            <li
              key={pokemon.id}
              className="bg-card ring-border flex aspect-square items-center justify-center rounded-3xl shadow-sm ring-1 odd:translate-y-4"
            >
              <Image
                src={getOfficialArtworkUrl(pokemon.id)}
                alt={`Official artwork of ${formatPokemonName(pokemon.name)}`}
                width={200}
                height={200}
                sizes="(min-width: 768px) 200px, 40vw"
                preload={index === 0}
                className="size-4/5 object-contain drop-shadow-md"
              />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works" className="space-y-6">
        <h2 id="how-it-works" className="text-2xl font-semibold">
          How it works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="bg-card ring-border space-y-3 rounded-3xl p-6 shadow-sm ring-1"
            >
              <div className="flex items-center gap-3">
                <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-full">
                  <step.icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-lg font-semibold">
                  <span className="sr-only">Step {index + 1}: </span>
                  {step.title}
                </h3>
              </div>
              <p className="text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
