'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth-store';

const PRIMARY_CLASSES = 'h-12 px-6 text-base';

/**
 * Home page buttons. The Pokédex and the team builder need an account, so
 * visitors get a single sign-up button instead.
 */
export function HomeCallToAction() {
  const status = useAuthStore((state) => state.status);

  if (status === 'loading') {
    return (
      <span
        aria-hidden="true"
        className="bg-muted block h-12 w-72 animate-pulse rounded-lg"
      />
    );
  }

  if (status === 'anonymous') {
    return (
      <Link
        href="/signup"
        className={buttonVariants({ size: 'lg', className: PRIMARY_CLASSES })}
      >
        Create an account and build your team
        <ArrowRight data-icon="inline-end" />
      </Link>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/pokemon"
        className={buttonVariants({ size: 'lg', className: PRIMARY_CLASSES })}
      >
        Explore the Pokédex
        <ArrowRight data-icon="inline-end" />
      </Link>
      <Link
        href="/team"
        className={buttonVariants({
          size: 'lg',
          variant: 'outline',
          className: `border-foreground/15 bg-card ${PRIMARY_CLASSES}`,
        })}
      >
        Build a team
      </Link>
    </div>
  );
}
