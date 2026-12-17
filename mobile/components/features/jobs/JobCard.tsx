import {
  jobRoleById,
  localityById,
  verticalById,
  type JobListing,
  type JobPost,
} from '@app/shared';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Badge,
  Card,
  Icon,
  PriceTag,
  roundDistance,
  Skeleton,
  StatusPill,
  Text,
  toIconName,
  VerifiedBadge,
} from '@/components/ui';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { onVerticalAccent, radii } from '@/theme/tokens';
import { BookmarkButton } from './BookmarkButton';
import { JobTags } from './JobTags';
import { SlotsLeft } from './SlotsLeft';

export const openJob = (id: string) => router.push({ pathname: '/job/[id]', params: { id } });

export function useDistanceText() {
  const { t } = useTranslation();
  return (metres: number) => {
    const { unit, value } = roundDistance(metres);
    return t(unit === 'km' ? 'common.distanceKm' : 'common.distanceM', { value });
  };
}

export function RoleTile({ job, size = 52 }: { job: JobPost; size?: number }) {
  return (
    <View
      className="items-center justify-center rounded-md"
      style={{
        width: size,
        height: size,
        backgroundColor: verticalById(job.verticalId)?.accent,
      }}
    >
      <Icon
        name={toIconName(jobRoleById(job.roleId)?.icon ?? '')}
        size={size * 0.52}
        tint={onVerticalAccent}
      />
    </View>
  );
}

export function JobCard({ job }: { job: JobListing }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { day, hours } = useDateText();
  const distance = useDistanceText();
  const role = jobRoleById(job.roleId)?.name[locale] ?? '';

  return (
    <View>
      <Card
        onPress={() => openJob(job.id)}
        accessibilityLabel={`${role}, ${job.business.name}, ${day(job.date)}`}
      >
        <View className="gap-3">
          <View className="flex-row items-center gap-3 pr-10">
            <RoleTile job={job} />
            <View className="flex-1 gap-0.5">
              <Text variant="h3">{role}</Text>
              <View className="flex-row items-center gap-1">
                <Text
                  variant="label"
                  color="textSecondary"
                  numberOfLines={1}
                  style={{ flexShrink: 1 }}
                >
                  {job.business.name}
                </Text>
                {job.business.verified && <VerifiedBadge compact />}
              </View>
            </View>
          </View>

          <View className="gap-1.5">
            <Fact icon="calendar">{`${day(job.date)} · ${hours(job)}`}</Fact>
            <Fact icon="pin">
              {`${localityById(job.localityId)?.name[locale] ?? ''} · ${distance(job.distanceM)}`}
            </Fact>
          </View>

          <JobTags tags={job.tags} limit={3}>
            {job.application && <StatusPill status={job.application.status} />}
            {job.boosted && <Badge label={t('jobs.boosted')} tone="accent" icon="sparkles" />}
          </JobTags>

          <View className="flex-row items-end justify-between gap-4 border-t border-border pt-3">
            <PriceTag amount={job.pay} unit={job.payUnit} size="lg" />
            <View style={{ width: 112 }}>
              <SlotsLeft job={job} />
            </View>
          </View>
        </View>
      </Card>
      {/* Beside the card, not inside it: a button within a button can't be reached by TalkBack. */}
      <View className="absolute right-2 top-2">
        <BookmarkButton job={job} />
      </View>
    </View>
  );
}

function Fact({ icon, children }: { icon: 'calendar' | 'pin'; children: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Icon name={icon} size={16} color={icon === 'pin' ? 'secondaryText' : 'textSecondary'} />
      <Text variant="label" tabular style={{ flexShrink: 1 }}>
        {children}
      </Text>
    </View>
  );
}

export function JobCardSkeleton() {
  return (
    <Card>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <Skeleton width={52} height={52} radius={radii.md} />
          <View className="flex-1 gap-2">
            <Skeleton width="60%" height={18} />
            <Skeleton width="45%" height={12} />
          </View>
        </View>
        <Skeleton width="80%" height={14} />
        <Skeleton width="55%" height={14} />
        <View className="flex-row justify-between">
          <Skeleton width={110} height={28} />
          <Skeleton width={90} height={28} />
        </View>
      </View>
    </Card>
  );
}
