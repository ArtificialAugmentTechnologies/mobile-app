import type { JobListing } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ProgressBar, Text } from '@/components/ui';

/** Nearly full: worth hurrying for. */
const NEARLY_FULL = 0.7;

export function SlotsLeft({ job }: { job: Pick<JobListing, 'filled' | 'openings'> }) {
  const { t } = useTranslation();
  const share = job.filled / job.openings;
  const few = share >= NEARLY_FULL;
  return (
    <View className="gap-1.5">
      <Text variant="caption" color={few ? 'warningText' : 'textSecondary'} tabular>
        {t('jobs.slots', { filled: job.filled, total: job.openings })}
      </Text>
      <ProgressBar value={share} tone={few ? 'warning' : 'primary'} />
    </View>
  );
}
