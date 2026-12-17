import { dayKey, jobRoleById } from '@app/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { waiting } from '@/components/features/business/AdCard';
import { CandidateBoard } from '@/components/features/business/CandidateBoard';
import { JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Chip, EmptyState, ErrorState, Text, toIconName } from '@/components/ui';
import { useAds } from '@/hooks/useBusiness';
import { useDateText } from '@/hooks/useDateText';
import { useLocale } from '@/i18n';
import { spacing } from '@/theme/tokens';

export default function Applicants() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { day } = useDateText();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const { data = [], isPending, error, refetch } = useAds();
  const [picked, setPicked] = useState<string | null>(null);

  const open = data.filter(({ job }) => job.date >= dayKey(new Date()));
  // Opens on the ad with the most people waiting for an answer, then stays put.
  const busiest = [...open].sort((a, b) => waiting(b) - waiting(a))[0];
  const ad = open.find(({ job }) => job.id === picked) ?? busiest;
  if (ad && picked === null) setPicked(ad.job.id);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingTop: insets.top + spacing[4],
        paddingHorizontal: spacing[4],
        paddingBottom: bottom,
        gap: spacing[4],
      }}
    >
      <Text variant="h1">{t('candidates.title')}</Text>
      {isPending ? (
        <>
          <JobCardSkeleton />
          <JobCardSkeleton />
        </>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : !ad ? (
        <EmptyState
          icon="people"
          title={t('ads.emptyTitle')}
          body={t('ads.emptyBody')}
          actionLabel={t('ads.post')}
          onAction={() => router.push('/business/post')}
        />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-2">
            {open.map(({ job }) => (
              <Chip
                key={job.id}
                icon={toIconName(jobRoleById(job.roleId)?.icon ?? '')}
                label={`${jobRoleById(job.roleId)?.name[locale]} · ${day(job.date)}`}
                selected={job.id === ad.job.id}
                onPress={() => setPicked(job.id)}
              />
            ))}
          </View>
          {/* Keyed, so filters and picks from one ad never carry over to another. */}
          <CandidateBoard key={ad.job.id} ad={ad} />
        </>
      )}
    </ScrollView>
  );
}
