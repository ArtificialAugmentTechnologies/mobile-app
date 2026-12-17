import type { Skill, WorkerCard } from '@app/shared';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Avatar, Badge, DistanceTag, RatingStars, Text, VerifiedBadge } from '@/components/ui';

/** Who this is, at a glance. `skill` is highlighted when the job needs it. */
export function WorkerSummary({ worker, skill }: { worker: WorkerCard; skill?: Skill }) {
  const { t } = useTranslation();
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-3">
        <Avatar name={worker.name} online={worker.available} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-1">
            <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
              {worker.name}
            </Text>
            {worker.verified && <VerifiedBadge compact />}
          </View>
          <Text variant="caption" color="textSecondary" numberOfLines={1}>
            {worker.occupation}
          </Text>
        </View>
      </View>
      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
        <RatingStars value={worker.rating} count={worker.ratingCount} />
        <Text variant="label" color="textSecondary" tabular>
          {t('workers.jobsDone', { number: worker.jobsDone })}
        </Text>
        <DistanceTag metres={worker.distanceM} />
      </View>
      <View className="flex-row flex-wrap gap-1.5">
        {worker.skills.map((item) => (
          <Badge
            key={item}
            label={t(`skills.${item}`)}
            tone={item === skill ? 'success' : 'neutral'}
            icon={item === skill ? 'check' : undefined}
          />
        ))}
      </View>
    </View>
  );
}
