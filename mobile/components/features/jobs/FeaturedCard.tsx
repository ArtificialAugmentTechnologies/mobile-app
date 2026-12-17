import { jobRoleById, type JobMatch } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Badge, PressableScale, PriceTag, Skeleton, Text } from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';
import { JobArt } from './JobArt';
import { openJob, useDistanceText } from './JobCard';

export const FEATURED_WIDTH = 264;

export function FeaturedCard({ match: { job, reasons } }: { match: JobMatch }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { shadows } = useTheme();
  const { day, hours } = useDateText();
  const distance = useDistanceText();
  const role = jobRoleById(job.roleId)?.name[locale] ?? '';
  const reason = reasons[0];

  return (
    <PressableScale
      onPress={() => openJob(job.id)}
      accessibilityLabel={`${role}, ${job.business.name}, ${day(job.date)}`}
      containerStyle={{
        width: FEATURED_WIDTH,
        borderRadius: radii.xl,
        boxShadow: shadows.card,
      }}
      className="flex-1 overflow-hidden rounded-xl border border-border bg-surface"
    >
      <JobArt verticalId={job.verticalId} roleId={job.roleId} height={104} iconSize={56} />
      <View className="gap-1 p-4">
        {reason && (
          <View className="mb-1">
            <Badge label={t(`match.${reason}`)} tone="primary" icon="sparkles" />
          </View>
        )}
        <Text variant="h3" numberOfLines={1}>
          {role}
        </Text>
        <Text variant="label" color="textSecondary" numberOfLines={1}>
          {job.business.name}
        </Text>
        <Text variant="label" tabular numberOfLines={1}>
          {`${day(job.date)} · ${hours(job)}`}
        </Text>
        <View className="mt-1 flex-row items-center justify-between">
          <PriceTag amount={job.pay} unit={job.payUnit} />
          <Text variant="label" color="textSecondary" tabular>
            {distance(job.distanceM)}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

export const FeaturedCardSkeleton = () => (
  <View
    style={{ width: FEATURED_WIDTH }}
    className="gap-3 rounded-xl border border-border bg-surface p-4"
  >
    <Skeleton height={90} radius={radii.sm} />
    <Skeleton width="70%" height={18} />
    <Skeleton width="50%" />
    <Skeleton width="40%" height={22} />
  </View>
);
