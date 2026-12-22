import { Ghost } from 'lucide-react';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { localizePath } from '@/lib/i18n/paths';
import { getLocale } from '@/lib/i18n/server';

export default async function NotFound() {
  const locale = await getLocale();

  return (
    <EmptyState
      icon={<Ghost />}
      title="This page fled!"
      description="The page you are looking for doesn't exist, or the Pokémon isn't part of the Kanto Pokédex."
    >
      <Link
        href={localizePath(locale, '/pokemon')}
        className={buttonVariants({ size: 'lg' })}
      >
        Back to the Pokédex
      </Link>
    </EmptyState>
  );
}
