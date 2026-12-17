import { APPLICATION_STATUSES, type ApplicationStatus } from '@app/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApplicationRow } from '@/components/features/jobs/ApplicationRow';
import { JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, Chip, EmptyState, ErrorState, Text } from '@/components/ui';
import { useApplications } from '@/hooks/useJobs';
import { spacing } from '@/theme/tokens';

export default function MyJobs() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const [filter, setFilter] = useState<ApplicationStatus | 'all'>('all');
  const { data = [], isPending, error, refetch } = useApplications();

  const count = (status: ApplicationStatus) =>
    data.filter((application) => application.status === status).length;
  const shown = filter === 'all' ? data : data.filter(({ status }) => status === filter);

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + spacing[4] }}>
      <View className="gap-4 pb-4">
        <View className="px-4">
          <Text variant="h1">{t('myJobs.title')}</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[2] }}
        >
          <Chip
            label={t('jobs.all')}
            selected={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          {APPLICATION_STATUSES.map((status) => (
            <Chip
              key={status}
              label={
                count(status)
                  ? `${t(`status.${status}`)} · ${count(status)}`
                  : t(`status.${status}`)
              }
              selected={filter === status}
              onPress={() => setFilter(status)}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={shown}
        keyExtractor={(application) => application.id}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <ApplicationRow application={item} />
          </Appear>
        )}
        contentContainerStyle={{
          paddingHorizontal: spacing[4],
          paddingBottom: bottom,
          gap: spacing[3],
        }}
        ListEmptyComponent={
          isPending ? (
            <View className="gap-3">
              <JobCardSkeleton />
              <JobCardSkeleton />
            </View>
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : (
            <EmptyState
              icon="job"
              title={t('myJobs.emptyTitle')}
              body={t('myJobs.emptyBody')}
              actionLabel={t('myJobs.find')}
              onAction={() => router.navigate('/worker/search')}
            />
          )
        }
      />
    </View>
  );
}
