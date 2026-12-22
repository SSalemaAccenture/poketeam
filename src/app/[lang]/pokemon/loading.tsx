import { PageHeader } from '@/components/layout/PageHeader';
import { PokemonGridSkeleton } from '@/components/pokemon/PokemonGridSkeleton';
import { getDictionary } from '@/lib/i18n/server';

export default async function PokedexLoading() {
  const t = await getDictionary();

  return (
    <>
      <PageHeader
        title={t.pokedex.title}
        description={t.pokedex.loadingDescription}
      />
      <div className="bg-muted mb-6 h-11 animate-pulse rounded-full" />
      <PokemonGridSkeleton count={15} label={t.pokemon.loading} />
    </>
  );
}
