import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/PageHeader';
import { PokedexBrowser } from '@/components/pokemon/PokedexBrowser';
import { getPokedex } from '@/lib/api/pokemon';

export const metadata: Metadata = { title: 'Pokédex' };

// Server Component: the data is fetched on the server, only the filters run in the browser.
export default async function PokedexPage() {
  const pokedex = await getPokedex();

  return (
    <>
      <PageHeader
        title="Pokédex"
        description="All 151 Pokémon from the Kanto region. Search, filter by type and open a card to learn more."
      />
      <PokedexBrowser pokedex={pokedex} />
    </>
  );
}
