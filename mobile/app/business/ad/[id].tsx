import { dayKey, jobRoleById } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { AdSummary } from '@/components/features/business/AdCard';
import { CandidateBoard } from '@/components/features/business/CandidateBoard';
import { JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { JobTags } from '@/components/features/jobs/JobTags';
import { Button, EmptyState, ErrorState, PriceTag, Screen, Text } from '@/components/ui';
import { useAd } from '@/hooks/useBusiness';
import { useLocale } from '@/i18n';

export default function AdDetail() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ad, isPending, error, refetch } = useAd(id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/business/dashboard'));

  if (!ad) {
    return (
      <Screen title={t('ads.title')} onBack={back}>
        {isPending ? (
          <JobCardSkeleton />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState title={t('apiErrors.not_found')} />
        )}
      </Screen>
    );
  }

  const { job } = ad;
  const shiftToday = job.date === dayKey(new Date()) && job.filled > 0;
  return (
    <Screen
      title={jobRoleById(job.roleId)?.name[locale] ?? t('ads.title')}
      onBack={back}
      footer={
        shiftToday ? (
          <Button
            hero
            label={t('attendance.open')}
            onPress={() => router.push({ pathname: '/business/shift/[id]', params: { id } })}
          />
        ) : (
          <Button
            variant="secondary"
            icon="search"
            label={t('dashboard.findWorkers')}
            onPress={() => router.push({ pathname: '/business/talent', params: { jobId: id } })}
          />
        )
      }
    >
      <AdSummary ad={ad} />
      <View className="gap-3">
        <PriceTag amount={job.pay} unit={job.payUnit} size="lg" />
        <JobTags tags={job.tags} />
      </View>
      <View className="gap-3">
        <Text variant="h2">{t('candidates.title')}</Text>
        <CandidateBoard ad={ad} />
      </View>
    </Screen>
  );
}
