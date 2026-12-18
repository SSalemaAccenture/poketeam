import type { ReactNode } from 'react';

import { PokeballIcon } from '@/components/ui/PokeballIcon';

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthCard({
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="bg-card border-border mx-auto w-full max-w-md space-y-6 rounded-2xl border p-6 shadow-xs sm:p-8">
      <div className="space-y-2 text-center">
        <PokeballIcon className="text-foreground mx-auto size-12" />
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {children}
      <p className="text-muted-foreground text-center text-sm">{footer}</p>
    </div>
  );
}
