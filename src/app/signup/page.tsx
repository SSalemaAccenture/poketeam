import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { getSafeRedirect } from '@/lib/redirect';

export const metadata: Metadata = { title: 'Create an account' };

export default async function SignupPage(props: PageProps<'/signup'>) {
  const { next } = await props.searchParams;
  const redirectTo = getSafeRedirect(next);

  return (
    <AuthCard
      title="Become a trainer"
      description="Create a free account to save your teams. No email needed."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href={`/login?next=${encodeURIComponent(redirectTo)}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <AuthForm mode="signup" redirectTo={redirectTo} />
    </AuthCard>
  );
}
