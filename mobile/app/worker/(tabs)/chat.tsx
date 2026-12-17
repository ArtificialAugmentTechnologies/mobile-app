import { useTranslation } from 'react-i18next';
import { EmptyState, Screen } from '@/components/ui';

/** Chat itself arrives in Phase 6. */
export default function Chat() {
  const { t } = useTranslation();
  return (
    <Screen title={t('tabs.chat')}>
      <EmptyState icon="chat" title={t('chat.emptyTitle')} body={t('chat.emptyBody')} />
    </Screen>
  );
}
