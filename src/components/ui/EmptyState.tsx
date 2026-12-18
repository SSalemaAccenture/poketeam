import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  /** Optional call to action, e.g. a button or a link. */
  children?: ReactNode;
}

/** Friendly placeholder for empty collections, missing pages or errors. */
export function EmptyState({
  icon,
  title,
  description,
  children,
}: EmptyStateProps) {
  return (
    <div className="border-border bg-card/70 flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 py-12 text-center">
      <div className="bg-secondary text-primary flex size-14 items-center justify-center rounded-full [&_svg]:size-7">
        {icon}
      </div>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground max-w-md">{description}</p>
      {children ? (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      ) : null}
    </div>
  );
}
