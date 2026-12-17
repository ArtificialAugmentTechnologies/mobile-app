import { DEFAULT_JOB_FILTERS, JOB_SORTS, type JobFilters } from '@app/shared';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FilterSheet } from '@/components/features/jobs/FilterSheet';
import { JobCard, JobCardSkeleton } from '@/components/features/jobs/JobCard';
import { useTabBarSpace } from '@/components/features/TabBar';
import {
  Appear,
  EmptyState,
  ErrorState,
  Icon,
  Input,
  PressableScale,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { useJobList } from '@/hooks/useJobs';
import { spacing } from '@/theme/tokens';

/** Filters chosen in the sheet; the search text and sort order have their own controls. */
function countActive(filters: JobFilters): number {
  return (
    (['verticalId', 'dates', 'minPay', 'maxDistanceKm', 'food', 'sameDayPay'] as const).filter(
      (key) => filters[key] !== DEFAULT_JOB_FILTERS[key],
    ).length + (filters.shiftTimes.length > 0 ? 1 : 0)
  );
}

export default function Search() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottom = useTabBarSpace();
  const [filters, setFilters] = useState(DEFAULT_JOB_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const query = useDeferredValue(filters.query);
  const jobs = useJobList({ ...filters, query });
  const active = countActive(filters);
  const total = jobs.data?.pages[0]?.total;

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + spacing[3] }}>
      <View className="gap-3 px-4 pb-3">
        <View className="flex-row items-end gap-2">
          <View className="flex-1">
            <Input
              label={t('search.title')}
              placeholder={t('search.placeholder')}
              icon="search"
              value={filters.query}
              onChangeText={(text) => setFilters({ ...filters, query: text })}
              returnKeyType="search"
              autoCorrect={false}
            />
          </View>
          <PressableScale
            onPress={() => setSheetOpen(true)}
            accessibilityLabel={
              active ? t('filters.openCount', { number: active }) : t('filters.title')
            }
            className={`h-[52px] w-[52px] items-center justify-center rounded-sm ${
              active ? 'bg-primary' : 'bg-primarySoft'
            }`}
          >
            <Icon name="filters" size={22} color={active ? 'onPrimary' : 'primaryText'} />
            {active > 0 && (
              <View className="absolute -right-1.5 -top-1.5 h-6 min-w-[24px] items-center justify-center rounded-full border-2 border-background bg-error px-1">
                <Text variant="caption" color="onError" tabular>
                  {active}
                </Text>
              </View>
            )}
          </PressableScale>
        </View>
        <SegmentedControl
          accessibilityLabel={t('search.sort')}
          value={filters.sort}
          onChange={(sort) => setFilters({ ...filters, sort })}
          options={JOB_SORTS.map((value) => ({ value, label: t(`search.sorts.${value}`) }))}
        />
        {total !== undefined && (
          <Text variant="label" color="textSecondary" accessibilityLiveRegion="polite">
            {t('search.found', { number: total })}
          </Text>
        )}
      </View>

      <FlatList
        data={jobs.data?.pages.flatMap((page) => page.items) ?? []}
        keyExtractor={(job) => job.id}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <JobCard job={item} />
          </Appear>
        )}
        contentContainerStyle={{
          paddingHorizontal: spacing[4],
          paddingBottom: bottom,
          gap: spacing[3],
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          jobs.isPending ? (
            <View className="gap-3">
              <JobCardSkeleton />
              <JobCardSkeleton />
              <JobCardSkeleton />
            </View>
          ) : jobs.isError ? (
            <ErrorState error={jobs.error} onRetry={() => void jobs.refetch()} />
          ) : (
            <EmptyState
              title={t('search.emptyTitle')}
              body={t('search.emptyBody')}
              actionLabel={t('filters.reset')}
              onAction={() => setFilters(DEFAULT_JOB_FILTERS)}
            />
          )
        }
        onEndReached={() => {
          if (jobs.hasNextPage && !jobs.isFetchingNextPage) void jobs.fetchNextPage();
        }}
        onEndReachedThreshold={0.6}
      />

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={filters}
        onApply={(next) => {
          setFilters(next);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}
