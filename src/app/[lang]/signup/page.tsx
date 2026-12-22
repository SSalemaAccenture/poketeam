import type { Metadata } from 'next';
import Link from 'next/link';

import { AuthCard } from '@/components/auth/AuthCard';
import { AuthForm } from '@/components/auth/AuthForm';
import { localizePath } from '@/lib/i18n/paths';
import { getDictionary, getLocale } from '@/lib/i18n/server';
import { getSafeRedirect } from '@/lib/redirect';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.auth.signup.metaTitle };
}

export default async function SignupPage(props: PageProps<'/[lang]/signup'>) {
  const { next } = await props.searchParams;
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  // `next` has no language: the user stays in the language of this page.
  const nextPath = getSafeRedirect(next);

  return (
    <AuthCard
      title={t.auth.signup.title}
      description={t.auth.signup.description}
      footer={
        <>
          {t.auth.signup.switchPrompt}{' '}
          <Link
            href={`${localizePath(locale, '/login')}?next=${encodeURIComponent(nextPath)}`}
            className="text-primary font-medium underline-offset-4 hover:underline"
          >
            {t.auth.signup.switchLink}
          </Link>
        </>
      }
    >
      <AuthForm mode="signup" redirectTo={localizePath(locale, nextPath)} />
    </AuthCard>
  );
}
