import { jobRoleById, SKILLS, type TalentFilters } from '@app/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavouriteButton } from '@/components/features/business/FavouriteButton';
import { WorkerSummary } from '@/components/features/business/WorkerSummary';
import { JobCardSkeleton } from '@/components/features/jobs/JobCard';
import {
  Appear,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  IconButton,
  Input,
  Text,
} from '@/components/ui';
import { useAd, useTalent } from '@/hooks/useBusiness';
import { spacing } from '@/theme/tokens';

const EVERYONE: TalentFilters = {
  query: '',
  skill: null,
  availableOnly: false,
  favouritesOnly: false,
};

export default function Talent() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  /** Set when arriving from an ad: invitations then go straight to it. */
  const { jobId } = useLocalSearchParams<{ jobId?: string }>();
  const { ad } = useAd(jobId ?? '');
  const wanted = jobRoleById(ad?.job.roleId ?? '')?.skill ?? null;

  const [filters, setFilters] = useState(EVERYONE);
  const [skillTouched, setSkillTouched] = useState(false);
  // Starts on the skill the job needs, until the business picks another.
  const skill = skillTouched ? filters.skill : wanted;
  const query = useDeferredValue(filters.query);
  const { data = [], isPending, error, refetch } = useTalent({ ...filters, skill, query });
  const pickSkill = (value: TalentFilters['skill']) => {
    setSkillTouched(true);
    setFilters({ ...filters, skill: value });
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top + spacing[3] }}>
      <View className="gap-3 pb-3">
        <View className="flex-row items-center gap-3 px-4">
          <IconButton
            icon="back"
            label={t('common.back')}
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/business/dashboard')
            }
          />
          <Text variant="h2" style={{ flex: 1 }}>
            {t('dashboard.findWorkers')}
          </Text>
        </View>
        <View className="px-4">
          <Input
            label={t('workers.search')}
            placeholder={t('workers.searchPlaceholder')}
            icon="search"
            value={filters.query}
            onChangeText={(text) => setFilters({ ...filters, query: text })}
            autoCorrect={false}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing[4], gap: spacing[2] }}
        >
          <Chip
            label={t('workers.favourites')}
            icon="heart"
            selected={filters.favouritesOnly}
            onPress={() => setFilters({ ...filters, favouritesOnly: !filters.favouritesOnly })}
          />
          <Chip
            label={t('workers.available')}
            icon="calendar"
            selected={filters.availableOnly}
            onPress={() => setFilters({ ...filters, availableOnly: !filters.availableOnly })}
          />
          {SKILLS.map((item) => (
            <Chip
              key={item}
              label={t(`skills.${item}`)}
              selected={skill === item}
              onPress={() => pickSkill(skill === item ? null : item)}
            />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={data}
        keyExtractor={(worker) => worker.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: spacing[4],
          paddingBottom: insets.bottom + spacing[6],
          gap: spacing[3],
        }}
        renderItem={({ item, index }) => (
          <Appear index={index}>
            <View>
              <Card
                accessibilityLabel={item.name}
                onPress={() =>
                  router.push({
                    pathname: '/business/worker/[id]',
                    params: { id: item.id, ...(jobId && { jobId }) },
                  })
                }
              >
                <View className="pr-8">
                  <WorkerSummary worker={item} skill={skill ?? undefined} />
                </View>
              </Card>
              <View className="absolute right-2 top-2">
                <FavouriteButton worker={item} />
              </View>
            </View>
          </Appear>
        )}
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
              icon="people"
              title={t('workers.emptyTitle')}
              body={t('workers.emptyBody')}
              actionLabel={t('filters.reset')}
              onAction={() => {
                setSkillTouched(true);
                setFilters(EVERYONE);
              }}
            />
          )
        }
      />
    </View>
  );
}
