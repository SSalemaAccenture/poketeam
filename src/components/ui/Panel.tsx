import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PanelProps {
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Buttons shown on the right of the title. */
  actions?: ReactNode;
  /** Id of the title, so the section can be labelled by it. */
  titleId?: string;
  headingLevel?: 'h2' | 'h3';
  className?: string;
  children: ReactNode;
}

/** The standard card surface used across the app. */
export function Panel({
  title,
  description,
  icon,
  actions,
  titleId,
  headingLevel: Heading = 'h3',
  className,
  children,
}: PanelProps) {
  return (
    <section
      aria-labelledby={title ? titleId : undefined}
      className={cn(
        'border-border bg-card rounded-2xl border p-5 shadow-xs sm:p-6',
        className
      )}
    >
      {title ? (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <Heading
              id={titleId}
              className="flex items-center gap-2 text-lg font-semibold"
            >
              {icon}
              {title}
            </Heading>
            {description ? (
              <p className="text-muted-foreground text-sm">{description}</p>
            ) : null}
          </div>
          {actions}
        </header>
      ) : null}
      {children}
    </section>
  );
}
