import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge } from './Badge';
import { Icon } from './Icon';

/** `compact` is the tick alone, for beside a name in a list. */
export function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  if (!compact) return <Badge label={t('common.verified')} tone="info" icon="verified" />;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t('common.verified')}>
      <Icon name="verified" size={18} color="info" />
    </View>
  );
}
