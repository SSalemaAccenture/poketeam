import type { Metadata } from 'next';
import { Fredoka, Inter } from 'next/font/google';
import { Toaster } from 'sonner';

import { Footer } from '@/components/layout/Footer';
import { StoreInitializer } from '@/components/layout/StoreInitializer';
import { Topbar } from '@/components/layout/Topbar';
import { ProfessorOakWidget } from '@/components/oak/ProfessorOakWidget';
import { isCoachEnabled } from '@/lib/server/env';
import { cn } from '@/lib/utils';

import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka' });

export const metadata: Metadata = {
  title: {
    default: 'PokéTeam — Pokédex & team builder',
    template: '%s · PokéTeam',
  },
  description:
    'Explore the 151 original Pokémon, build your team of six and check its type weaknesses.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={cn('h-full antialiased', inter.variable, fredoka.variable)}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="focus:bg-card sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:shadow-md"
        >
          Skip to content
        </a>
        <Topbar />
        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10"
        >
          {children}
        </main>
        <Footer />
        <StoreInitializer />
        {isCoachEnabled() ? <ProfessorOakWidget /> : null}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
