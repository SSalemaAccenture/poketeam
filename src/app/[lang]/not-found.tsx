import { Ghost } from 'lucide-react';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { localizePath } from '@/lib/i18n/paths';
import { getDictionary, getLocale } from '@/lib/i18n/server';

export default async function NotFound() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);

  return (
    <EmptyState
      icon={<Ghost />}
      title={t.notFound.title}
      description={t.notFound.description}
    >
      <Link
        href={localizePath(locale, '/pokemon')}
        className={buttonVariants({ size: 'lg' })}
      >
        {t.notFound.back}
      </Link>
    </EmptyState>
  );
}
