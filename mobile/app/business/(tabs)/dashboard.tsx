import { dayKey } from '@app/shared';
import { useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, View } from 'react-native';
import { AdCard } from '@/components/features/business/AdCard';
import {
  DashboardHero,
  PayCard,
  Shortcut,
  TodayCard,
  unpaid,
} from '@/components/features/business/DashboardParts';
import { JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { useTabBarSpace } from '@/components/features/TabBar';
import { Appear, EmptyState, ErrorState, Text } from '@/components/ui';
import { useAds, useOverview } from '@/hooks/useBusiness';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const HERO_VISIBLE = 220;

export default function Dashboard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const bottom = useTabBarSpace();
  const client = useQueryClient();
  const focused = useIsFocused();
  const [overHero, setOverHero] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const overview = useOverview();
  const { data: ads = [], isPending, error, refetch } = useAds();

  const today = dayKey(new Date());
  const todays = ads.filter(({ job }) => job.date === today && job.filled > 0);
  const toPay = ads.filter((ad) => unpaid(ad).length > 0);
  const upcoming = ads.filter(({ job }) => job.date >= today);

  const refresh = async () => {
    setRefreshing(true);
    await client.invalidateQueries({ queryKey: ['business'] });
    setRefreshing(false);
  };

  return (
    <>
      {/* White clock and battery only while the indigo header is behind them. */}
      {focused && overHero && <StatusBar style="light" />}
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ paddingBottom: bottom, gap: spacing[6] }}
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) => setOverHero(nativeEvent.contentOffset.y < HERO_VISIBLE)}
        scrollEventThrottle={64}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <DashboardHero overview={overview.data} />

        {(todays.length > 0 || toPay.length > 0) && (
          <View className="gap-3 px-4">
            {todays.map((ad, index) => (
              <Appear key={ad.job.id} index={index}>
                <TodayCard ad={ad} />
              </Appear>
            ))}
            {toPay.map((ad, index) => (
              <Appear key={ad.job.id} index={index + 1}>
                <PayCard ad={ad} />
              </Appear>
            ))}
          </View>
        )}

        <View className="flex-row gap-3 px-4">
          <Shortcut
            icon="search"
            label={t('dashboard.findWorkers')}
            onPress={() => router.push('/business/talent')}
          />
          <Shortcut
            icon="sparkles"
            label={t('plans.title')}
            onPress={() => router.push('/business/plans')}
          />
        </View>

        <View className="gap-3 px-4">
          <Text variant="h2">{t('dashboard.yourAds')}</Text>
          {isPending ? (
            <>
              <JobCardSkeleton />
              <JobCardSkeleton />
            </>
          ) : error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon="job"
              title={t('ads.emptyTitle')}
              body={t('ads.emptyBody')}
              actionLabel={t('ads.post')}
              onAction={() => router.push('/business/post')}
            />
          ) : (
            upcoming.map((ad, index) => (
              <Appear key={ad.job.id} index={index}>
                <AdCard ad={ad} />
              </Appear>
            ))
          )}
        </View>
      </ScrollView>
    </>
  );
}
