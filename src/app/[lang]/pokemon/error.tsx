'use client';

import { useEffect } from 'react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { ErrorState } from '@/components/ui/ErrorState';

export default function PokedexError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const { t } = useI18n();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title={t.pokedex.errorTitle}
      description={t.pokedex.errorDescription}
      onRetry={retry}
    />
  );
}
