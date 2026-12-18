import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { getSafeRedirect } from '@/lib/redirect';

export const metadata: Metadata = { title: 'Log in' };

export default async function LoginPage(props: PageProps<'/login'>) {
  const { next } = await props.searchParams;
  const redirectTo = getSafeRedirect(next);

  return (
    <AuthCard
      title="Welcome back, trainer"
      description="Log in to save your teams and find them on any device."
      footer={
        <>
          New to PokéTeam?{' '}
          <Link
            href={`/signup?next=${encodeURIComponent(redirectTo)}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <AuthForm mode="login" redirectTo={redirectTo} />
    </AuthCard>
  );
}
