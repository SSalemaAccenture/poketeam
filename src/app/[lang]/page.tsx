import Image from 'next/image';

import { HomeCallToAction } from '@/components/auth/HomeCallToAction';
import { OakAvatar } from '@/components/oak/OakAvatar';
import { TypeIcon } from '@/components/pokemon/TypeIcon';
import { getPokemonSummaries } from '@/lib/api/pokemon';
import { format, formatNodes } from '@/lib/i18n/format';
import { getDictionary, getLocale } from '@/lib/i18n/server';
import { formatPokedexNumber } from '@/lib/pokemon';
import { TYPE_STYLES } from '@/lib/type-styles';
import { cn } from '@/lib/utils';

const SHOWCASE_TEAM = [25, 6, 9, 3, 143, 131];

export default async function HomePage() {
  // Cached PokéAPI data: the home page is still pre-rendered at build time.
  const [showcase, locale, t] = await Promise.all([
    getPokemonSummaries(SHOWCASE_TEAM),
    getLocale(),
    getDictionary(),
  ]);

  return (
    <div className="space-y-20">
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,30rem)]">
        <div className="space-y-6">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            {formatNodes(t.home.title, {
              highlight: (
                <span className="text-primary">{t.home.titleHighlight}</span>
              ),
            })}
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">
            {t.home.intro}
          </p>
          <HomeCallToAction />
        </div>

        <figure className="border-border bg-card rounded-2xl border p-4 shadow-sm sm:p-5">
          <figcaption className="mb-4 flex items-baseline justify-between">
            <span className="font-heading text-lg font-semibold">
              {t.home.showcaseTitle}
            </span>
            <span className="text-muted-foreground text-sm">
              {format(t.home.showcaseCount, {
                count: showcase.length,
                max: SHOWCASE_TEAM.length,
              })}
            </span>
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
                    alt={format(t.pokemon.artworkAlt, {
                      name: pokemon.names[locale],
                    })}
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
          {t.home.howItWorks}
        </h2>
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.steps.map((step, index) => (
            <li
              key={step.title}
              className="border-border space-y-2 border-t pt-5"
            >
              <p className="font-heading text-primary flex h-6 items-center gap-2 text-sm font-semibold tabular-nums">
                {String(index + 1).padStart(2, '0')}
                {index === t.home.steps.length - 1 ? (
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
