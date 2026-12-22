import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { localizePath } from '@/lib/i18n/paths';
import { getLocale } from '@/lib/i18n/server';
import { getSafeRedirect } from '@/lib/redirect';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignupPage(props: PageProps<'/[lang]/signup'>) {
  const { next } = await props.searchParams;
  const locale = await getLocale();
  // `next` has no language: the user stays in the language of this page.
  const nextPath = getSafeRedirect(next);

  return (
    <AuthCard
      title="Become a trainer"
      description="Create a free account to save your teams. No email needed."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href={`${localizePath(locale, '/login')}?next=${encodeURIComponent(nextPath)}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <AuthForm mode="signup" redirectTo={localizePath(locale, nextPath)} />
    </AuthCard>
  );
}
