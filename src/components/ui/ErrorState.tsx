import { RotateCcw, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div role="alert">
      <EmptyState
        icon={<TriangleAlert />}
        title={title}
        description={description}
      >
        {onRetry ? (
          <Button type="button" size="lg" onClick={onRetry}>
            <RotateCcw data-icon="inline-start" />
            Try again
          </Button>
        ) : null}
      </EmptyState>
    </div>
  );
}
