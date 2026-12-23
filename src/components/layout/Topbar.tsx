'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useI18n } from '@/components/i18n/I18nProvider';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { UserMenu } from '@/components/layout/UserMenu';
import { PokeballIcon } from '@/components/ui/PokeballIcon';
import { stripLocale } from '@/lib/i18n/paths';
import { cn } from '@/lib/utils';
import { MAX_TEAM_SIZE, useTeamStore } from '@/store/team-store';

const NAVIGATION_LINKS = [
  { href: '/', key: 'home' },
  { href: '/pokemon', key: 'pokedex' },
  { href: '/team', key: 'team' },
] as const;

function isActiveLink(pathname: string, href: string): boolean {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

function TeamCounter() {
  const { t } = useI18n();
  const hasHydrated = useTeamStore((state) => state.hasHydrated);
  const teamSize = useTeamStore((state) => state.members.length);

  if (!hasHydrated) {
    return null;
  }

  return (
    <span className="bg-accent text-accent-foreground ml-1.5 rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums max-[360px]:sr-only">
      {teamSize}/{MAX_TEAM_SIZE}
      <span className="sr-only"> {t.layout.teamCounterSuffix}</span>
    </span>
  );
}

/** Main navigation bar, highlighting the page currently visited. */
export function Topbar() {
  const pathname = stripLocale(usePathname());
  const { t, localePath } = useI18n();

  return (
    <header className="bg-primary text-primary-foreground shadow-md">
      <nav
        aria-label={t.layout.mainNavigation}
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-1 px-2 py-3 lg:gap-4 lg:px-6"
      >
        <Link
          href={localePath('/')}
          className="font-heading flex items-center gap-2 rounded-full text-xl font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <PokeballIcon className="text-zinc-900" />
          <span className="max-lg:sr-only">PokéTeam</span>
        </Link>
        <div className="flex items-center gap-0 lg:gap-3">
          <ul className="flex items-center text-sm font-medium lg:gap-2">
            {NAVIGATION_LINKS.map((link) => {
              const isActive = isActiveLink(pathname, link.href);

              return (
                // On small screens the logo already links home, which leaves room for the user menu.
                <li
                  key={link.href}
                  className={link.href === '/' ? 'max-lg:hidden' : undefined}
                >
                  <Link
                    href={localePath(link.href)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex items-center rounded-full px-1 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:px-3',
                      isActive
                        ? 'text-primary bg-white'
                        : 'text-white/85 hover:bg-white/15 hover:text-white'
                    )}
                  >
                    {t.layout[link.key]}
                    {link.href === '/team' ? <TeamCounter /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
          <span
            aria-hidden="true"
            className="hidden h-6 w-px bg-white/25 lg:block"
          />
          <LanguageSwitcher />
          <UserMenu />
        </div>
      </nav>
    </header>
  );
}
