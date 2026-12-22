'use client';

import { RotateCcw, TriangleAlert } from 'lucide-react';

import { useI18n } from '@/components/i18n/I18nProvider';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  const { t } = useI18n();

  return (
    <div role="alert">
      <EmptyState
        icon={<TriangleAlert />}
        title={title ?? t.common.errorTitle}
        description={description}
      >
        {onRetry ? (
          <Button type="button" size="lg" onClick={onRetry}>
            <RotateCcw data-icon="inline-start" />
            {t.common.tryAgain}
          </Button>
        ) : null}
      </EmptyState>
    </div>
  );
}
