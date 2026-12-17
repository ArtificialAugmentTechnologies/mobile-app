import { useTranslation } from 'react-i18next';
import { errorCode } from '@/services/errors';
import { EmptyState } from './EmptyState';

/** For when a screen's data fails to load. */
export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon="alert"
      title={t('common.loadFailed')}
      body={t(`apiErrors.${errorCode(error)}`)}
      actionLabel={t('common.retry')}
      onAction={onRetry}
    />
  );
}
