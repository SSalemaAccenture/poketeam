'use client';

import { LogIn, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

import { useI18n } from '@/components/i18n/I18nProvider';
import { format } from '@/lib/i18n/format';
import { stripLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';
import { useOakStore } from '@/store/oak-store';
import { useTeamStore } from '@/store/team-store';

const PILL_CLASSES =
  'inline-flex items-center gap-1.5 rounded-full px-1.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-3';

/** Log in link, or the user's saved teams and a log out button. */
export function UserMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const { t, localePath } = useI18n();
  const { user, status, logout } = useAuthStore(
    useShallow((state) => ({
      user: state.user,
      status: state.status,
      logout: state.logout,
    }))
  );
  const clearTeam = useTeamStore((state) => state.clearTeam);

  async function handleLogout() {
    try {
      await logout();
      // The draft team belongs to the logged-out user: empty it (and its localStorage copy).
      clearTeam();
      useOakStore.getState().reset();
      useOakStore.getState().close();
      toast(t.userMenu.loggedOut);
      router.push(localePath('/'));
      router.refresh();
    } catch {
      toast.error(t.userMenu.logOutFailed);
    }
  }

  if (status === 'loading') {
    return (
      <span
        aria-hidden="true"
        className="h-8 w-16 animate-pulse rounded-full bg-white/20"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href={localePath('/login')}
        className={`${PILL_CLASSES} bg-white/15 text-white hover:bg-white/25`}
      >
        <LogIn aria-hidden="true" className="size-4 lg:hidden" />
        <span className="max-lg:sr-only">{t.userMenu.logIn}</span>
      </Link>
    );
  }

  const isMyTeamsActive = stripLocale(pathname) === '/teams';

  return (
    <div className="flex items-center gap-1">
      <span className="hidden text-sm whitespace-nowrap text-white/85 lg:inline">
        {t.userMenu.greeting}
      </span>
      <Link
        href={localePath('/teams')}
        aria-current={isMyTeamsActive ? 'page' : undefined}
        title={t.userMenu.myTeams}
        className={cn(
          PILL_CLASSES,
          isMyTeamsActive
            ? 'text-primary bg-white'
            : 'text-white/85 hover:bg-white/15 hover:text-white'
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold uppercase"
        >
          {user.username.slice(0, 1)}
        </span>
        <span className="max-lg:sr-only">{t.userMenu.myTeams}</span>
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        aria-label={format(t.userMenu.logOutUser, { username: user.username })}
        title={t.userMenu.logOut}
        className={`${PILL_CLASSES} text-white/85 hover:bg-white/15 hover:text-white`}
      >
        <LogOut aria-hidden="true" className="size-4" />
        <span className="max-lg:sr-only">{t.userMenu.logOut}</span>
      </button>
    </div>
  );
}
