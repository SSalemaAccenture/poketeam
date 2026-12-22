'use client';

import { useEffect } from 'react';

import { ErrorState } from '@/components/ui/ErrorState';

export default function PokedexError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="The Pokédex is out of reach"
      description="We couldn't load Pokémon data from PokéAPI. Check your connection and try again."
      onRetry={retry}
    />
  );
}
