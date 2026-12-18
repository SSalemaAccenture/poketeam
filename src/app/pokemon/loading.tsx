import { PageHeader } from '@/components/layout/PageHeader';
import { PokemonGridSkeleton } from '@/components/pokemon/PokemonGridSkeleton';

export default function PokedexLoading() {
  return (
    <>
      <PageHeader
        title="Pokédex"
        description="Catching every Pokémon from the Kanto region…"
      />
      <div className="bg-muted mb-6 h-11 animate-pulse rounded-full" />
      <PokemonGridSkeleton count={15} />
    </>
  );
}
