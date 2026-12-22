import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { localizePath } from '@/lib/i18n/paths';
import { getLocale } from '@/lib/i18n/server';
import { getSafeRedirect } from '@/lib/redirect';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage(props: PageProps<'/[lang]/login'>) {
  const { next } = await props.searchParams;
  const locale = await getLocale();
  // `next` has no language: the user stays in the language of this page.
  const nextPath = getSafeRedirect(next);

  return (
    <AuthCard
      title="Welcome back, trainer"
      description="Log in to save your teams and find them on any device."
      footer={
        <>
          New to PokéTeam?{' '}
          <Link
            href={`${localizePath(locale, '/signup')}?next=${encodeURIComponent(nextPath)}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm mode="login" redirectTo={localizePath(locale, nextPath)} />
    </AuthCard>
  );
}
