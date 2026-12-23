'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { useI18n } from '@/components/i18n/I18nProvider';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

const PRIMARY_CLASSES =
  'h-auto min-h-12 max-w-full px-6 py-2 text-center text-base whitespace-normal';

/**
 * Home page buttons. The Pokédex and the team builder need an account, so
 * visitors get a single sign-up button instead.
 */
export function HomeCallToAction() {
  const { t, localePath } = useI18n();
  const status = useAuthStore((state) => state.status);

  if (status === 'loading') {
    return (
      <span
        aria-hidden="true"
        className="bg-muted block h-12 w-72 max-w-full animate-pulse rounded-lg"
      />
    );
  }

  if (status === 'anonymous') {
    return (
      <Link
        href={localePath('/signup')}
        className={cn(
          buttonVariants({ size: 'lg', className: PRIMARY_CLASSES })
        )}
      >
        {t.home.signUp}
        <ArrowRight data-icon="inline-end" />
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href={localePath('/pokemon')}
        className={cn(
          buttonVariants({ size: 'lg', className: PRIMARY_CLASSES })
        )}
      >
        {t.home.explore}
        <ArrowRight data-icon="inline-end" />
      </Link>
      <Link
        href={localePath('/team')}
        className={cn(
          buttonVariants({
            size: 'lg',
            variant: 'outline',
            className: `border-foreground/15 bg-card ${PRIMARY_CLASSES}`,
          })
        )}
      >
        {t.home.buildTeam}
      </Link>
    </div>
  );
}
