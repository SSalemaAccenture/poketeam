import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { PokedexBrowser } from '@/components/pokemon/PokedexBrowser';
import { getPokedex } from '@/lib/api/pokemon';
import { getDictionary } from '@/lib/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.pokedex.title };
}

// Server Component: the data is fetched on the server, only the filters run in the browser.
export default async function PokedexPage() {
  const [pokedex, t] = await Promise.all([getPokedex(), getDictionary()]);

  return (
    <>
      <PageHeader title={t.pokedex.title} description={t.pokedex.description} />
      <PokedexBrowser pokedex={pokedex} />
    </>
  );
}
