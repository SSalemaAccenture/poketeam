import { getDictionary } from '@/lib/i18n/server';

export default async function PokemonDetailsLoading() {
  const t = await getDictionary();

  return (
    <div role="status" aria-label={t.pokemon.loading} className="space-y-8">
      <div className="bg-muted h-5 w-40 animate-pulse rounded-full" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="bg-muted aspect-square animate-pulse rounded-2xl" />
        <div className="space-y-4">
          <div className="bg-muted h-6 w-20 animate-pulse rounded-full" />
          <div className="bg-muted h-12 w-2/3 animate-pulse rounded-full" />
          <div className="bg-muted h-24 w-full animate-pulse rounded-2xl" />
          <div className="bg-muted h-48 w-full animate-pulse rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
