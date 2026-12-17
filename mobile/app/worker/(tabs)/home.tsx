import { dayKey, DEFAULT_JOB_FILTERS, VERTICALS } from '@app/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, ScrollView, View } from 'react-native';
import {
  FeaturedCard,
  FeaturedCardSkeleton,
  FEATURED_WIDTH,
} from '@/components/features/jobs/FeaturedCard';
import { JobCard, JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { useTabBarSpace } from '@/components/features/TabBar';
import { InviteCard, TodayShiftCard } from '@/components/features/worker/ActionCards';
import { HomeHero } from '@/components/features/worker/HomeHero';
import { Appear, Chip, EmptyState, ErrorState, Text, toIconName } from '@/components/ui';
import { useApplications, useJobList, useRecommended, useWorkerSummary } from '@/hooks/useJobs';
import { useLocale } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

const staffing = VERTICALS.filter(({ type }) => type === 'staffing');

const HERO_VISIBLE = 200;

export default function WorkerHome() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors } = useTheme();
  const bottom = useTabBarSpace();
  const client = useQueryClient();
  const [verticalId, setVerticalId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [overHero, setOverHero] = useState(true);
  const focused = useIsFocused();

  const summary = useWorkerSummary();
  const applications = useApplications();
  const recommended = useRecommended();
  const jobs = useJobList({ ...DEFAULT_JOB_FILTERS, verticalId });

  const refresh = async () => {
    setRefreshing(true);
    await client.invalidateQueries({ queryKey: ['jobs'] });
    setRefreshing(false);
  };

  const today = dayKey(new Date());
  const todayShift = applications.data?.find(
    ({ status, job }) => status === 'confirmed' && job.date === today,
  );
  const invites = applications.data?.filter(({ status }) => status === 'invited') ?? [];
  const picks =
    recommended.data?.filter(({ job }) => !verticalId || job.verticalId === verticalId) ?? [];
  const showPicks = recommended.isPending || picks.length > 0;

  const header = (
    <View className="gap-6 pb-3">
      <HomeHero summary={summary.data} />

      {(todayShift || invites.length > 0) && (
        <View className="gap-3 px-4">
          {todayShift && (
            <Appear>
              <TodayShiftCard application={todayShift} />
            </Appear>
          )}
          {invites.map((invite, index) => (
            <Appear key={invite.id} index={index + 1}>
              <InviteCard application={invite} />
            </Appear>
          ))}
        </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[2] }}
      >
        <Chip
          label={t('jobs.all')}
          selected={verticalId === null}
          onPress={() => setVerticalId(null)}
        />
        {staffing.map(({ id, name, icon, accent }) => (
          <Chip
            key={id}
            label={name[locale]}
            icon={toIconName(icon)}
            accent={accent}
            selected={verticalId === id}
            onPress={() => setVerticalId(id)}
          />
        ))}
      </ScrollView>

      {showPicks && (
        <View className="gap-3">
          <View className="px-4">
            <Text variant="h2">{t('home.picked')}</Text>
            <Text variant="label" color="textSecondary">
              {t('home.pickedBody')}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={FEATURED_WIDTH + spacing[3]}
            decelerationRate="fast"
            contentContainerStyle={{
              paddingHorizontal: spacing[4],
              paddingBottom: spacing[4],
              gap: spacing[3],
            }}
          >
            {recommended.isPending
              ? [0, 1].map((key) => <FeaturedCardSkeleton key={key} />)
              : picks.map((match) => <FeaturedCard key={match.job.id} match={match} />)}
          </ScrollView>
        </View>
      )}

      <View className="px-4">
        <Text variant="h2">{t('home.near')}</Text>
      </View>
    </View>
  );

  return (
    <>
      {/* White clock and battery only while the indigo header is behind them. */}
      {focused && overHero && <StatusBar style="light" />}
      <FlatList
        data={jobs.data?.pages.flatMap((page) => page.items) ?? []}
        keyExtractor={(job) => job.id}
        renderItem={({ item, index }) => (
          <View className="px-4 pb-3">
            <Appear index={index}>
              <JobCard job={item} />
            </Appear>
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          jobs.isPending ? (
            <View className="gap-3 px-4">
              <JobCardSkeleton />
              <JobCardSkeleton />
            </View>
          ) : jobs.isError ? (
            <ErrorState error={jobs.error} onRetry={() => void jobs.refetch()} />
          ) : (
            <EmptyState title={t('jobs.emptyTitle')} body={t('jobs.emptyBody')} />
          )
        }
        ListFooterComponent={
          jobs.isFetchingNextPage ? (
            <View className="px-4">
              <JobCardSkeleton />
            </View>
          ) : undefined
        }
        onScroll={({ nativeEvent }) => setOverHero(nativeEvent.contentOffset.y < HERO_VISIBLE)}
        scrollEventThrottle={64}
        onEndReached={() => {
          if (jobs.hasNextPage && !jobs.isFetchingNextPage) void jobs.fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={{ paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      />
    </>
  );
}
