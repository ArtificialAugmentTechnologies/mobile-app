import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { JobCard, JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { EmptyState, ErrorState, Screen } from '@/components/ui';
import { useSavedJobs } from '@/hooks/useJobs';

export default function SavedJobs() {
  const { t } = useTranslation();
  const { data = [], isPending, error, refetch } = useSavedJobs();

  return (
    <Screen
      title={t('saved.title')}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/worker/profile'))}
    >
      {isPending ? (
        <JobCardSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState icon="bookmark" title={t('saved.emptyTitle')} body={t('saved.emptyBody')} />
      ) : (
        <View className="gap-3">
          {data.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </View>
      )}
    </Screen>
  );
}
